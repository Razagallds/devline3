/**
 * Cloudflare Pages Function: POST /api/chat (asistente de la web).
 * La lógica está en api/chat.ts; aquí solo se le pasan las variables del proyecto
 * (Settings → Variables and Secrets: ANTHROPIC_API_KEY como Secret).
 */
import { GET, handlePost } from '../../api/chat';
import type { Env } from '../../api/contacto';

interface PagesContext {
    request: Request;
    env: Env;
}

export const onRequestPost = ({ request, env }: PagesContext): Promise<Response> => handlePost(request, env);
export const onRequestGet = (): Response => GET();
