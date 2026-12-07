// Warung Senja — mouse, touch and keyboard input. Converts client pixels to
// the 1280x720 logical field and reports plain actions; the world decides
// what they mean. Keyboard: 1-9 inventory, H hint, M mute, Esc deselect,
// Tab cycles hotspots, Enter activates the focused one.
import { FIELD } from './config.js';

export function createInput(canvas, handlers) {
  let hover = { x: -1, y: -1 };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    hover = toLogical(event);
    handlers.onMove(hover.x, hover.y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event);
    handlers.onClick(p.x, p.y);
  });
  canvas.addEventListener('pointerleave', () => handlers.onMove(-1, -1));

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { handlers.onKey('escape'); return; }
    if (event.key === 'Tab') { event.preventDefault(); handlers.onKey('tab'); return; }
    if (event.key === 'Enter') { handlers.onKey('enter'); return; }
    const k = event.key.toLowerCase();
    if (k === 'h') handlers.onKey('hint');
    else if (k === 'm') handlers.onKey('mute');
    else if (k >= '1' && k <= '9') handlers.onKey(`slot${k}`);
  });

  return { get hover() { return hover; } };
}
