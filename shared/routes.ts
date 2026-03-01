import { z } from 'zod';
import { insertResearchQuerySchema, researchQueries } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  research: {
    list: {
      method: 'GET' as const,
      path: '/api/research' as const,
      responses: {
        200: z.array(z.custom<typeof researchQueries.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/research/:id' as const,
      responses: {
        200: z.custom<typeof researchQueries.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/research' as const,
      input: insertResearchQuerySchema,
      responses: {
        201: z.custom<typeof researchQueries.$inferSelect>(),
        400: errorSchemas.validation,
      },
    }
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
