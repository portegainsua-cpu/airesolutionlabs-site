// «Cómo trabajo» (AIR-0039): capas que se ordenan al deslizar.
// Tiempos y geometría copiados del diseño aprobado por Pablo (artboard «Cómo trabajo · cerrado»,
// 17/12/2026). Solo transform y opacity (más el trazo de dos líneas del dibujo). Sin librerías.
// La animación se activa con JavaScript y sin «reducir movimiento»:
// - en el ordenador (960 px o más de ancho y 720 px o más de alto), con el dibujo a la derecha;
// - en el móvil y la tableta (AIR-0042, pedido por Pablo el 20/12/2026), en versión compacta
//   (.como--compacta): palabras arriba, dibujo en el centro y texto debajo, si la pantalla tiene
//   al menos 520 px de alto.
// En los demás casos (móvil apaisado, «reducir movimiento» o sin JavaScript) la sección se ve ya
// ordenada (estado final), con los tres pasos a la vez.

const RECORRIDO = 1100; // px de desplazamiento que dura la animación

const suave = (p, a, b) => {
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const L = (a, b, t) => a + (b - a) * t;
const tf = (s, e, t) =>
  `translate3d(${L(s[0], e[0], t).toFixed(1)}px,${L(s[1], e[1], t).toFixed(1)}px,${L(s[2], e[2], t).toFixed(1)}px) rotateZ(${L(s[3], e[3], t).toFixed(1)}deg)`;

const BALDOSAS = [
  [[-110, -40, 140, -24], [0, 0, 2, 0]],
  [[200, -100, 190, 20], [138, 0, 2, 0]],
  [[-90, 200, 100, 16], [0, 138, 2, 0]],
  [[210, 170, 160, -18], [138, 138, 2, 0]],
];
const PIEZAS = [
  [[-170, 30, 300, -10], [10, 40, 2, 0]],
  [[90, -120, 340, 12], [150, 40, 2, 0]],
  [[220, 70, 280, -6], [10, 180, 2, 0]],
  [[10, 250, 320, 9], [150, 180, 2, 0]],
  [[-150, 180, 260, 7], [10, 110, 2, 0]],
  [[230, 200, 300, -14], [150, 110, 2, 0]],
];

/** Estilos del dibujo (capas, baldosas, piezas y tarjeta final) para un avance p entre 0 y 1. */
export function valoresDibujo(p) {
  const v = {};
  BALDOSAS.forEach((d, i) => {
    v[`t${i}`] = { transform: tf(d[0], d[1], suave(p, 0.08 + i * 0.05, 0.38 + i * 0.04)) };
  });
  PIEZAS.forEach((d, i) => {
    const t = suave(p, 0.04 + i * 0.03, 0.3 + i * 0.03);
    const b = 1 - t;
    v[`f${i}`] = {
      transform:
        `translate3d(${L(d[0][0], d[1][0], t).toFixed(1)}px,${L(d[0][1], d[1][1], t).toFixed(1)}px,${L(d[0][2], d[1][2], t).toFixed(1)}px) ` +
        `rotateZ(${(40 * b).toFixed(1)}deg) rotateX(${(-56 * b).toFixed(1)}deg) rotateZ(${(L(d[0][3], 0, t) * 0.4).toFixed(1)}deg) scale(${L(1, 0.5, t).toFixed(3)})`,
      opacity: (1 - suave(p, 0.24 + i * 0.03, 0.34 + i * 0.03)).toFixed(3),
    };
  });
  const tb = suave(p, 0.04, 0.4);
  const tm = suave(p, 0.36, 0.66);
  const tt = suave(p, 0.6, 0.86);
  v.base = { transform: tf([-20, 15, -40, -10], [0, 0, 0, 0], tb) };
  v.flujos = { transform: tf([50, -40, 90, 16], [0, 0, 150, 0], tm), opacity: L(0.5, 1, tm).toFixed(3) };
  v.ia = { transform: tf([-40, 40, 400, -14], [0, 0, 300, 0], tt), opacity: L(0, 1, tt).toFixed(3) };
  v.trazo1 = { 'stroke-dashoffset': (370 * (1 - suave(p, 0.5, 0.74))).toFixed(1) };
  v.trazo2 = { 'stroke-dashoffset': (70 * (1 - suave(p, 0.7, 0.8))).toFixed(1) };
  v.punto = { opacity: suave(p, 0.74, 0.8).toFixed(3) };
  v.pregunta = { opacity: suave(p, 0.82, 0.88).toFixed(3) };
  v.respuesta = { opacity: suave(p, 0.86, 0.92).toFixed(3) };
  v.tarjeta = {
    opacity: suave(p, 0.86, 0.9).toFixed(3),
    transform: `translateY(${(16 * (1 - suave(p, 0.86, 0.9))).toFixed(1)}px)`,
  };
  [1, 2, 3, 4].forEach((n) => {
    v[`k${n}`] = { opacity: suave(p, 0.88 + n * 0.025, 0.9 + n * 0.025).toFixed(3) };
  });
  return v;
}

/** Estilos de los textos de la izquierda (solo con la animación activa). */
function valoresTextos(p) {
  const v = {};
  const sube = (a, b, d) => `translateY(${(d * (1 - suave(p, a, b))).toFixed(1)}px)`;
  v.entrada = { opacity: (1 - suave(p, 0.03, 0.12)).toFixed(3), transform: `translateY(${(-24 * suave(p, 0.03, 0.12)).toFixed(1)}px)` };
  v.s1 = { opacity: (suave(p, 0.12, 0.18) * (1 - suave(p, 0.4, 0.46))).toFixed(3), transform: sube(0.12, 0.18, 16) };
  v.s2 = { opacity: (suave(p, 0.44, 0.5) * (1 - suave(p, 0.66, 0.72))).toFixed(3), transform: sube(0.44, 0.5, 16) };
  v.s3 = { opacity: suave(p, 0.7, 0.76).toFixed(3), transform: sube(0.7, 0.76, 16) };
  v.w1 = { opacity: suave(p, 0.02, 0.08).toFixed(3), transform: sube(0.02, 0.08, 10), color: p < 0.3 ? 'var(--color-accent)' : 'var(--color-text)' };
  v.w2 = { opacity: suave(p, 0.3, 0.36).toFixed(3), transform: sube(0.3, 0.36, 10), color: p >= 0.3 && p < 0.64 ? 'var(--color-accent)' : 'var(--color-text)' };
  v.w3 = { opacity: suave(p, 0.64, 0.7).toFixed(3), transform: sube(0.64, 0.7, 10) };
  v.l1 = { transform: `scaleX(${suave(p, 0.12, 0.3).toFixed(3)})` };
  v.l2 = { transform: `scaleX(${suave(p, 0.46, 0.62).toFixed(3)})` };
  v.aviso = { opacity: (1 - suave(p, 0, 0.05)).toFixed(3) };
  return v;
}

/** Texto de un atributo style para el HTML generado (estado final, sin JavaScript). */
export function estilo(obj) {
  return Object.entries(obj).map(([k, val]) => `${k}:${val}`).join(';');
}

function aplicar(elementos, valores) {
  for (const [clave, estilos] of Object.entries(valores)) {
    const el = elementos.get(clave);
    if (!el) continue;
    for (const [prop, val] of Object.entries(estilos)) el.style.setProperty(prop, val);
  }
}

function limpiar(elementos, valores) {
  for (const [clave, estilos] of Object.entries(valores)) {
    const el = elementos.get(clave);
    if (!el) continue;
    for (const prop of Object.keys(estilos)) el.style.removeProperty(prop);
  }
}

export function iniciar() {
  const seccion = document.querySelector('[data-como]');
  if (!seccion || !window.matchMedia) return;
  const escena = seccion.querySelector('.como__escena');
  const elementos = new Map();
  seccion.querySelectorAll('[data-c]').forEach((el) => elementos.set(el.dataset.c, el));

  const pantalla = window.matchMedia('(min-width: 960px) and (min-height: 720px)');
  const altaSuficiente = window.matchMedia('(min-height: 520px)');
  const menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ancha = window.matchMedia('(min-width: 1200px)');
  const visual = seccion.querySelector('.como__visual');
  const ALTO_CABECERA = 73;
  let activa = false;
  let pedido = false;

  const avance = () => {
    const arriba = escena.getBoundingClientRect().top;
    return Math.min(1, Math.max(0, (ALTO_CABECERA - arriba) / RECORRIDO));
  };

  const pintar = () => {
    pedido = false;
    if (!activa) return;
    const p = avance();
    aplicar(elementos, valoresDibujo(p));
    aplicar(elementos, valoresTextos(p));
  };

  const alDesplazar = () => {
    if (!pedido) {
      pedido = true;
      requestAnimationFrame(pintar);
    }
  };

  const escala = () => {
    // Escala del dibujo (600 × 700 en el diseño)
    if (seccion.classList.contains('como--compacta')) {
      // Móvil y tableta: que quepa en el hueco central que deja la rejilla (palabras arriba, texto abajo)
      const ancho = visual.clientWidth / 600;
      const alto = visual.clientHeight / 700;
      return Math.max(0.2, Math.min(ancho, alto, 1)).toFixed(3);
    }
    // Ordenador: la del ancho y que quepa en el alto visible
    const porAncho = ancha.matches ? 1 : 0.8;
    const porAlto = (window.innerHeight - ALTO_CABECERA - 40) / 700;
    return Math.min(porAncho, porAlto).toFixed(3);
  };

  const modo = () => {
    const escritorio = pantalla.matches;
    const quiere = !menosMovimiento.matches && (escritorio || altaSuficiente.matches);
    if (quiere) {
      seccion.classList.toggle('como--compacta', !escritorio);
      if (!activa) {
        activa = true;
        seccion.classList.add('como--animada');
        window.addEventListener('scroll', alDesplazar, { passive: true });
      }
      seccion.style.setProperty('--k', escala());
      pintar();
    } else if (activa) {
      activa = false;
      seccion.classList.remove('como--animada', 'como--compacta');
      seccion.style.removeProperty('--k');
      window.removeEventListener('scroll', alDesplazar);
      limpiar(elementos, valoresTextos(1));
      aplicar(elementos, valoresDibujo(1));
    }
  };

  const cambio = (mq) => (mq.addEventListener ? mq.addEventListener('change', modo) : mq.addListener(modo));
  cambio(pantalla);
  cambio(altaSuficiente);
  cambio(menosMovimiento);
  window.addEventListener('resize', () => { if (activa) seccion.style.setProperty('--k', escala()); }, { passive: true });
  modo();
}
