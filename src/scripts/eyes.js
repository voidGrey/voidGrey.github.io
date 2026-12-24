import { $ } from './dom.js';
import { createPainter } from './eye-painter.js';

// Çizim mümkünse arka plan iş parçacığında yapılır, böylece kaydırma etkilenmez.
export const canvas = $('eyes');

function connect() {
  if (canvas.transferControlToOffscreen && window.Worker) {
    const worker = new Worker(new URL('./eye-worker.js', import.meta.url), { type: 'module' });
    const offscreen = canvas.transferControlToOffscreen();
    let busy = false;
    worker.onmessage = () => { busy = false; };
    worker.postMessage(['canvas', offscreen], [offscreen]);
    return {
      resize: (...size) => worker.postMessage(['resize', size]),
      paint(state) {
        if (busy) return;
        busy = true;
        worker.postMessage(['paint', state]);
      },
    };
  }
  return createPainter(canvas);
}

const painter = connect();
export const paintEyes = (state) => painter.paint(state);
export const fitEyes = () => painter.resize(innerWidth, innerHeight, Math.min(devicePixelRatio || 1, 2));
