/** Hilo aparte para la película del hero: solo pasa mensajes a film-engine.ts. */
import { createEngine, type Engine, type FromEngine, type ToEngine } from './film-engine';

const scope = self as unknown as { onmessage: ((e: MessageEvent<ToEngine>) => void) | null; postMessage(m: FromEngine): void };
let engine: Engine | null = null;

scope.onmessage = ({ data }) => {
    if (data.type === 'init') engine = createEngine(data.canvas, data.options, (m) => scope.postMessage(m));
    else if (data.type === 'seek') engine?.seek(data.t);
    else if (data.type === 'idle') engine?.idle();
    else if (data.type === 'theme') engine?.theme(data.light);
    else engine?.size(data.w, data.h);
};
