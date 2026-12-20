// Colecciones de contenido (AIR-0036). Blog: un archivo Markdown por artículo en src/content/blog/,
// nombrado con su dirección (slug). El esquema hace fallar la compilación si falta un dato o si el
// título o la descripción pasan del límite. Sin «publicar: true» el artículo no se genera (DESIGN §13).
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { rutasServicio } from './data/blog.js';

const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.object({
    titulo: z.string().max(60),
    descripcion: z.string().max(155),
    h1: z.string(),
    fecha: z.coerce.date(),
    actualizado: z.coerce.date().optional(),
    sector: z.string().optional(),
    // Recuadro de servicio: frase de entrada y página a la que enlaza (la primera es la principal)
    servicios: z.array(z.object({ ruta: z.enum(rutasServicio), frase: z.string() })).min(1).max(2),
    // Internos, no se muestran: pregunta de la Guía de la web y fecha del post de LinkedIn de origen
    preguntaGuia: z.array(z.number().int()).optional(),
    postOrigen: z.string().optional(),
    fuentes: z.array(z.object({ texto: z.string(), url: z.string().url() })).default([]),
    publicar: z.boolean().default(false),
  }),
});

export const collections = { blog };
