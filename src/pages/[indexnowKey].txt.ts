import type { APIRoute } from 'astro';
import { SITE_CONFIG } from '../config/site';

export function getStaticPaths() {
  const key = (SITE_CONFIG.indexNowKey || '').trim();
  if (!/^[A-Za-z0-9-]{8,128}$/.test(key)) {
    return [];
  }
  return [{ params: { indexnowKey: key } }];
}

export const GET: APIRoute = ({ params }) => {
  return new Response(`${params.indexnowKey ?? ''}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
