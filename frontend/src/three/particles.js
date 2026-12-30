// Own particle field: double helix -> four pipeline stages -> heartbeat trace.
// Shapes are stored in screen units (-1..1) so they line up with the page at any size.
import * as THREE from 'three';

const vertexShader = `
  attribute vec3 aStages;
  attribute vec3 aPulse;
  attribute float aSeed;
  uniform float uTime, uMorph, uDpr, uAspect, uHelixY, uSpin;
  uniform vec2 uMouse;
  varying float vSeed;
  void main() {
    vSeed = aSeed;
    float a = position.y * 6.0 + uTime * 0.35 + uSpin + position.x;
    float r = min(0.2, 0.25 / uAspect);
    vec3 helix = vec3(cos(a) * r + position.z / uAspect, position.y + uHelixY, sin(a) * 0.3);
    vec3 p = mix(helix, aStages, smoothstep(0.0, 1.0, uMorph));
    p = mix(p, aPulse, smoothstep(1.0, 2.0, uMorph));
    p.xy += 0.008 * vec2(sin(uTime * 0.9 + aSeed * 40.0), cos(uTime * 0.7 + aSeed * 60.0));
    vec2 d = (p.xy - uMouse) * vec2(uAspect, 1.0);
    p.xy += normalize(d + 0.0001) * vec2(1.0 / uAspect, 1.0) * 0.14 * smoothstep(0.3, 0.0, length(d));
    gl_Position = vec4(p.xy, 0.0, 1.0);
    gl_PointSize = (2.0 + 4.0 * pow(aSeed, 6.0)) * uDpr * (1.0 + 0.5 * p.z);
  }
`;

const fragmentShader = `
  uniform float uAlpha;
  uniform sampler2D uMap;
  varying float vSeed;
  void main() {
    vec3 color = fract(vSeed * 13.0) > 0.85 ? vec3(0.67, 0.53, 1.0) : vec3(1.0);
    gl_FragColor = vec4(color, texture2D(uMap, gl_PointCoord).a * (0.25 + 0.6 * vSeed) * uAlpha);
  }
`;

const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
const beat = (x) => {
  const t = ((x + 1) * 1.5) % 1;
  const peak = (at, w, h) => h * Math.exp(-(((t - at) / w) ** 2));
  return peak(0.3, 0.05, 0.08) + peak(0.47, 0.015, -0.1) + peak(0.5, 0.015, 0.45) + peak(0.53, 0.015, -0.16) + peak(0.72, 0.07, 0.12);
};

// Soft sprite: a solid core with a faint halo, drawn once on a 2D canvas.
function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const fade = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, 'rgba(255,255,255,1)');
  fade.addColorStop(0.3, 'rgba(255,255,255,0.9)');
  fade.addColorStop(0.5, 'rgba(255,255,255,0.2)');
  fade.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function startParticles(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: false });
  } catch {
    return () => {}; // no WebGL: the page works without the field
  }
  const small = window.innerWidth < 760 || (navigator.hardwareConcurrency || 4) <= 4;
  const count = small ? 9000 : 24000;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const helix = new Float32Array(count * 3);
  const stages = new Float32Array(count * 3);
  const pulse = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    seed[i] = Math.random();
    const y = Math.random() * 2.1 - 1.05;
    const rung = i % 6 === 0;
    const strand = rung ? (Math.random() < 0.5 ? 0 : Math.PI) : (i % 2) * Math.PI;
    // x = strand phase, y = height, z = scatter
    helix.set([strand, rung ? Math.round(y * 14) / 14 : y, rung ? (Math.random() - 0.5) * 0.18 : gauss() * 0.02], i * 3);
    if (i % 8 === 0) {
      stages.set([Math.random() * 1.5 - 0.75, 0.12 + gauss() * 0.01, 0], i * 3);
    } else {
      const k = i % 4;
      const ang = Math.random() * Math.PI * 2;
      const rad = 0.09 + gauss() * 0.04;
      stages.set([-0.75 + k * 0.5 + Math.cos(ang) * rad, 0.12 + Math.sin(ang) * rad * 1.8, gauss()], i * 3);
    }
    const x = Math.random() * 2 - 1;
    pulse.set([x, beat(x) - 0.82 + gauss() * 0.02, gauss() * 0.5], i * 3);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(helix, 3));
  geometry.setAttribute('aStages', new THREE.BufferAttribute(stages, 3));
  geometry.setAttribute('aPulse', new THREE.BufferAttribute(pulse, 3));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const uniforms = {
    uTime: { value: 0 }, uMorph: { value: 0 }, uAlpha: { value: 1 }, uDpr: { value: dpr },
    uAspect: { value: 1 }, uHelixY: { value: 0 }, uSpin: { value: 0 }, uMap: { value: glowTexture() }, uMouse: { value: new THREE.Vector2(9, 9) },
  };
  const material = new THREE.ShaderMaterial({
    vertexShader, fragmentShader, uniforms,
    transparent: true, depthTest: false, blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(points);
  const camera = new THREE.Camera();

  // Scroll decides the target shape and brightness: bright on the hero and pipeline, faint behind text.
  const target = { morph: 0, alpha: 1 };
  const readScroll = () => {
    const vh = window.innerHeight;
    const top = (id) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity;
    const pipeline = top('pipeline');
    const projects = top('projects');
    const toStages = Math.min(Math.max(1 - pipeline / vh, 0), 1);
    const toPulse = Math.min(Math.max(1 - top('experience') / vh, 0), 1);
    target.morph = toStages + toPulse;
    const inContent = Math.min(Math.max((vh * 0.8 - projects) / (vh * 0.5), 0), 1);
    target.alpha = 1 - 0.8 * inContent;
    // on narrow screens the helix sits behind text, so keep it faint
    if (window.innerWidth < 1024) target.alpha *= 0.45;
  };

  const draw = () => renderer.render(scene, camera);
  const resize = () => {
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    uniforms.uAspect.value = window.innerWidth / window.innerHeight;
    readScroll();
  };
  const onMove = (e) => uniforms.uMouse.value.set((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);

  let frame = 0;
  let last = performance.now();
  const loop = (now) => {
    frame = requestAnimationFrame(loop);
    const k = 1 - Math.exp(-Math.min(now - last, 100) / 180);
    last = now;
    uniforms.uTime.value = now / 1000;
    uniforms.uMorph.value += (target.morph - uniforms.uMorph.value) * k;
    uniforms.uAlpha.value += (target.alpha - uniforms.uAlpha.value) * k;
    // the helix turns as the page scrolls
    uniforms.uSpin.value += (window.scrollY * 0.004 - uniforms.uSpin.value) * k;
    draw();
  };
  // Reduced motion: no loop, one still frame that follows scroll without easing.
  const paint = () => {
    readScroll();
    uniforms.uMorph.value = Math.round(target.morph);
    uniforms.uAlpha.value = target.alpha * 0.7;
    draw();
  };
  const onScroll = still ? paint : readScroll;
  const onResize = () => { resize(); if (still) paint(); };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  onResize();
  if (!still) {
    window.addEventListener('pointermove', onMove, { passive: true });
    frame = requestAnimationFrame(loop);
  }

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onMove);
    geometry.dispose();
    uniforms.uMap.value.dispose();
    material.dispose();
    renderer.dispose();
  };
}
