// Loop of gentle wind and plucked fifths. Render once with node tools/sound.mjs and ffmpeg.
import { writeFileSync } from "node:fs";
const rate = 32000,
  N = rate * 40,
  data = Buffer.alloc(N * 2);
let noise = 0;
const notes = [
  0, 7, 12, 14, 16, 14, 12, 7, 5, 7, 9, 12, 7, 5, 2, 0, 0, 7, 9, 12, 14, 16, 19,
  16, 14, 12, 9, 7, 5, 7, 2, 0,
];
for (let i = 0; i < N; i++) {
  const t = i / rate;
  noise = noise * 0.995 + 0.005 * (Math.random() - 0.5);
  let s = noise * (0.35 + 0.17 * Math.cos((t * 2 * Math.PI) / 8));
  for (let j = 0; j < notes.length; j++) {
    const d = t - j * 1.19;
    if (d < 0 || d > 4) continue;
    const a = d * 2 * Math.PI * 146.83 * 2 ** (notes[j] / 12);
    s +=
      0.19 *
      (1 - Math.exp(-d * 65)) *
      Math.exp(-d * 1.98) *
      (Math.sin(a) +
        0.45 * Math.sin(a * 2.001) +
        0.26 * Math.sin(a * 3.01) +
        0.26 * Math.sin(a * 1.005));
  }
  data.writeInt16LE(Math.round(32767 * s * Math.min(1, t, 40 - t)), i * 2);
}
writeFileSync(".tmp/sound.raw", data);
