import type {EnemyDefinition} from '../contracts';

export const width = 128,
  height = 152;
const ink = '#060927',
  paper = '#fff3cf',
  blue = '#294ac8',
  sky = '#a4c0ff',
  gold = '#ffd270';

// Work in the plane's local coordinates, with the origin at the centre.
// Keep the alpha mask for picking, including the holes in each engraving.
export function engrave(def: EnemyDefinition, health: number, dilated: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext('2d')!;
  c.translate(width / 2, height / 2);
  c.scale(1, -1);
  const path = (d: string, fill = '', stroke = '', weight = 1) => {
    const shape = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(shape);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = weight;
      c.stroke(shape);
    }
  };
  const disc = (x: number, y: number, r: number, fill: string, stroke = '', weight = 1) => {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = fill;
    c.fill();
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = weight;
      c.stroke();
    }
  };
  const mirror = (draw: () => void) => {
    draw();
    c.save();
    c.scale(-1, 1);
    draw();
    c.restore();
  };
  const star = (x: number, y: number, r: number, color = paper) => {
    c.save();
    c.translate(x, y);
    c.scale(r / 6, r / 6);
    path('M0 -8 Q1 0 6 0 Q1 1 0 8 Q-1 1 -6 0 Q-1 0 0 -8Z', color);
    c.restore();
  };
  const halo = (y: number, r: number, rays: number) => {
    c.save();
    c.translate(0, y);
    disc(0, 0, r, ink, gold, 1.6);
    disc(0, 0, r - 4, blue, paper);
    for (let i = 0; i < rays; i++) {
      c.rotate((Math.PI * 2) / rays);
      c.fillStyle = i % 2 ? sky : paper;
      c.fillRect(-0.65, 0, 1.3, r - 6);
      c.fillStyle = gold;
      c.fillRect(-0.85, r + 2, 1.7, i % 4 ? 4 : 10);
    }
    c.restore();
  };

  if (def.kind === 'bone') {
    halo(-31, 31, 48);
    // Funeral mantle and lifted hands.
    path(
      'M0 -55 Q-17 -51 -20 -26 L-33 -10 L-49 29 L-27 19 L-33 55 L-13 49 L0 59 L13 49 L33 55 L27 19 L49 29 L33 -10 L20 -26 Q17 -51 0 -55Z',
      ink,
      paper,
      2.4,
    );
    mirror(() => {
      path('M0 -53 Q17 -49 19 -25 L30 -11 L43 24 L29 10 L26 -6 L13 -17 L10 -38Z', blue);
      path('M0 -53 L13 -40 L19 -22 M18 -19 L28 -10 L40 18 M14 -6 L21 0 L28 50 L17 35 L14 47 L6 40 L2 53', '', sky, 2);
      path('M10 15 L20 33 L16 18 L22 25 L20 7 L16 2Z', blue);
      path('M38 5 L49 -14 L50 -26 M49 -13 L56 -23 M48 -9 L44 -19 M43 -5 L40 -14 M40 4 L53 -8', '', ink, 5);
      path('M38 5 L49 -14 L50 -26 M49 -13 L56 -23 M48 -9 L44 -19 M43 -5 L40 -14 M40 4 L53 -8', '', paper, 2);
      disc(47, -10, 4, paper);
      star(50, -36, 6, gold);
      for (let i = 0; i < 5; i++) {
        const y = i * 5 - 8;
        path(`M1 ${y + 4} Q${20 - i} ${y - 6} ${13 - i} ${y + 5}`, '', paper, 2.5);
      }
    });
    path('M0 -10 V21', '', gold, 3);
    star(0, 28, 7, gold);
    path('M-7 -15 V-21 L-13 -24 Q-18 -43 0 -43 Q18 -43 13 -24 L7 -21 V-15Z', paper);
    mirror(() => {
      disc(7, -30, 5, ink);
      disc(6, -30, 1.6, gold);
      path('M3 -15 V-20', '', ink, 1.7);
    });
    path('M0 -28 L3 -22 H-3Z', ink);
  } else if (def.kind === 'eye') {
    halo(0, 49, 72);
    mirror(() => {
      for (const y of [-1, 1]) {
        star(35, 35 * y, 5);
        star(54, 25 * y, 3);
      }
      for (let i = 0; i < 6; i++) {
        const x = i * 8,
          y = -24 + i * i * 0.53;
        path(`M${x - 2} ${y} L${x + i * 2} ${y - 15} L${x + 3} ${y + 2}Z`, ink, gold);
      }
    });
    path('M-55 0 Q0 -53 55 0 Q0 53 -55 0Z', paper, ink, 5);
    path('M-50 0 Q0 -34 50 0 Q0 -48 -50 0Z', sky);
    disc(0, 0, 23, blue, ink, 3);
    for (let i = 0; i < 40; i++) {
      c.rotate(Math.PI / 20);
      c.fillStyle = i % 2 ? sky : gold;
      c.fillRect(-0.6, 11, 1.2, i % 3 ? 9 : 6);
    }
    disc(0, 0, dilated ? 17 : 11, ink);
    disc(6, -7, 4, paper);
    star(0, -49, 8);
    star(0, 49, 8);
  } else {
    halo(-17, 26, 36);
    mirror(() => {
      // Two pairs of scalloped wings, with a false eye on each.
      path('M2 4 Q53 -1 39 34 L34 31 L29 38 L26 34 Q30 49 39 56 Q20 54 14 36 L4 28Z', ink, paper, 2);
      path('M8 14 Q28 25 30 48 M5 9 Q39 12 37 28 M8 14 L27 29', '', gold, 2);
      path('M0 -8 Q24 -40 60 -48 Q59 -17 51 -6 L47 -7 L41 4 L37 1 L30 10 L25 6 L18 12 L5 4Z', ink, paper, 2);
      path('M5 -8 Q28 -39 56 -43 L39 -6 L21 6Z', sky);
      for (let i = 0; i < 5; i++) path(`M4 -5 L${23 + i * 7} ${4 - i * 10}`, '', blue, 2);
      disc(35, -21, 12, ink, gold, 2);
      star(35, -21, 8);
      disc(28, 20, 5, blue, paper);
      path('M2 -13 Q12 -38 21 -34', '', paper, 2);
      star(20, -34, 3);
    });
    path('M0 -22 Q13 -11 0 33 Q-13 -11 0 -22Z', gold, ink, 2);
    for (let y = 0; y < 19; y += 5) path(`M-4 ${y} l4 3 4 -3`, '', ink, 2);
  }
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 14;
    disc(x, 67, 5, ink, gold);
    if (i < health) star(x, 67, 4, gold);
  }
  const pixels = c.getImageData(0, 0, width, height).data;
  for (let i = 3; i < pixels.length; i += 4) pixels[i] = pixels[i] > 95 ? 255 : 0;
  return new Uint8Array(pixels.buffer);
}
