import type { APIRoute } from 'astro';
import { allFaqs } from '../lib/data';

export const GET: APIRoute = async () => {
  return new Response(
    JSON.stringify(
      allFaqs.map((f) => ({
        id: f.id,
        category: f.category,
        question: f.question,
        mappedUrl: f.mappedUrl,
      }))
    ),
    {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      },
    }
  );
};
