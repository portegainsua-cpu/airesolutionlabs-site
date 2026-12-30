// Sitemap generado al compilar (AIR-0036, decisión D6 de AIR-0028): páginas fijas más el blog y sus
// artículos publicables. Sustituye a public/sitemap.xml. Al cambiar una página fija, se pone aquí su fecha.
import { sitio } from '../data/entidad.js';
import { articulosPublicados, fechaIso } from '../data/blog.js';

const paginasFijas = [
  ['/', '2026-12-30'],
  ['/servicios/paginas-web/', '2026-12-30'],
  ['/servicios/automatizacion-de-procesos/', '2026-12-30'],
  ['/servicios/microsoft-365-y-google-workspace/', '2026-12-30'],
  ['/servicios/asistentes-y-agentes-de-ia/', '2026-12-30'],
  ['/asesoria/', '2026-12-20'],
  ['/consultoria-ia-sevilla/', '2026-12-30'],
  ['/sobre/', '2026-12-27'],
  ['/contacto/', '2026-12-20'],
  ['/aviso-legal.html', '2026-10-05'],
  ['/politica-privacidad.html', '2026-10-05'],
];

export async function GET() {
  const articulos = await articulosPublicados();
  const urls = [...paginasFijas];
  if (articulos.length) {
    const ultima = (a) => fechaIso(a.data.actualizado ?? a.data.fecha);
    urls.push(['/blog/', articulos.map(ultima).sort().at(-1)]);
    for (const a of articulos) urls.push([`/blog/${a.id}/`, ultima(a)]);
  }
  const cuerpo = urls
    .map(([ruta, fecha]) => `  <url>\n    <loc>${sitio}${ruta}</loc>\n    <lastmod>${fecha}</lastmod>\n  </url>`)
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${cuerpo}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
