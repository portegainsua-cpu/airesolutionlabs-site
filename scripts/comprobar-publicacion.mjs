#!/usr/bin/env node
// Comprobación de publicación de AI Resolution Labs.
// Busca en el código fuente y en la web compilada (dist/) datos que nunca deben llegar al repositorio
// ni a la web: correos ajenos, teléfonos, DNI/NIE, IBAN, nombres de clientes y texto sin terminar.
//
// Uso:
//   node scripts/comprobar-publicacion.mjs [--nombres RUTA] [--requiere-nombres] [--sin-dist]
//
// --nombres RUTA      Archivo con un nombre por línea (clientes, empresas). Debe estar FUERA del repositorio.
//                     En GitHub Actions, en su lugar, la lista llega en la variable de entorno NOMBRES_CLIENTES.
// --requiere-nombres  Falla si no hay lista de nombres (así no se salta la comprobación sin darse cuenta).
// --sin-dist          No mira dist/ (para comprobar antes de compilar).
//
// Sale con código 1 si encuentra algo. Nunca imprime un nombre de la lista: solo su número de línea en ella.

import { execSync } from 'node:child_process';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, extname, resolve, relative } from 'node:path';

const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const valor = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
const RAIZ = resolve(new URL('..', import.meta.url).pathname);

// ---------- configuración ----------
// Dominios de correo permitidos: los de la empresa y los de ejemplo de los formularios.
const DOMINIOS_OK = ['airesolutionlabs.com', 'suempresa.es', 'example.com', 'example.org', 'ejemplo.es', 'ejemplo.com'];
// Archivos de texto que se revisan del código fuente (lo que está en git).
const EXT_TEXTO = new Set(['.astro', '.js', '.mjs', '.cjs', '.ts', '.json', '.md', '.txt', '.html', '.htm', '.css', '.xml', '.yml', '.yaml', '.svg', '.webmanifest']);
const IGNORAR = [/^package-lock\.json$/, /^scripts\/comprobar-publicacion\.mjs$/, /^\.github\//, /^CLAUDE\.md$/];
// Texto sin terminar que no puede verse en la web.
const SIN_TERMINAR = [/\[/, /\bTODO\b/, /\bpendiente(s)?\b/i, /pr[oó]ximamente/i, /en construcci[oó]n/i];

const hallazgos = [];
const apunta = (tipo, donde, detalle) => hallazgos.push({ tipo, donde, detalle });
// Los registros de GitHub Actions de un repositorio público son públicos: los datos encontrados se muestran tapados.
const tapa = (s) => { const t = String(s); return t.length <= 4 ? '****' : t.slice(0, 2) + '*'.repeat(Math.min(t.length - 4, 12)) + t.slice(-2); };

// Frases legítimas que contienen una palabra vigilada. Cada excepción la aprueba Pablo; no se añaden por conveniencia.
const EXCEPCIONES = [
  // Política de privacidad (texto legal, solo lo cambia Pablo): habla de la inscripción de un proveedor, no de la web.
  /pendiente de figurar en la lista oficial/i,
];

// ---------- utilidades ----------
const sinAcentos = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const LETRAS_DNI = 'TRWAGMYFPDXBNJZSQVHLCKE';
const dniValido = (num, letra) => LETRAS_DNI[Number(num) % 23] === letra.toUpperCase();
const nieValido = (x, num, letra) => dniValido(String('XYZ'.indexOf(x.toUpperCase())) + num, letra);

function archivosGit() {
  const out = execSync('git ls-files -z', { cwd: RAIZ, encoding: 'utf8' });
  return out.split('\0').filter(Boolean).filter((f) => !IGNORAR.some((r) => r.test(f)) && EXT_TEXTO.has(extname(f).toLowerCase()));
}
function archivosDist(dir) {
  const res = [];
  const recorre = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) recorre(p); else res.push(p); } };
  if (existsSync(dir)) recorre(dir);
  return res;
}
// Texto visible de una página: sin scripts, estilos, comentarios ni etiquetas.
function textoVisible(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#91;/g, '[')
    .replace(/\s+/g, ' ');
}

// ---------- reglas de datos personales ----------
function revisaDatos(texto, donde) {
  const lineas = texto.split('\n');
  lineas.forEach((l, i) => {
    const pos = donde + ':' + (i + 1);
    for (const m of l.matchAll(/[A-Za-z0-9._%+-]+@([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,})/g)) {
      const dom = m[1].toLowerCase();
      if (!DOMINIOS_OK.some((d) => dom === d || dom.endsWith('.' + d))) apunta('Correo no permitido', pos, tapa(m[0]));
    }
    // Teléfonos españoles: +34 o 0034 delante, o 9 cifras que empiezan por 6, 7, 8 o 9 (con o sin espacios, puntos o guiones).
    for (const m of l.matchAll(/(?<![\w.\/#-])(?:(?:\+|00)34[\s.-]?)?[6789]\d{2}[\s.-]?\d{3}[\s.-]?\d{3}(?![\w.\/-]*\d)/g)) {
      const cifras = m[0].replace(/\D/g, '');
      if (cifras.length === 9 || cifras.length === 11 || cifras.length === 13) apunta('Teléfono', pos, tapa(m[0]));
    }
    // Formato 3-2-2-2 (fijos y móviles): 954 12 34 56.
    for (const m of l.matchAll(/(?<![\w.\/#-])(?:(?:\+|00)34[\s.-]?)?[6789]\d{2}[\s.-]\d{2}[\s.-]\d{2}[\s.-]\d{2}(?![\w.\/-]*\d)/g)) apunta('Teléfono', pos, tapa(m[0]));
    for (const m of l.matchAll(/(?<![\w])(\d{8})[\s-]?([A-Za-z])(?![\w])/g)) if (dniValido(m[1], m[2])) apunta('DNI', pos, tapa(m[0]));
    for (const m of l.matchAll(/(?<![\w])([XYZxyz])[\s-]?(\d{7})[\s-]?([A-Za-z])(?![\w])/g)) if (nieValido(m[1], m[2], m[3])) apunta('NIE', pos, tapa(m[0]));
    for (const m of l.matchAll(/\bES\d{2}(?:[\s-]?\d{4}){5}\b/gi)) apunta('IBAN', pos, tapa(m[0]));
  });
}

// ---------- nombres de clientes ----------
function cargaNombres() {
  let crudo = process.env.NOMBRES_CLIENTES || '';
  const ruta = valor('--nombres');
  if (ruta) {
    const abs = resolve(ruta);
    if (!relative(RAIZ, abs).startsWith('..')) { console.error('La lista de nombres no puede estar dentro del repositorio: ' + ruta); process.exit(2); }
    crudo += '\n' + readFileSync(abs, 'utf8');
  }
  // Nombres propios de la web que nunca cuentan como cliente (Pablo y la marca).
  const PROPIOS = ['pablo', 'pablo ortega', 'pablo ortega insua', 'ortega insua', 'ai resolution labs', 'airesolutionlabs'];
  const lista = crudo.split(/\r?\n/).map((s) => s.trim()).filter((s) => s.length >= 5).map((s) => sinAcentos(s)).filter((s) => !PROPIOS.includes(s));
  return [...new Set(lista)];
}
function revisaNombres(texto, donde, nombres) {
  const t = sinAcentos(texto);
  nombres.forEach((n, i) => {
    const esc = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
    if (new RegExp('(?<![a-z0-9])' + esc + '(?![a-z0-9])').test(t)) apunta('Nombre de la lista de clientes', donde, 'entrada n.º ' + (i + 1) + ' de la lista');
  });
}

// ---------- ejecución ----------
const nombres = cargaNombres();
if (!nombres.length && flag('--requiere-nombres')) { console.error('Falta la lista de nombres de clientes (NOMBRES_CLIENTES o --nombres).'); process.exit(2); }

for (const f of archivosGit()) {
  const texto = readFileSync(join(RAIZ, f), 'utf8');
  revisaDatos(texto, f);
  if (nombres.length) revisaNombres(texto, f, nombres);
}

if (!flag('--sin-dist')) {
  const dist = join(RAIZ, 'dist');
  if (!existsSync(dist)) { console.error('No existe dist/. Compila antes (npm run build) o usa --sin-dist.'); process.exit(2); }
  for (const p of archivosDist(dist)) {
    const rel = relative(RAIZ, p), ext = extname(p).toLowerCase();
    if (!EXT_TEXTO.has(ext)) continue;
    const texto = readFileSync(p, 'utf8');
    revisaDatos(texto, rel);
    if (nombres.length) revisaNombres(texto, rel, nombres);
    if (texto.includes('€')) apunta('Símbolo €', rel, 'no puede haber importes mientras mostrarPrecios sea false');
    if (ext === '.html' || ext === '.htm') {
      let vis = textoVisible(texto);
      for (const e of EXCEPCIONES) vis = vis.replace(new RegExp(e.source, e.flags.includes('g') ? e.flags : e.flags + 'g'), ' ');
      for (const r of SIN_TERMINAR) { const m = vis.match(r); if (m) apunta('Texto sin terminar', rel, '«' + m[0] + '»'); }
    }
  }
}

if (hallazgos.length) {
  console.error('\nComprobación de publicación: ' + hallazgos.length + ' problema(s). No se puede subir ni publicar así.\n');
  for (const h of hallazgos) console.error('- ' + h.tipo + ' · ' + h.donde + ' · ' + h.detalle);
  console.error('');
  process.exit(1);
}
console.log('Comprobación de publicación: 0 problemas (' + (nombres.length ? nombres.length + ' nombres revisados' : 'sin lista de nombres') + ').');
