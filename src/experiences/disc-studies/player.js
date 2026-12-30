import {clock, spectrum, envelope} from './analysis.mjs';
export function player(root, $, demo, notify, signal) {
  const audio = $('audio'),
    play = $('#play'),
    volume = $('#volume'),
    mute = $('#mute');
  const seek = $('#seek'),
    canvas = $('#waveform'),
    ctx = canvas.getContext('2d');
  let ac, analyser, data, gain, tone, send, wet;
  let url = demo,
    revision = 0,
    wave = null,
    fraction = 0,
    lastEffect = -1;
  let attempt = 0;

  function graph() {
    if (ac) return;
    ac = new AudioContext();
    analyser = ac.createAnalyser();
    analyser.fftSize = 2048;
    analyser.minDecibels = -84;
    analyser.maxDecibels = -14;
    analyser.smoothingTimeConstant = 0.5;
    data = new Uint8Array(analyser.frequencyBinCount);
    tone = ac.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = ac.sampleRate / 2;
    tone.Q.value = -2;
    gain = ac.createGain();
    gain.gain.value = +volume.value;
    ac.createMediaElementSource(audio).connect(analyser).connect(tone).connect(gain).connect(ac.destination);
    send = ac.createGain();
    send.gain.value = 0;
    const delay = ac.createDelay();
    delay.delayTime.value = 0.36;
    const feedback = ac.createGain();
    feedback.gain.value = 0.44;
    const highpass = ac.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 350;
    wet = ac.createGain();
    wet.gain.value = 0;
    analyser.connect(send).connect(highpass).connect(delay).connect(wet).connect(gain);
    delay.connect(feedback).connect(delay);
  }

  function perform(study, amount) {
    if (!ac) return;
    const strength = audio.paused ? 0 : Math.min(1, amount * 1.6);
    if (!strength && lastEffect === 0) return;
    lastEffect = strength;
    const rate = study === 0 ? 1 - strength * 0.7 : 1;
    audio.preservesPitch = false;
    if (Math.abs(audio.playbackRate - rate) > 0.005 || rate === 1) audio.playbackRate = rate;
    const echo = study === 1 ? strength : 0;
    send.gain.setTargetAtTime(echo * 0.56, ac.currentTime, 0.025);
    wet.gain.setTargetAtTime(echo ? 1 : 0, ac.currentTime, echo ? 0.025 : 0.18);
    const cutoff = study === 2 ? Math.pow(0.019, strength) : 1;
    tone.frequency.setTargetAtTime((ac.sampleRate / 2) * cutoff, ac.currentTime, 0.02);
  }
  function bands() {
    if (!analyser || audio.paused || audio.readyState < 3) return [0, 0, 0, false];
    analyser.getByteFrequencyData(data);
    return [...spectrum(data, ac.sampleRate), true];
  }
  function draw() {
    const w = canvas.width,
      h = canvas.height;
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const line = Math.round(fraction * w);
    if (wave) {
      const bars = Math.max(1, Math.floor(canvas.clientWidth / 3.3));
      const gap = w / bars;
      for (let i = 0; i < bars; i++) {
        const start = Math.floor((i * wave.length) / bars);
        const end = Math.max(start + 1, Math.floor(((i + 1) * wave.length) / bars));
        let sum = 0;
        for (let j = start; j < end; j++) sum += wave[j];
        const height = Math.max(3, h * Math.pow(sum / (end - start), 0.83));
        ctx.fillStyle = i * gap < line ? '#173baa' : '#62635e';
        ctx.fillRect(Math.floor(i * gap), (h - height) / 2, Math.ceil(gap * 0.46), height);
      }
    } else {
      ctx.fillStyle = '#999a93';
      ctx.fillRect(0, h / 2 - 2, w, 4);
      ctx.fillStyle = '#173baa';
      ctx.fillRect(0, h / 2 - 2, line, 4);
    }
    ctx.fillStyle = '#173baa';
    ctx.fillRect(Math.min(w - 4, line), 0, 4, h);
  }
  const observer = new ResizeObserver(() => {
    canvas.width = canvas.clientWidth * 2;
    canvas.height = canvas.clientHeight * 2;
    draw();
  });
  observer.observe(canvas);

  async function getWave(file, id) {
    wave = null;
    draw();
    // Long DJ mixes stay streamed, with a linear seek bar instead of a full PCM decode.
    if (file && (file.size > 16 * 1024 * 1024 || audio.duration > 360)) return;
    try {
      const bytes = file ? await file.arrayBuffer() : await (await fetch(demo, {signal})).arrayBuffer();
      if (id !== revision) return;
      const offline = new OfflineAudioContext(1, 1, 12000);
      const buffer = await offline.decodeAudioData(bytes);
      if (id !== revision) return;
      wave = envelope(buffer.getChannelData(0), 2400);
      draw();
    } catch {
      /* Native media playback can support more codecs than decodeAudioData. */
    }
  }
  function progress() {
    const duration = audio.duration;
    const valid = Number.isFinite(duration) && duration > 0;
    seek.disabled = !valid;
    seek.max = valid ? duration : 1;
    seek.value = audio.currentTime;
    fraction = valid ? audio.currentTime / duration : 0;
    $('#elapsed').textContent = clock(audio.currentTime);
    $('#duration').textContent = clock(duration);
    seek.setAttribute('aria-valuetext', clock(audio.currentTime) + ' of ' + clock(duration));
    draw();
  }
  audio.ondurationchange = audio.ontimeupdate = audio.onseeked = progress;
  seek.oninput = () => {
    audio.currentTime = Number(seek.value);
    progress();
  };
  function state() {
    const paused = audio.paused;
    play.title = paused ? 'Play' : 'Pause';
    play.setAttribute('aria-label', play.title);
    play.querySelector('path').setAttribute('d', paused ? 'M6 3.2 21 12 6 20.8Z' : 'M5 4h5v16H5zm9 0h5v16h-5z');
    if (paused) perform(0, 0);
  }
  audio.onplay = audio.onpause = state;
  audio.onerror = () => notify('Could not play this track. Load another audio file.');
  async function toggle() {
    const id = ++attempt;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    try {
      graph();
      if (audio.error) audio.load();
      await Promise.all([ac.resume(), audio.play()]);
    } catch (error) {
      if (id === attempt && error.name !== 'AbortError')
        notify('Playback failed. Try Play again or load another file.');
    }
  }
  play.onclick = toggle;
  let previous = 0.75;
  function setLevel(v) {
    if (v > 0) previous = v;
    volume.value = v;
    volume.style.setProperty('--v', v * 100 + '%');
    volume.setAttribute('aria-valuetext', Math.round(v * 100) + ' percent');
    mute.title = v ? 'Mute' : 'Unmute';
    mute.setAttribute('aria-label', mute.title);
    $('#waves').setAttribute('d', v ? 'M16 8q4 4 0 8m3-11q7 7 0 14' : 'M16 9l6 6m-6 0 6-6');
    if (ac) gain.gain.setTargetAtTime(v, ac.currentTime, 0.015);
  }
  mute.onclick = () => setLevel(+volume.value ? 0 : previous);
  volume.oninput = () => setLevel(+volume.value);

  let cancelProbe;
  async function load(file) {
    cancelProbe?.();
    const id = ++revision;
    $('.notice').hidden = true;
    if (
      file &&
      file.type &&
      !file.type.startsWith('audio/') &&
      !/\.(wav|mp3|m4a|ogg|aac|flac|opus)$/i.test(file.name)
    ) {
      notify('Choose an audio file such as an MP3 or WAV.');
      return;
    }
    const next = file ? URL.createObjectURL(file) : demo;
    if (file) {
      const check = new Audio();
      check.preload = 'metadata';
      const valid = await new Promise((resolve) => {
        cancelProbe = () => resolve(false);
        check.onloadedmetadata = () => resolve(Number.isFinite(check.duration) && check.duration > 0);
        check.onerror = () => resolve(false);
        check.src = next;
      });
      if (id === revision) cancelProbe = null;
      check.removeAttribute('src');
      check.load();
      if (!valid || id !== revision) {
        URL.revokeObjectURL(next);
        if (id === revision) notify('Cannot read this audio. Try an MP3 or WAV file.');
        return;
      }
    }
    const resume = !audio.paused;
    audio.pause();
    if (url !== demo) URL.revokeObjectURL(url);
    url = next;
    const name = file ? file.name.replace(/\.[^.]+$/, '') : 'Return Signal';
    $('#name').textContent = name;
    $('#name').title = name;
    $('#source').textContent = file ? 'Local audio' : 'ROOM Original';
    wave = null;
    audio.onloadedmetadata = () => getWave(file, id);
    audio.src = url;
    progress();
    if (resume) toggle();
  }
  $('#load').onclick = () => $('#file').click();
  $('#file').onchange = (event) => {
    const file = event.target.files[0];
    if (file) load(file);
    event.target.value = '';
  };
  root.ondragover = (e) => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    $('.drop').hidden = false;
  };
  root.ondragleave = (e) => {
    if (!e.relatedTarget) $('.drop').hidden = true;
  };
  root.ondrop = (e) => {
    e.preventDefault();
    $('.drop').hidden = true;
    const file = e.dataTransfer.files[0];
    if (file) load(file);
  };
  progress();
  getWave(null, revision);
  function dispose() {
    revision++;
    attempt++;
    cancelProbe?.();
    observer.disconnect();
    audio.onloadedmetadata = audio.ondurationchange = audio.ontimeupdate = audio.onseeked = null;
    audio.onerror = audio.onplay = audio.onpause = null;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    if (url !== demo) URL.revokeObjectURL(url);
    ac?.close();
  }
  return {toggle, bands, perform, load, dispose};
}
