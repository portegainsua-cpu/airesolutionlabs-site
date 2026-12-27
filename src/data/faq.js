// Preguntas frecuentes de la portada: fuente única del FAQ visible y del JSON-LD FAQPage.
// Si cambia el texto de una pregunta o respuesta, cambia en los dos sitios a la vez.
// `respuesta` admite enlaces HTML; el texto del FAQPage se obtiene quitando las etiquetas.
// `publicar: false` deja la pregunta preparada sin generarla (DESIGN §13).
export const preguntas = [
  {
    pregunta: '¿Necesito saber de tecnología?',
    respuesta: 'No. Me encargo de la configuración y le enseño a usar lo que entrego, con palabras normales.',
    publicar: true,
  },
  {
    pregunta: 'No tengo tiempo para aprender. ¿Esto es para mí?',
    respuesta: 'Sí, está pensado justo para eso. Yo investigo y lo monto, y la formación se adapta a los huecos que tenga.',
    publicar: true,
  },
  {
    pregunta: '¿Trabaja solo en Sevilla?',
    respuesta: 'No. Tengo la base en Sevilla y trabajo con empresas de toda España, en persona o por videollamada. Si su empresa está aquí, vea cómo funciona la <a href="/consultoria-ia-sevilla/">consultoría de IA en Sevilla</a>.',
    publicar: true,
  },
  {
    // Pregunta P6 del FAQ anterior, pasada a primera persona por Pablo (06/10/2026)
    pregunta: '¿Puedo conectar las automatizaciones con las herramientas que ya uso?',
    respuesta: 'En la mayoría de los casos, sí. Trabajo con herramientas como Make o n8n, que se conectan con Google Workspace, Microsoft 365, WhatsApp Business, gestores de correo y muchos CRM y ERP. En el diagnóstico gratuito compruebo si sus herramientas concretas lo permiten.',
    publicar: true,
  },
  {
    pregunta: '¿Cuánto cuesta?',
    respuesta: 'Depende de lo que necesite, y lo sabrá antes de empezar. Primero hablamos en un <a href="#contacto">diagnóstico gratuito</a>. Después le doy una propuesta por escrito con el precio cerrado y el plazo de cada fase. Cada fase se contrata por separado, así que decide paso a paso.',
    publicar: true,
  },
  {
    pregunta: '¿Qué pasa con mis datos?',
    respuesta: 'Antes de empezar le explico qué datos se envían, a qué proveedor y para qué. Lo que pasa con lo que envía por esta web está en la <a href="/politica-privacidad.html">política de privacidad</a>.',
    publicar: true,
  },
];

export const preguntasPublicadas = preguntas.filter((p) => p.publicar);

export const textoPlano = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
