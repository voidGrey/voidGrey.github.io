import { createPainter } from './eye-painter.js';

let painter;
onmessage = ({ data: [kind, value] }) => {
  if (kind === 'canvas') painter = createPainter(value);
  else if (kind === 'resize') painter.resize(...value);
  else {
    painter.paint(value);
    postMessage('painted');
  }
};
