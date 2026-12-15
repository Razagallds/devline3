/**
 * Cloudflare Pages Function: POST /api/contacto.
 * La lógica está en api/contacto.ts (la misma para Cloudflare, Vercel y `npm run dev`);
 * aquí solo se le pasan las variables del proyecto (Settings → Variables and Secrets).
 */
import { GET, handlePost, type Env } from '../../api/contacto';

interface PagesContext {
    request: Request;
    env: Env;
}

export const onRequestPost = ({ request, env }: PagesContext): Promise<Response> => handlePost(request, env);
export const onRequestGet = (): Response => GET();
