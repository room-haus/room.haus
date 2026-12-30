export function clock(seconds) {
  if (!Number.isFinite(seconds)) return '--:--';
  return [Math.floor(seconds / 60), Math.floor(seconds % 60)].map((n) => String(n).padStart(2, '0')).join(':');
}

// RMS across logarithmically spaced regions, independent of the output gain.
export function spectrum(data, sampleRate) {
  const bin = sampleRate / (2 * data.length);
  function energy(start, end, boost) {
    const first = Math.max(1, Math.round(start / bin));
    const last = Math.min(data.length, Math.round(end / bin));
    let sum = 0;
    for (let i = first; i < last; i++) sum += data[i] ** 2;
    return Math.min(1, (Math.sqrt(sum / Math.max(1, last - first)) * boost) / 255);
  }
  return [energy(35, 160, 1.25), energy(160, 2500, 1.95), energy(2500, 12500, 2.8)];
}

export function envelope(samples, count) {
  const result = new Float32Array(count);
  let peak = 0.001;
  for (let i = 0; i < count; i++) {
    const start = Math.floor((i * samples.length) / count);
    const end = Math.floor(((i + 1) * samples.length) / count);
    let sum = 0;
    for (let j = start; j < end; j++) sum += samples[j] * samples[j];
    result[i] = Math.sqrt(sum / Math.max(1, end - start));
    peak = Math.max(peak, result[i]);
  }
  return result.map((v) => v / peak);
}
