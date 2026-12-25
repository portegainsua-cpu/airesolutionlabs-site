#!/usr/bin/env node
// Comprobación de publicación de AI Resolution Labs.
// Busca en el código fuente y en la web compilada (dist/) datos que nunca deben llegar al repositorio
// ni a la web: correos ajenos, teléfonos, DNI/NIE, IBAN, nombres de clientes y texto sin terminar.
//
// Uso:
//   node scripts/comprobar-publicacion.mjs [--nombres RUTA] [--requiere-nombres] [--comparar-con DIST_BASE] [--sin-dist]
//
// --nombres RUTA          Archivo con un nombre por línea (clientes, empresas), generado en el momento a partir de
//                         las hojas de Pablo. Debe estar FUERA del repositorio. Solo en las rondas y en el PC de Pablo.
// --requiere-nombres      Falla si no hay lista de nombres (así no se salta la comprobación sin darse cuenta).
// --comparar-con DIST     Lista los nombres propios nuevos (dos o más palabras seguidas con mayúscula) que aparecen
//                         en dist/ y no estaban en la web de DIST (la compilación de main). Es informativo: no falla.
//                         Su salida va a la ficha que revisa Pablo; nunca se usa en GitHub Actions, cuyos registros son públicos.
// --sin-dist              No mira dist/ (para comprobar antes de compilar).
//
// En GitHub Actions se ejecuta sin opciones: correos, teléfonos, DNI/NIE, IBAN, texto sin terminar y € (salvo en los
// artículos del blog). Sale con código 1 si encuentra algo. Nunca imprime un nombre de la lista: solo su número de línea en ella.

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

// Páginas donde se permite el símbolo € aunque mostrarPrecios sea false: solo los artículos del blog
// (/blog/slug/), no el listado /blog/ ni el resto de la web. Decidido por Pablo el 25/12/2026 (AIR-0059) para
// precios de mercado con fuente y fecha. Las tarifas de Pablo siguen dependiendo de mostrarPrecios.
const EURO_PERMITIDO = [/^dist\/blog\/[^/]+\/index\.html$/];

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
  let crudo = '';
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
if (!nombres.length && flag('--requiere-nombres')) { console.error('Falta la lista de nombres de clientes (--nombres).'); process.exit(2); }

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
    if (texto.includes('€') && !EURO_PERMITIDO.some((r) => r.test(rel.replaceAll('\\', '/')))) apunta('Símbolo €', rel, 'solo se permiten importes en los artículos del blog mientras mostrarPrecios sea false');
    if (ext === '.html' || ext === '.htm') {
      let vis = textoVisible(texto);
      for (const e of EXCEPCIONES) vis = vis.replace(new RegExp(e.source, e.flags.includes('g') ? e.flags : e.flags + 'g'), ' ');
      for (const r of SIN_TERMINAR) { const m = vis.match(r); if (m) apunta('Texto sin terminar', rel, '«' + m[0] + '»'); }
    }
  }
}

// ---------- nombres propios nuevos (informativo, solo en privado) ----------
const CONECTORES = new Set(['de', 'del', 'la', 'las', 'los', 'y', 'e', '&']);
function nombresPropios(texto) {
  const res = new Set();
  const palabras = texto.split(/\s+/);
  let actual = [];
  const cierra = () => { while (actual.length && CONECTORES.has(actual[actual.length - 1].toLowerCase())) actual.pop(); if (actual.filter((w) => !CONECTORES.has(w.toLowerCase())).length >= 2) res.add(actual.join(' ')); actual = []; };
  for (const bruta of palabras) {
    const w = bruta.replace(/^[«"“(¿¡]+|[»"”).,:;!?]+$/g, '');
    const finFrase = /[.!?:;]$/.test(bruta);
    if (/^\p{Lu}[\p{L}'’-]*$/u.test(w) || /^[A-Z][A-Z0-9]+$/.test(w)) actual.push(w);
    else if (actual.length && CONECTORES.has(w.toLowerCase())) actual.push(w);
    else cierra();
    if (finFrase) cierra();
  }
  cierra();
  return res;
}
function nombresDeDist(dir) {
  const todos = new Set();
  for (const p of archivosDist(dir)) if (/\.html?$/i.test(p)) for (const n of nombresPropios(textoVisible(readFileSync(p, 'utf8').replace(/<\/(p|h[1-6]|li|div|td|th|dt|dd|span|a|button|label|figcaption|footer|header|section|nav|summary)>|<br\s*\/?>/gi, ' . ')))) todos.add(n);
  return todos;
}
const base = valor('--comparar-con');
if (base) {
  if (!existsSync(base)) { console.error('No existe la compilación de comparación: ' + base); process.exit(2); }
  const antes = nombresDeDist(base), ahora = nombresDeDist(join(RAIZ, 'dist'));
  const nuevos = [...ahora].filter((n) => !antes.has(n)).sort();
  console.log('Nombres propios nuevos: ' + (nuevos.length ? nuevos.join(' · ') : 'ninguno'));
}

if (hallazgos.length) {
  console.error('\nComprobación de publicación: ' + hallazgos.length + ' problema(s). No se puede subir ni publicar así.\n');
  for (const h of hallazgos) console.error('- ' + h.tipo + ' · ' + h.donde + ' · ' + h.detalle);
  console.error('');
  process.exit(1);
}
console.log('Comprobación de publicación: 0 problemas (' + (nombres.length ? nombres.length + ' nombres revisados' : 'sin lista de nombres') + ').');
