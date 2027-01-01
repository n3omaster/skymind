import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    summary: z.string(),
    /** Position in the portfolio grid, lowest first. */
    order: z.number(),
    /** `live` projects are launched; `building` ones are still in the works. */
    status: z.enum(['live', 'building']),
    url: z.url().optional(),
    tags: z.array(z.string()).default([]),
    /** Which generative cover animation to draw. */
    cover: z.enum(['network', 'chart', 'scan', 'stack', 'chat', 'blackout', 'id']),
    /** Two accent colours for the cover and the project page. */
    accent: z.string(),
    accent2: z.string(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects };
