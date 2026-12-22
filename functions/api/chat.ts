/**
 * Cloudflare Pages Function: POST /api/chat (asistente de la web).
 * La lógica está en api/chat.ts; aquí solo se le pasan las variables del proyecto
 * (ANTHROPIC_API_KEY como Secret para usar Claude, o el binding "AI" de Workers AI).
 */
import { GET, handlePost, type ChatEnv } from '../../api/chat';

interface PagesContext {
    request: Request;
    env: ChatEnv;
}

export const onRequestPost = ({ request, env }: PagesContext): Promise<Response> => handlePost(request, env);
export const onRequestGet = (): Response => GET();
