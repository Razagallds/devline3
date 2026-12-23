/**
 * Asistente de la web (src/components/ChatBot.astro). Envía la conversación a /api/chat y
 * muestra la respuesta. La conversación se guarda en sessionStorage para que siga al cambiar
 * de página; se borra al cerrar la pestaña o con "Nueva conversación".
 */
import { trackEvent } from './analytics';

type Msg = { role: 'user' | 'assistant'; content: string };

const STORE = 'devline:chat';
const MAX_KEEP = 16;

const root = document.querySelector<HTMLElement>('[data-chatbot]');
if (root) init(root);

function init(root: HTMLElement): void {
    const launcher = root.querySelector<HTMLButtonElement>('[data-chat-open]')!;
    const panel = root.querySelector<HTMLElement>('[data-chat-panel]')!;
    const log = root.querySelector<HTMLElement>('[data-chat-log]')!;
    const chips = root.querySelector<HTMLElement>('[data-chat-chips]')!;
    const form = root.querySelector<HTMLFormElement>('[data-chat-form]')!;
    const input = root.querySelector<HTMLTextAreaElement>('[data-chat-input]')!;
    const send = root.querySelector<HTMLButtonElement>('[data-chat-send]')!;
    const greeting = log.firstElementChild!.cloneNode(true);

    let history: Msg[] = load();
    let busy = false;
    history.forEach((m) => addBubble(m.role, m.content));
    chips.hidden = history.length > 0;

    const open = (): void => {
        panel.hidden = false;
        root.classList.add('is-open');
        launcher.setAttribute('aria-expanded', 'true');
        document.documentElement.classList.add('chat-open');
        scrollDown();
        if (window.matchMedia('(hover: hover)').matches) input.focus();
        trackEvent('Asistente', { accion: 'abrir' });
    };
    const close = (): void => {
        panel.hidden = true;
        root.classList.remove('is-open');
        launcher.setAttribute('aria-expanded', 'false');
        document.documentElement.classList.remove('chat-open');
        launcher.focus();
    };

    launcher.addEventListener('click', () => (panel.hidden ? open() : close()));
    root.querySelector('[data-chat-close]')!.addEventListener('click', close);
    root.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !panel.hidden) close();
    });

    root.querySelector('[data-chat-reset]')!.addEventListener('click', () => {
        if (busy) return;
        history = [];
        save();
        log.replaceChildren(greeting.cloneNode(true), chips);
        chips.hidden = false;
        input.focus();
    });

    chips.addEventListener('click', (e) => {
        const chip = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-chat-suggest]');
        if (chip) void ask(chip.textContent!.trim());
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        void ask(input.value);
    });
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
            e.preventDefault();
            form.requestSubmit();
        }
    });
    input.addEventListener('input', autosize);

    async function ask(raw: string): Promise<void> {
        const text = raw.trim().slice(0, 600);
        if (!text || busy) return;
        busy = true;
        send.disabled = true;
        chips.hidden = true;
        input.value = '';
        autosize();

        history.push({ role: 'user', content: text });
        save();
        addBubble('user', text);
        const typing = addTyping();
        trackEvent('Asistente', { accion: 'pregunta' });

        let reply: string;
        let ok = false;
        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify({ messages: history.slice(-MAX_KEEP) }),
            });
            const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
            ok = res.ok && typeof data.reply === 'string';
            reply = ok ? data.reply! : data.error || 'No pude responder ahora. Inténtalo de nuevo en un momento.';
        } catch {
            reply = 'No hay conexión. Revisa tu internet e inténtalo de nuevo.';
        }

        typing.remove();
        if (ok) {
            history.push({ role: 'assistant', content: reply });
        } else {
            // La pregunta que falló sale del historial: así se puede volver a enviar
            history.pop();
        }
        save();
        addBubble('assistant', reply, !ok);
        busy = false;
        send.disabled = false;
        if (window.matchMedia('(hover: hover)').matches) input.focus();
    }

    function addBubble(role: Msg['role'], text: string, error = false): void {
        const el = document.createElement('div');
        el.className = `chatbot__msg chatbot__msg--${role === 'user' ? 'user' : 'bot'}${error ? ' chatbot__msg--error' : ''}`;
        if (role === 'user') el.textContent = text;
        else el.innerHTML = format(text);
        log.append(el);
        scrollDown();
    }

    function addTyping(): HTMLElement {
        const el = document.createElement('div');
        el.className = 'chatbot__msg chatbot__msg--bot chatbot__typing';
        el.setAttribute('aria-label', 'Escribiendo');
        el.innerHTML = '<i></i><i></i><i></i>';
        log.append(el);
        scrollDown();
        return el;
    }

    function scrollDown(): void {
        log.scrollTop = log.scrollHeight;
    }

    function autosize(): void {
        input.style.height = 'auto';
        input.style.height = `${Math.min(input.scrollHeight, 120)}px`;
    }

    function save(): void {
        try {
            sessionStorage.setItem(STORE, JSON.stringify(history.slice(-MAX_KEEP)));
        } catch {
            // Sin almacenamiento (modo privado): la conversación vive solo en esta página
        }
    }
}

function load(): Msg[] {
    try {
        const data: unknown = JSON.parse(sessionStorage.getItem(STORE) ?? '[]');
        if (!Array.isArray(data)) return [];
        return data.filter(
            (m): m is Msg => (m?.role === 'user' || m?.role === 'assistant') && typeof m?.content === 'string',
        );
    } catch {
        return [];
    }
}

/**
 * Texto del asistente -> HTML seguro: se escapa todo y luego se reconocen **negritas**,
 * listas con "- ", rutas de la web (/nova-pos, /servicios/...) y el número de WhatsApp.
 */
function format(text: string): string {
    const escape = (s: string): string =>
        s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const inline = (s: string): string =>
        escape(s)
            .replace(/`([^`]+)`/g, '$1') // la IA a veces escribe las rutas como código
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/(^|[\s(]|<strong>)(\/[a-z0-9][a-z0-9\-/]*(?:#[a-z0-9-]+)?)/gi, (_, pre: string, path: string) => {
                const clean = path.replace(/[.,;:]+$/, '');
                return `${pre}<a href="${clean}">${clean}</a>${path.slice(clean.length)}`;
            })
            .replace(/\+51\s?9\d{2}\s?\d{3}\s?\d{3}/g, (n) => `<a href="https://wa.me/${n.replace(/\D/g, '')}" target="_blank" rel="noopener">${n}</a>`);

    const out: string[] = [];
    let items: string[] = [];
    const flush = (): void => {
        if (items.length) out.push(`<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`);
        items = [];
    };
    for (const line of text.split('\n')) {
        const t = line.trim();
        const m = /^(?:[-*•]|\d+[.)])\s+(.*)$/.exec(t);
        if (m) {
            items.push(inline(m[1]!));
            continue;
        }
        flush();
        if (t) out.push(`<p>${inline(t)}</p>`);
    }
    flush();
    return out.join('');
}
