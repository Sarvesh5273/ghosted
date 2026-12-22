import { useEffect, useRef } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

// A hostel room at night, built entirely in code (no model files).
// Renders behind the UI; if WebGL is unavailable it renders nothing and the CSS room shows instead.

function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

function rng(seed: number) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

const woodTex = () => canvasTex(512, 512, (c) => {
  const r = rng(7);
  c.fillStyle = "#6b4a33"; c.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    c.fillStyle = `hsl(25, 35%, ${22 + r() * 10}%)`; c.fillRect(0, y, 512, 62);
    for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(30,18,10,${0.1 + r() * 0.15})`; c.beginPath(); const yy = y + r() * 62; c.moveTo(0, yy); c.bezierCurveTo(170, yy + r() * 6 - 3, 340, yy + r() * 6 - 3, 512, yy); c.stroke(); }
    c.fillStyle = "#1e130c"; c.fillRect(0, y + 62, 512, 2);
  }
}, [3, 3]);

const wallTex = () => canvasTex(256, 256, (c) => {
  const r = rng(3);
  c.fillStyle = "#3b3346"; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(${r() > .5 ? 255 : 0},${r() > .5 ? 255 : 0},255,${r() * 0.035})`; c.fillRect(r() * 256, r() * 256, 2, 2); }
}, [4, 2]);

const skyTex = () => canvasTex(1024, 512, (c) => {
  const r = rng(11);
  const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#070b1f"); g.addColorStop(1, "#283a78");
  c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,255,255,${r() * 0.8})`; c.fillRect(r() * 1024, r() * 260, 2, 2); }
  c.fillStyle = "#fff4d6"; c.shadowColor = "#fff4d6"; c.shadowBlur = 40; c.beginPath(); c.arc(760, 110, 38, 0, 7); c.fill(); c.shadowBlur = 0;
  let x = 0;
  while (x < 1024) {
    const w = 40 + r() * 90, h = 120 + r() * 260;
    c.fillStyle = `hsl(232, 35%, ${7 + r() * 6}%)`; c.fillRect(x, 512 - h, w, h);
    for (let wy = 512 - h + 10; wy < 500; wy += 16) for (let wx = x + 6; wx < x + w - 8; wx += 12) {
      if (r() < 0.32) { c.fillStyle = r() < 0.8 ? "#ffcf6e" : "#8fd3ff"; c.globalAlpha = 0.6 + r() * 0.4; c.fillRect(wx, wy, 6, 8); c.globalAlpha = 1; }
    }
    x += w + 2;
  }
});

const calendarTex = (day: number) => canvasTex(256, 300, (c) => {
  c.fillStyle = "#f6f1e7"; c.fillRect(0, 0, 256, 300);
  c.fillStyle = "#e5484d"; c.fillRect(0, 0, 256, 56);
  c.fillStyle = "#fff"; c.font = "bold 26px sans-serif"; c.textAlign = "center"; c.fillText("PLACEMENTS", 128, 38);
  c.font = "bold 30px sans-serif";
  for (let i = 0; i < 7; i++) {
    const x = 40 + (i % 4) * 58, y = 110 + Math.floor(i / 4) * 80;
    if (i + 1 === day) { c.fillStyle = "#f5a524"; c.fillRect(x - 24, y - 32, 48, 46); }
    c.fillStyle = "#1d1b22"; c.fillText(String(i + 1), x, y);
    if (i + 1 < day) { c.strokeStyle = "#e5484d"; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 18, y - 26); c.lineTo(x + 18, y + 8); c.moveTo(x + 18, y - 26); c.lineTo(x - 18, y + 8); c.stroke(); }
  }
  c.fillStyle = "#5d5866"; c.font = "18px sans-serif"; c.fillText("1 offer. that's it.", 128, 285);
});

const noteTex = (text: string, color: string) => canvasTex(200, 200, (c) => {
  c.fillStyle = color; c.fillRect(0, 0, 200, 200);
  c.fillStyle = "#2b2410"; c.font = "bold 30px 'Comic Sans MS', 'Marker Felt', cursive"; c.textAlign = "center";
  text.split("\n").forEach((l, i) => c.fillText(l, 100, 80 + i * 42));
});

const posterTex = () => canvasTex(300, 420, (c) => {
  const g = c.createLinearGradient(0, 0, 300, 420); g.addColorStop(0, "#1b1530"); g.addColorStop(1, "#5b3f8c");
  c.fillStyle = g; c.fillRect(0, 0, 300, 420);
  c.fillStyle = "#f6f1e7"; c.font = "bold 54px sans-serif"; c.textAlign = "center";
  c.fillText("HUSTLE", 150, 120); c.font = "bold 24px sans-serif"; c.fillStyle = "#f5a524"; c.fillText("SLEEP IS A", 150, 300); c.fillText("SIDE QUEST", 150, 332);
});

export function Room3D({ day = 1, danger = false, className = "" }: { day?: number; danger?: boolean; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ setDay: (d: number) => void; setDanger: (d: boolean) => void } | null>(null);

  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x14101c, 4, 9);
    scene.background = new THREE.Color(0x0e0b14);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 30);
    const camBase = new THREE.Vector3(0, 1.42, 1.75);
    const look = new THREE.Vector3(0, 1.25, -2);

    const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
    const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, cast = true) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m;
    };

    // Room shell
    const wallMat = std({ map: wallTex() });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), std({ map: woodTex(), roughness: 0.7 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(8, 3.2), wallMat); back.position.set(0, 1.6, -2.3); back.receiveShadow = true; scene.add(back);
    const left = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.2), wallMat); left.position.set(-2.6, 1.6, 0.4); left.rotation.y = Math.PI / 2; left.receiveShadow = true; scene.add(left);
    const right = left.clone(); right.position.x = 2.6; right.rotation.y = -Math.PI / 2; scene.add(right);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), std({ color: 0x1a1622 })); ceil.position.set(0, 3.2, 0.4); ceil.rotation.x = Math.PI / 2; scene.add(ceil);

    // Window with the city at night
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.05), new THREE.MeshBasicMaterial({ map: skyTex() }));
    sky.position.set(-1.05, 1.9, -2.28); scene.add(sky);
    const frameMat = std({ color: 0x2a2433, roughness: 0.6 });
    box(1.62, 0.07, 0.08, frameMat, -1.05, 2.45, -2.25); box(1.62, 0.07, 0.08, frameMat, -1.05, 1.36, -2.25);
    box(0.07, 1.16, 0.08, frameMat, -1.85, 1.9, -2.25); box(0.07, 1.16, 0.08, frameMat, -0.25, 1.9, -2.25); box(0.05, 1.1, 0.06, frameMat, -1.05, 1.9, -2.24);
    box(1.75, 0.06, 0.2, frameMat, -1.05, 1.32, -2.18);
    const moon = new THREE.DirectionalLight(0x7d94ff, 0.55); moon.position.set(-1.2, 2.6, -4); moon.target.position.set(0, 0.6, 0.5); scene.add(moon, moon.target);

    // Desk
    const wood = std({ map: woodTex(), roughness: 0.55 });
    box(2.6, 0.06, 1.05, wood, 0, 0.78, -1.55);
    const legMat = std({ color: 0x1c1820, metalness: 0.6, roughness: 0.4 });
    for (const [x, z] of [[-1.22, -1.98], [1.22, -1.98], [-1.22, -1.1], [1.22, -1.1]]) box(0.05, 0.78, 0.05, legMat, x, 0.39, z);

    // Desk lamp (warm key light with shadows)
    const lampMat = std({ color: 0xf5a524, roughness: 0.4, metalness: 0.3 });
    box(0.22, 0.03, 0.22, legMat, -0.95, 0.825, -1.75);
    const arm = box(0.03, 0.55, 0.03, legMat, -0.95, 1.1, -1.75); arm.rotation.z = -0.25;
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.2, 24, 1, true), lampMat);
    shade.position.set(-0.83, 1.38, -1.7); shade.rotation.z = 0.5; shade.castShadow = true; scene.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffe2a8 }));
    bulb.position.set(-0.8, 1.3, -1.7); scene.add(bulb);
    const lamp = new THREE.PointLight(0xffb867, 6, 6, 1.6); lamp.position.copy(bulb.position); lamp.castShadow = true;
    lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.003; scene.add(lamp);

    // Chai, books, plant, phone on the desk
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.13, 24), std({ color: 0xf1ece2, roughness: 0.3 }));
    cup.position.set(0.95, 0.875, -1.3); cup.castShadow = true; scene.add(cup);
    const chai = new THREE.Mesh(new THREE.CircleGeometry(0.055, 24), std({ color: 0x8a5a2b, roughness: 0.2 })); chai.rotation.x = -Math.PI / 2; chai.position.set(0.95, 0.93, -1.3); scene.add(chai);
    const bookColors = [0xe5484d, 0x4c8dff, 0x30c27a, 0xf5a524, 0x9b7bff];
    ["DSA", "OS", "CN", "DBMS"].forEach((_, i) => { const b = box(0.42 - i * 0.03, 0.06, 0.3, std({ color: bookColors[i] }), 0.75, 0.84 + i * 0.062, -1.85); b.rotation.y = (i % 2 ? 0.12 : -0.08); });
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.14, 16), std({ color: 0xb45c3c })); pot.position.set(-1.15, 0.88, -1.95); scene.add(pot);
    for (let i = 0; i < 7; i++) { const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), std({ color: 0x2f8f55 })); leaf.position.set(-1.15 + Math.sin(i) * 0.07, 1.0 + (i % 3) * 0.05, -1.95 + Math.cos(i * 2) * 0.06); leaf.scale.set(1, 0.6, 1); scene.add(leaf); }

    // Wall: calendar, sticky notes, poster, shelf
    const calMat = new THREE.MeshStandardMaterial({ map: calendarTex(day), roughness: 0.9 });
    const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.58), calMat); cal.position.set(0.55, 1.75, -2.28); cal.rotation.z = -0.04; scene.add(cal);
    const note = (t: string, col: string, x: number, y: number, rot: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshStandardMaterial({ map: noteTex(t, col) })); m.position.set(x, y, -2.27); m.rotation.z = rot; scene.add(m); };
    note("LeetCode\nstreak: 0", "#ffe066", 0.08, 1.55, 0.08);
    note("apply to\n20/day!!", "#9ee6a8", 0.1, 1.95, -0.1);
    note("NO FEES\nEVER", "#ff9ea1", 1.05, 1.42, 0.05);
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.77), new THREE.MeshStandardMaterial({ map: posterTex() })); poster.position.set(1.5, 1.9, -2.28); scene.add(poster);
    box(1.0, 0.04, 0.22, wood, 0.55, 2.35, -2.18);
    for (let i = 0; i < 9; i++) box(0.07, 0.2 + (i % 3) * 0.04, 0.16, std({ color: bookColors[i % 5] }), 0.15 + i * 0.09, 2.47 + (i % 3) * 0.02, -2.18);

    // Bed corner on the right
    box(1.3, 0.35, 2.0, std({ color: 0x2b2238 }), 2.0, 0.18, -0.6);
    box(1.32, 0.12, 2.0, std({ color: 0x5b3f8c, roughness: 1 }), 2.0, 0.41, -0.6);
    box(0.5, 0.12, 0.35, std({ color: 0xe9e2d6, roughness: 1 }), 2.05, 0.53, -1.35);

    // Fairy lights along the back wall (bloom makes them glow)
    const fairy: THREE.Mesh[] = [];
    const fairyColors = [0xffcf6e, 0xff8fa3, 0x8fd3ff, 0xb9f6ca];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26, x = -2.4 + t * 4.8, y = 2.95 - Math.sin(t * Math.PI * 3) ** 2 * 0.18;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), new THREE.MeshBasicMaterial({ color: fairyColors[i % 4] }));
      b.position.set(x, y, -2.25); scene.add(b); fairy.push(b);
    }
    const fill = new THREE.HemisphereLight(0x6a5a9a, 0x1a1008, 0.35); scene.add(fill);
    const screenGlow = new THREE.PointLight(0x7fa8ff, 1.2, 3.5, 2); screenGlow.position.set(0, 1.05, -0.9); scene.add(screenGlow);

    // Post-processing
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.7, 0.6, 0.82);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());

    const resize = () => {
      const w = el.clientWidth || 1, h = el.clientHeight || 1;
      renderer.setSize(w, h, false); composer.setSize(w, h); bloom.setSize(w, h);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize); ro.observe(el); resize();

    const mouse = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; };
    addEventListener("pointermove", onMove);

    let dangerOn = danger;
    api.current = {
      setDay: (d) => { calMat.map?.dispose(); calMat.map = calendarTex(d); calMat.needsUpdate = true; },
      setDanger: (d) => { dangerOn = d; },
    };

    let raf = 0, running = true;
    const clock = new THREE.Clock();
    const intro = { t: 0 };
    const tick = () => {
      if (!running) return;
      raf = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      intro.t = Math.min(1, intro.t + 0.008);
      const ease = 1 - Math.pow(1 - intro.t, 3);
      camera.position.set(camBase.x + mouse.x * 0.22 + Math.sin(t * 0.3) * 0.03, camBase.y - mouse.y * 0.12 + Math.sin(t * 0.5) * 0.015, camBase.z + (1 - ease) * 1.1);
      camera.lookAt(look);
      const flicker = 1 + Math.sin(t * 13) * 0.015 + (Math.sin(t * 2.3) > 0.97 ? -0.25 : 0);
      lamp.intensity = 6 * flicker;
      lamp.color.setHex(dangerOn ? 0xff5a5a : 0xffb867);
      if (dangerOn) lamp.intensity *= 0.75 + Math.sin(t * 4) * 0.25;
      fairy.forEach((b, i) => { const s = 0.75 + Math.sin(t * 2 + i * 0.9) * 0.35; b.scale.setScalar(s); });
      composer.render();
    };
    const onVis = () => { if (document.hidden) { running = false; cancelAnimationFrame(raf); } else if (!running) { running = true; tick(); } };
    document.addEventListener("visibilitychange", onVis);
    tick();
    el.dataset.ready = "1";
    document.body.dataset.room3d = "1";

    return () => {
      running = false; cancelAnimationFrame(raf); ro.disconnect();
      removeEventListener("pointermove", onMove); document.removeEventListener("visibilitychange", onVis);
      scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); const mat = m.material as THREE.MeshStandardMaterial | undefined; mat?.map?.dispose(); mat?.dispose?.(); });
      composer.dispose(); renderer.dispose(); renderer.domElement.remove(); api.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { api.current?.setDay(day); }, [day]);
  useEffect(() => { api.current?.setDanger(danger); }, [danger]);

  return <div ref={host} className={`room3d ${className}`} aria-hidden />;
}
