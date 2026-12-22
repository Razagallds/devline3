import { defineConfig } from 'astro/config';
import type { Plugin } from 'vite';
import { site } from './src/config';
import { csp } from './tools/csp';

/**
 * En `npm run dev`, atiende POST /api/contacto y /api/chat con las mismas funciones que usan
 * Cloudflare y Vercel (api/*.ts), para probar el formulario y el asistente sin desplegar.
 */
function contactApiInDev(): Plugin {
    return {
        name: 'devline:contact-api-dev',
        apply: 'serve',
        configureServer(server) {
            for (const name of ['contacto', 'chat']) {
                server.middlewares.use(`/api/${name}`, async (req, res) => {
                    const chunks: Buffer[] = [];
                    for await (const chunk of req) chunks.push(chunk as Buffer);
                    const headers = new Headers();
                    for (const [k, v] of Object.entries(req.headers)) {
                        if (typeof v === 'string') headers.set(k, v);
                    }
                    headers.set('x-forwarded-for', req.socket.remoteAddress ?? '127.0.0.1');
                    const request = new Request(`http://${req.headers.host}/api/${name}`, {
                        method: req.method,
                        headers,
                        body: req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks),
                    });
                    const mod = await server.ssrLoadModule(`/api/${name}.ts`);
                    const handler = req.method === 'POST' ? mod.POST : mod.GET;
                    const response: Response = await handler(request);
                    res.statusCode = response.status;
                    response.headers.forEach((value, key) => res.setHeader(key, value));
                    res.end(Buffer.from(await response.arrayBuffer()));
                });
            }
        },
    };
}

export default defineConfig({
    site: site.url,
    // Páginas como archivos (servicios.html) + cleanUrls en Vercel = URLs sin barra final
    trailingSlash: 'never',
    build: { format: 'file' },
    integrations: [csp()],
    vite: { plugins: [contactApiInDev()] },
});
