import {createScene} from './scene.js';
import {player} from './player.js';

export function mount(root, demo) {
  const controller = new AbortController();
  const {signal} = controller;
  const $ = (s) => root.querySelector(s);
  const initiallyFull = !!document.fullscreenElement;
  $('#art').focus({preventScroll: true});
  const dialog = $('dialog');
  const notice = $('.notice');
  function notify(message) {
    notice.querySelector('span').textContent = message;
    notice.hidden = false;
  }
  notice.querySelector('button').onclick = () => (notice.hidden = true);
  const audio = player(root, $, demo, notify, signal);
  const studies = [
    ['Soft Disc', 'Drag to bend', 'Slowing down'],
    ['Echo Stack', 'Drag to split', 'Adding echo'],
    ['Phase Bloom', 'Drag to twist', 'Sweeping filter'],
  ];
  let study = 0,
    scene;
  function change(next) {
    study = (next + studies.length) % studies.length;
    $('#number').textContent = '0' + (study + 1);
    $('h1').textContent = studies[study][0];
    $('#gesture').textContent = studies[study][1];
    scene?.change(study);
  }
  function perform(index, strength) {
    audio.perform(index, strength);
    const caption = studies[index][strength > 0.05 && !$('audio').paused ? 2 : 1];
    if ($('#gesture').textContent !== caption) $('#gesture').textContent = caption;
  }
  $('#prev').onclick = () => change(study - 1);
  $('#next').onclick = () => change(study + 1);
  $('#info').onclick = () => dialog.showModal();
  $('#restore').onclick = () => {
    audio.load();
    dialog.close();
  };
  dialog.onclick = (e) => {
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  };
  const expand = $('#expand');
  expand.hidden = !document.fullscreenEnabled;
  expand.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      notify('Fullscreen is unavailable in this browser.');
    }
  };
  function updateFullscreen() {
    const full = !!document.fullscreenElement;
    expand.title = full ? 'Exit fullscreen' : 'Enter fullscreen';
    expand.setAttribute('aria-label', expand.title);
    expand
      .querySelector('path')
      .setAttribute('d', full ? 'M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6' : 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6');
  }
  document.addEventListener('fullscreenchange', updateFullscreen, {signal});
  updateFullscreen();
  root.onkeydown = (e) => {
    if (dialog.open || e.altKey || e.ctrlKey || e.metaKey || e.target.matches('input')) return;
    if (e.key === 'Escape') notice.hidden = true;
    if (['1', '2', '3'].includes(e.key)) change(+e.key - 1);
    if (e.target.closest('button') && !e.key.startsWith('Arrow')) return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat) audio.toggle();
    } else if (e.key === 'Enter' || e.key.startsWith('Arrow')) {
      e.preventDefault();
      if (!e.repeat) scene?.key(e.key);
    }
  };
  async function start() {
    await Promise.allSettled([$('.mark').decode(), document.fonts.load('24px DiscCode')]);
    if (signal.aborted) return;
    try {
      scene = createScene($('#art'), $('.mark'), audio.bands, perform, signal);
      if (study) scene.change(study);
    } catch (err) {
      console.error(err);
      $('#unsupported').hidden = false;
      for (const el of root.querySelectorAll('#art,.guide,.study')) el.hidden = true;
    }
  }
  start();
  return () => {
    controller.abort();
    scene?.dispose();
    audio.dispose();
    if (!initiallyFull && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };
}
