// Datos y ayudas del blog (AIR-0036).

// Páginas de servicio a las que puede enlazar un artículo, con el nombre que se muestra
export const serviciosBlog = {
  '/servicios/paginas-web/': 'Webs y captación',
  '/servicios/automatizacion-de-procesos/': 'Automatizaciones y aplicaciones',
  '/servicios/microsoft-365-y-google-workspace/': 'Entorno de trabajo e IA',
  '/servicios/asistentes-y-agentes-de-ia/': 'Asistentes y agentes de IA',
  '/asesoria/': 'Asesoría',
};
export const rutasServicio = Object.keys(serviciosBlog);

export const migaBlog = { nombre: 'Blog', ruta: '/blog/' };

// Fecha visible: «20 de diciembre de 2026»
export const fechaLarga = (d) =>
  d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
// Fecha ISO corta para metas, sitemap y datos estructurados
export const fechaIso = (d) => d.toISOString().slice(0, 10);

/** Artículos publicables, del más nuevo al más antiguo. */
export async function articulosPublicados() {
  const { getCollection } = await import('astro:content');
  const todos = await getCollection('blog', ({ data }) => data.publicar === true);
  return todos.sort((a, b) => b.data.fecha - a.data.fecha);
}
