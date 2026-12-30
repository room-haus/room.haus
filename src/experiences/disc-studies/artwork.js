// Artwork is printed in the flat disc's UV space before the mesh bends.
export function printLabel(logo, study) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 2048;
  const ctx = canvas.getContext('2d');
  ctx.translate(1024, 1024);
  ctx.scale(1.024, 1.024);
  const black = '#090911';
  const blue = '#102daa';
  ctx.fillStyle = black;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (study === 2) {
    // A radial label breaks into nine lobes on the folded surface.
    for (let i = 0; i < 9; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 9);
      ctx.drawImage(logo, -165, -702, 330, 60);
      ctx.strokeStyle = blue;
      ctx.lineWidth = 7;
      for (let j = 0; j < 9; j++) {
        ctx.beginPath();
        ctx.ellipse(0, -479, 21 + j * 13, 32 + j * 15, 0, 0, 2 * Math.PI);
        ctx.stroke();
      }
      ctx.font = '25px DiscCode,monospace';
      ctx.fillText('03   /   PHASE BLOOM', 0, -790);
      ctx.restore();
    }
    ctx.strokeStyle = black;
    ctx.lineWidth = 6;
    for (const radius of [305, 887, 902, 910, 932, 958]) {
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, 2 * Math.PI);
      ctx.stroke();
    }
    return canvas;
  }
  ctx.drawImage(logo, -475, -680, 950, 174);
  ctx.font = '30px DiscCode,monospace';
  ctx.fillText(['01    SOFT DISC', '02    ECHO STACK', '03    PHASE BLOOM'][study], 0, -415);
  ctx.font = '24px DiscCode,monospace';
  const words = 'ROOM.HAUS   ✳   DISC STUDIES   /   EXPERIMENTAL SOUND SERIES   •   WASHINGTON, D.C.   •   ';
  const step = (Math.PI * 2) / (words.length * 4);
  for (const ch of words.repeat(4)) {
    ctx.fillText(ch, 0, -916);
    ctx.rotate(step);
  }
  ctx.strokeStyle = black;
  ctx.lineWidth = 3;
  for (const rad of [892, 943, 305]) {
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, 878, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = blue;
  ctx.lineWidth = 6;
  if (study === 1) {
    ctx.strokeStyle = blue;
    ctx.lineWidth = 10;
    for (let i = 0; i < 26; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, 342 + i * 20, 0.36, Math.PI - 0.36);
      ctx.stroke();
    }
  } else {
    // Offset impressions of a single contour, after ROOM's punctuation print.
    for (let i = 0; i < 28; i++) {
      ctx.beginPath();
      ctx.ellipse(-180 + i * 13, 570, 735, 32 + i * 8, (i - 14) * 0.011, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.font = 'bold 49px Arial';
  ctx.fillText('RS–0' + (study + 1), -584, -20);
  ctx.font = '23px DiscCode,monospace';
  ctx.fillText('STEREO   //   2 CH', -584, 35);
  for (let i = 0; i < 40; i++) {
    ctx.fillRect(474 + i * 6, -65, (Math.sin(i * 17.2) + 1) * 1.8 + 1, 95);
  }
  ctx.fillText('R – 0 0 ' + (study + 1), 594, 66);
  return canvas;
}
