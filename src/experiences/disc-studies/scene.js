import * as THREE from 'three';
import vertexShader from './disc.vert';
import fragmentShader from './disc.frag';
import {printLabel} from './artwork.js';

function discGeometry() {
  const points = [],
    uv = [],
    indices = [];
  const segments = 420,
    rings = 100;
  // One continuous strip from the spindle wall across the face and down the rim.
  for (let i = -1; i <= rings + 1; i++) {
    const r = 0.125 + 0.875 * THREE.MathUtils.clamp(i / rings, 0, 1);
    const wall = i < 0 || i > rings;
    for (let j = 0; j < segments; j++) {
      const a = (2 * Math.PI * j) / segments;
      points.push(r * Math.cos(a), r * Math.sin(a), wall ? -0.021 : 0);
      uv.push(0, wall ? 50 : 0);
      if (i < rings + 1) {
        const k = (i + 1) * segments + j,
          next = (i + 1) * segments + ((j + 1) % segments);
        indices.push(k, k + segments, next, next, k + segments, next + segments);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  return g;
}

export function createScene(canvas, logo, audioBands, perform, signal) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.z = 7;
  const cluster = new THREE.Group();
  scene.add(cluster);
  const geometry = discGeometry();
  const labels = [0, 1, 2].map((i) => {
    const tex = new THREE.CanvasTexture(printLabel(logo, i));
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return tex;
  });
  const pull = new THREE.Vector2(),
    target = new THREE.Vector2(),
    velocity = new THREE.Vector2();
  const anchor = new THREE.Vector2(),
    bands = new THREE.Vector3();
  const values = {
    time: {value: 0},
    hit: {value: 0},
    age: {value: 10},
    spin: {value: 0},
    bands: {value: bands},
    pull: {value: pull},
    anchor: {value: anchor},
    study: {value: 0},
    artwork: {value: labels[0]},
  };
  for (let i = -2; i <= 2; i++) {
    const material = new THREE.ShaderMaterial({
      uniforms: {...values, layer: {value: i}},
      vertexShader,
      fragmentShader,
      side: THREE.DoubleSide,
      transparent: true,
      forceSinglePass: true,
    });
    const disc = new THREE.Mesh(geometry, material);
    disc.visible = i === 0;
    disc.renderOrder = i;
    cluster.add(disc);
  }
  const shadow = document.createElement('div');
  shadow.className = 'shadow';
  canvas.before(shadow);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let radius = 1,
    cx = 0,
    cy = 0,
    study = 0,
    gesture = null,
    transition = 0,
    last = 0;
  let zoom = 1,
    dirty = true,
    heldKey = null;
  function resize() {
    dirty = true;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, 2200 / w));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const narrow = w <= 680 && (innerHeight > 610 || w <= 490);
    const landscape = innerHeight <= 610 && w > 490;
    cx = w * (landscape ? 0.59 : 0.5);
    cy = narrow ? (h - 116) * 0.53 : h * 0.485;
    radius = Math.min(w * (narrow ? 0.457 : 0.345), (narrow ? h - 130 : h) * 0.475);
    Object.assign(shadow.style, {
      left: (cx / w) * 100 + '%',
      top: ((cy + radius * 0.83) / h) * 108 - 8 + '%',
      width: radius * 1.66 + 'px',
      height: radius * 0.235 + 'px',
    });
    renderer.render(scene, camera);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  function change(index) {
    dirty = true;
    study = index;
    values.study.value = index;
    values.artwork.value = labels[index];
    cluster.children.forEach((disc, i) => (disc.visible = i === 2 || index === 1));
    transition = reduce.matches ? 0 : 1;
    zoom = 1;
    values.spin.value = 0;
    target.set(0, 0);
  }

  function pointer(e) {
    const box = canvas.getBoundingClientRect();
    return new THREE.Vector2((e.clientX - box.left - cx) / radius, (cy - e.clientY + box.top) / radius).rotateAround(
      {x: 0, y: 0},
      -0.41,
    );
  }
  function strike(point) {
    anchor.copy(point).clampLength(0, 0.96);
    values.age.value = 0;
    values.hit.value = reduce.matches ? 0.22 : 1;
  }
  canvas.onpointerdown = (e) => {
    if (gesture || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    const start = pointer(e);
    gesture = {id: e.pointerId, start};
    strike(start);
  };
  canvas.onpointermove = (e) => {
    if (e.pointerId === gesture?.id) target.copy(pointer(e).sub(gesture.start)).clampLength(0, 1.3);
  };
  canvas.onlostpointercapture = () => {
    gesture = null;
    target.set(0, 0);
  };
  function onWheel(e) {
    if (e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    dirty = true;
    zoom = THREE.MathUtils.clamp(zoom * Math.exp(-e.deltaY * 0.001), 0.65, 1.45);
  }
  canvas.addEventListener('wheel', onWheel, {passive: false, signal});
  function key(key) {
    if (key === 'Enter') {
      strike(new THREE.Vector2());
      return;
    }
    const dir = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, 1],
      ArrowDown: [0, -1],
    }[key];
    if (!dir) return;
    strike(new THREE.Vector2(...dir).multiplyScalar(0.55));
    heldKey = key;
    target.copy(anchor);
    velocity.copy(anchor).multiplyScalar(9);
  }
  function release() {
    heldKey = null;
    gesture = null;
    target.set(0, 0);
    perform(study, 0);
  }
  window.addEventListener(
    'keyup',
    (e) => {
      if (e.key === heldKey) release();
    },
    {signal},
  );
  window.addEventListener('blur', release, {signal});
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) release();
    },
    {signal},
  );
  let frame;
  function draw(now) {
    const dt = Math.min(0.034, (now - last) * 0.001);
    last = now;
    const signal = audioBands();
    const gentle = reduce.matches;
    if (
      !dirty &&
      gentle &&
      !signal[3] &&
      !gesture &&
      !heldKey &&
      bands.lengthSq() < 1e-6 &&
      pull.lengthSq() + velocity.lengthSq() < 1e-6 &&
      values.hit.value < 0.001
    ) {
      frame = requestAnimationFrame(draw);
      return;
    }
    dirty = false;
    const next = gentle ? signal.map((n) => n * 0.16) : signal;
    bands.lerp({x: next[0], y: next[1], z: next[2]}, 1 - Math.exp(-18 * dt));
    const active = signal[3];
    if (!gentle) {
      values.time.value += dt * (active ? 1.25 : 0.22);
      if (active) values.spin.value += dt * (0.23 + 0.55 * bands.x);
    }
    values.age.value += dt;
    values.hit.value *= Math.exp(-1.65 * dt);
    velocity.x += ((target.x - pull.x) * 155 - velocity.x * (gesture || gentle ? 23 : 7.5)) * dt;
    velocity.y += ((target.y - pull.y) * 155 - velocity.y * (gesture || gentle ? 23 : 7.5)) * dt;
    pull.addScaledVector(velocity, dt);
    perform(study, gesture || heldKey ? target.length() : 0);
    transition *= Math.exp(-7 * dt);
    const t = values.time.value;
    const unit = (2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360)) / canvas.clientHeight;
    const scale = radius * unit * zoom * (1 - 0.24 * transition) * (study === 1 ? 0.91 : study === 2 ? 0.78 : 1);
    const offset =
      study !== 0 && canvas.clientWidth > 680 && canvas.clientWidth < 1200 && innerHeight > 610 ? radius * 0.1 : 0;
    cluster.position.set((cx + offset - canvas.clientWidth / 2) * unit, (canvas.clientHeight / 2 - cy) * unit, 0);
    cluster.scale.setScalar(scale);
    cluster.rotation.set(
      (study === 1 ? -1.07 : -0.83) + 0.08 * Math.sin(t * 0.41) + pull.y * 0.36,
      0.12 * Math.sin(t * 0.32) + pull.x * 0.42 + transition * 1.4,
      0.41 + 0.06 * Math.sin(t * 0.35),
      'ZXY',
    );
    shadow.style.transform = 'translate(-50%,-50%) scale(' + zoom * (0.98 + 0.04 * bands.x) + ')';
    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
  function dispose() {
    cancelAnimationFrame(frame);
    observer.disconnect();
    shadow.remove();
    labels.forEach((texture) => texture.dispose());
    cluster.children.forEach((mesh) => mesh.material.dispose());
    geometry.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }
  return {change, key, dispose};
}
