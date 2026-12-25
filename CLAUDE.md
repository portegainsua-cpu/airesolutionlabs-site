# Reglas para Claude Code en este repo

## Idioma
Responde siempre en español.

## Regla principal (decidida por Pablo el 12/12/2026)
Nada llega a la web sin la aprobación de Pablo. Fusionar un Pull Request en main es publicar: GitHub Pages despliega cada push a main.
- En una conversación con Pablo (en su PC o en claude.ai): se fusiona solo cuando Pablo lo aprueba en esa conversación o con el clic del Panel.
- En una ronda programada (sin Pablo delante): se fusiona solo con el clic «Aprobar y publicar» del Panel, y solo el commit exacto que Pablo aprobó (apartado «Rondas programadas»).
- Ningún dato de clientes ni de las hojas o bases de datos de Pablo entra nunca en el repo, ni siquiera en una rama: el repo es público y una rama subida ya se ve en GitHub aunque no esté en la web.

## Antes de trabajar
- En el PC de Pablo: lee privado/brief-web.md. Es la especificación del proyecto. La carpeta privado/ solo existe en su PC y git la ignora. Nunca copies su contenido, ni partes de él, a archivos que se suban al repo, a commits, a Pull Requests ni a la web.
- Si no existe privado/ (ronda programada o sesión en la nube): la especificación es el Google Doc «Guía de la web para agentes» de la carpeta «AI Resolution Labs - Asistentes IA» de Drive. Léelo entero. Tampoco se copia al repo.

## Flujo de trabajo (obligatorio)
- Empieza siempre desde main actualizada y crea una rama nueva por tarea: tarea/AIR-0000-descripcion-corta.
- Nunca hagas push directo a main y nunca uses --force. main está protegida: exige Pull Request y la comprobación «Compilar y comprobar» en verde.
- Antes de cada push: compila (npm run build) y pasa la comprobación de publicación (apartado «Datos: nunca en el repo»). Si da algún problema, no subas nada.
- Al terminar, haz push de la rama y abre un Pull Request hacia main.
- Quién fusiona: nadie sin la aprobación de Pablo (regla principal). Precios, datos del titular y textos legales: solo Pablo, también en el contenido.
- Si algo publicado falla, se revierte con un Pull Request de reversión, nunca reescribiendo el historial. La reversión también necesita la aprobación de Pablo, salvo que la web haya quedado rota o muestre datos que no debe: entonces se revierte enseguida y se avisa a Pablo en la columna L de la tarea.
- Añade los archivos por su nombre. No uses "git add .", "git add -A" ni "git add -f".
- Usa git y gh por su nombre, nunca por ruta completa.

## Datos: nunca en el repo
- Nunca escribas en el repo, en commits, en ramas ni en Pull Requests: nombres, correos, teléfonos, direcciones, DNI/NIF, cuentas bancarias ni ningún otro dato de clientes, colaboradores, contactos o familia de Pablo, ni datos sacados de sus hojas (Solicitudes, libro de cuentas, tareas) o de la base del Panel.
- Los casos reales van solo anonimizados (sector y tamaño, nunca nombres) y en formato problema → decisión → resultado, sin cifras inventadas.
- Correos permitidos en el código: los de @airesolutionlabs.com y los de ejemplo de los formularios (ana@suempresa.es).
- Comprobación de publicación, antes de cada push y antes de cada PR (tres redes, decididas por Pablo el 12/12/2026):
  1. Genera en el momento una lista de nombres a vigilar FUERA del repo (por ejemplo /tmp/nombres-clientes.txt), un nombre completo o empresa por línea, con los contactos de la hoja Solicitudes y los clientes del libro de cuentas. Así un cliente nuevo queda cubierto en cuanto está en la hoja. Nunca la guardes dentro del repo ni en ningún otro sitio.
  2. Compila main en una carpeta aparte (por ejemplo git worktree add /tmp/base main, y allí npm ci y npm run build) y después tu rama (npm run build).
  3. node scripts/comprobar-publicacion.mjs --nombres /tmp/nombres-clientes.txt --requiere-nombres --comparar-con /tmp/base/dist
  Debe dar «0 problemas». La línea «Nombres propios nuevos» va a la ficha que revisa Pablo (nunca al PR ni a GitHub). En GitHub, la comprobación «Compilar y comprobar» repite en cada PR y en cada push a main lo que no depende de la lista (correos, teléfonos, DNI/NIE, IBAN, texto sin terminar y €); si falla, no se puede fusionar ni se publica.
- Las excepciones del script (EXCEPCIONES) y la lista de dominios permitidos solo se cambian por encargo directo de Pablo.

## Rondas programadas (sin Pablo delante)
Las rondas leen las Instrucciones para agentes y la hoja «AI Resolution Labs - Tareas y mejoras» de Drive. Aquí, lo propio del repo:
- Qué se puede hacer: mejoras de SEO, GEO y de lo que ven los clientes (títulos, descripciones, encabezados, textos, FAQ y su JSON-LD, datos estructurados, enlaces internos, textos alternativos, llms.txt, sitemap, robots, rendimiento). Solo tareas del área «Marketing · Web» asignadas a Claude que cumplan una de estas dos condiciones:
  - aprobadas en la hoja (ID Panel relleno, estado Pendiente o Devuelta), o
  - propuestas de Muse o de Claude que traen el análisis completo del apartado 15 de las Instrucciones (problema, datos y fuentes, cambio, resultado esperado como estimación y cómo se medirá). Esas se pueden preparar sin aceptación previa: Pablo decide con un solo clic.
- Qué no se toca nunca en una ronda: precios y `mostrarPrecios`, aviso legal, política de privacidad, datos del titular, .github/, scripts/comprobar-publicacion.mjs, este CLAUDE.md, ni ajustes, protecciones, secretos o permisos del repositorio en GitHub.
- Como mucho 2 Pull Requests de rondas abiertos a la vez. Si ya hay 2, no se empieza otro.
- Para que Pablo revise: la ficha corta de la tarea en la base del Panel (colección fichas_web, formato en la Guía de la web para agentes), con el mismo commit que la cabeza del PR. Sin ficha de ese commit, el Panel no deja aprobar. El PR lleva en su descripción el objetivo SEO/GEO y el antes y el después de cada texto cambiado (nunca la línea de nombres propios). En la columna M de la hoja: enlace al Doc de Entregables, enlace al PR, «PR #n · commit» con el hash completo y un resumen de una o dos frases. Estado: Pendiente de aprobación.
- Si la tarea vuelve Devuelta: se rehace en la misma rama, se repite la comprobación y se actualizan la ficha y M con el commit nuevo.
- Publicar (solo con el clic de Pablo). Se fusiona solo si se cumple TODO esto:
  1. La fila está en estado «Aprobada · publicar» y la columna Q dice Pablo.
  2. En la base del Panel existe la aprobación de esa tarea (colección publicar_web) con el mismo número de PR y el mismo hash de commit. Si la ronda no puede leer la base del Panel, no fusiona y lo explica en L.
  3. La cabeza actual del PR es exactamente ese commit y la comprobación «Compilar y comprobar» de ese commit está en verde.
  Entonces fusiona con la API pasando ese hash (gh api -X PUT repos/portegainsua-cpu/airesolutionlabs-site/pulls/N/merge -f sha=HASH -f merge_method=merge), espera al despliegue, abre la página publicada y comprueba que se ve el cambio. Después: estado «Publicada», enlace a la página en M, Bitácora. Si algo no cuadra, no fusiona: pregunta en L y pasa a Bloqueada.

## Cambios visibles
- En el PC: mantén arrancada una vista previa local de la web y di a Pablo la dirección para abrirla. Si hace falta instalar algo, pregunta antes.
- Cambios que se ven o se usan (textos, colores, botones, imágenes, menú, formulario, chatbot, enlaces):
  - en el PC: antes de hacerlos, explica en una frase qué vas a cambiar y en qué parte de la página; después, di qué hay que recargar y dónde mirar; espera el "OK" de Pablo antes del commit. Si dice que no, deshaz el cambio;
  - en una ronda: el "OK" lo sustituyen la ficha con el antes y el después y el clic del Panel.
- Cambios técnicos que no se ven (robots.txt, sitemap, metadatos, datos estructurados, configuración): hazlos y resúmelos en una línea al terminar cada uno. También necesitan la aprobación de Pablo para fusionarse.
- Si cambia el texto de una pregunta o respuesta del FAQ, actualízalo igual, palabra por palabra, en el JSON-LD de FAQPage de index.html, en el mismo commit.

## Seguridad del frontend
- El repo es público y todo lo que llega al navegador (HTML, CSS, JS) también. Los registros de GitHub Actions también son públicos.
- Nunca pongas en el código claves de API, tokens, contraseñas ni URLs de webhooks (Make, n8n, etc.).
- Los secretos van en variables de entorno o en una función de servidor, nunca en archivos del repo.
- Los identificadores públicos de Google Ads (AW-...), Google Analytics (G-...) o Search Console sí pueden ir en la web.
- Si encuentras un secreto o un dato personal ya publicado, avisa a Pablo y no lo copies en ningún otro sitio.

## Etapa B (páginas de servicio, asesoría, sobre y contacto)
- Fuente de los textos: privado/2b/textos-etapa-b.md (aprobados) o el texto que Pablo haya aprobado en una tarea de la hoja. Se copian literalmente: no se reescriben, no se resumen y no se añaden textos propios. Si falta un texto, se pregunta a Pablo.
- Tratamiento: "usted" con el cliente en toda la web, en primera persona del singular ("trabajo", "le respondo"). La portada ya está en "usted" (etapa B). Siguen en "tú" la 404 y los textos legales (aviso legal y política de privacidad): no se cambian sin el OK de Pablo.
- Precios: interruptor único `mostrarPrecios` en src/config.js, a `false`. Todo lo marcado como [precio] (columnas de precio, packs, notas de IVA, bloque del coste del primer año) solo se genera con `true`; con `false` no puede aparecer ningún importe ni el símbolo € en el HTML generado, salvo en los artículos del blog (ver «Importes en el blog»). Nunca se oculta con CSS ni con comentarios. Solo Pablo decide cuándo pasa a `true`.
- Bloques con "publicar: no": `publicar: false` en Astro; no se generan (DESIGN §13). No se ocultan con CSS ni con comentarios.
- Mientras `mostrarPrecios` sea `false`, el JSON-LD `Service` no lleva `offers`.
- Las FAQ de cada página salen de la misma lista que su JSON-LD FAQPage: si cambia el texto, cambian los dos a la vez.
- El texto sin terminar (`[`, `TODO`, `pendiente`, `próximamente`, `en construcción`) y el símbolo € los busca la comprobación de publicación en dist/: 0 en texto visible y 0 € en todo el HTML, salvo en los artículos del blog.

## Importes en el blog (decidido por Pablo el 25/12/2026, AIR-0059)
- Los artículos del blog (/blog/slug/) pueden llevar importes con €. El listado /blog/, la portada, los servicios, llms.txt y el resto de la web, no.
- Solo precios de mercado o de herramientas, cada uno con su fuente enlazada y la fecha de consulta en el texto. Se vuelven a comprobar antes de cada PR.
- Nunca las tarifas de Pablo ni cifras de sus clientes: esas siguen dependiendo de `mostrarPrecios`.
- La ficha que revisa Pablo dice que el artículo lleva importes. Ampliar la excepción a otras páginas solo lo decide Pablo.

## Datos del negocio
No inventes precios, NIF, direcciones, clientes, cifras ni reseñas. Si falta un dato, pregúntalo (en una ronda, en la columna L); TODO(Pablo) solo en comentarios de código o en el PR, nunca en texto visible.
