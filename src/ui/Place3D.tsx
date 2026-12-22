import { useEffect, useRef } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

// The places a student passes through before final year. All procedural, no model files.
export type Place = "coaching" | "campus" | "canteen" | "hackathon" | "tokyo" | "office";

function tex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const rnd = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

interface Built { cam: THREE.Vector3; look: THREE.Vector3; update: (t: number) => void }

function kit(scene: THREE.Scene) {
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.85, ...o });
  const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m;
  };
  const plane = (w: number, h: number, mat: THREE.Material, x: number, y: number, z: number, ry = 0, rx = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; scene.add(m); return m;
  };
  const glow = (color: number) => new THREE.MeshBasicMaterial({ color });
  const person = (x: number, z: number, color: number, ry = 0, h = 1) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.16 * h, 0.42 * h, 4, 10), std({ color }));
    body.position.y = 0.45 * h; body.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.12 * h, 16, 16), std({ color: 0xc98a62 }));
    head.position.y = 0.92 * h; head.castShadow = true;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.125 * h, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: 0x1d1a22 }));
    hair.position.y = 0.94 * h;
    g.add(body, head, hair); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g;
  };
  return { std, box, plane, glow, person };
}

function coaching(scene: THREE.Scene): Built {
  const { std, box, plane, glow, person } = kit(scene);
  scene.background = new THREE.Color(0x10141a); scene.fog = new THREE.Fog(0x2a3038, 7, 16);
  plane(12, 12, std({ color: 0x6e7076, roughness: 0.6 }), 0, 0, 0, 0, -Math.PI / 2);
  const wall = std({ color: 0xc9d3c4 });
  plane(12, 4, wall, 0, 2, -4.5); plane(12, 4, wall, -4, 2, 0, Math.PI / 2); plane(12, 4, wall, 4, 2, 0, -Math.PI / 2);
  plane(12, 12, std({ color: 0xe9ece6 }), 0, 4, 0, 0, Math.PI / 2);
  const board = tex(1024, 420, (c) => {
    c.fillStyle = "#1f3a2c"; c.fillRect(0, 0, 1024, 420);
    c.fillStyle = "#f2f2ea"; c.font = "bold 46px 'Comic Sans MS', cursive"; c.fillText("JEE MAINS · 62 DAYS LEFT", 40, 70);
    c.font = "34px 'Comic Sans MS', cursive";
    ["∫ x·eˣ dx = eˣ(x − 1) + C", "F = −dU/dx", "nCr = n! / r!(n − r)!", "pH = −log[H⁺]"].forEach((l, i) => c.fillText(l, 60, 150 + i * 62));
    c.fillStyle = "#ffd36b"; c.font = "bold 36px 'Comic Sans MS', cursive"; c.fillText("Selection = Discipline", 600, 380);
  });
  box(4.4, 1.9, 0.08, std({ color: 0x3a2a1a }), 0, 2, -4.45);
  plane(4.2, 1.72, new THREE.MeshStandardMaterial({ map: board, roughness: 0.9 }), 0, 2, -4.4);
  const poster = tex(300, 420, (c) => {
    c.fillStyle = "#e5484d"; c.fillRect(0, 0, 300, 420); c.fillStyle = "#fff"; c.font = "bold 40px sans-serif"; c.textAlign = "center";
    c.fillText("AIR 1", 150, 90); c.font = "bold 26px sans-serif"; c.fillText("Our Topper", 150, 140);
    c.fillStyle = "#ffe066"; c.fillRect(70, 170, 160, 160); c.fillStyle = "#fff"; c.font = "bold 28px sans-serif"; c.fillText("YOU NEXT?", 150, 380);
  });
  plane(0.9, 1.26, new THREE.MeshStandardMaterial({ map: poster }), 3.0, 2.2, -4.44);
  plane(0.9, 1.26, new THREE.MeshStandardMaterial({ map: poster }), -3.0, 2.2, -4.44);
  // Benches with students
  const bench = std({ color: 0x8a6a4a, roughness: 0.6 });
  const colors = [0xf6f1e7, 0x4c8dff, 0xf6f1e7, 0x30c27a, 0xf6f1e7, 0x9b7bff];
  for (let r = 0; r < 4; r++) for (let cI = -1; cI <= 1; cI++) {
    const z = -2.6 + r * 1.15, x = cI * 1.6;
    box(1.2, 0.05, 0.45, bench, x, 0.72, z); box(1.2, 0.05, 0.3, bench, x, 0.42, z + 0.45);
    box(0.05, 0.72, 0.4, bench, x - 0.55, 0.36, z); box(0.05, 0.72, 0.4, bench, x + 0.55, 0.36, z);
    if (r < 3) { person(x - 0.28, z + 0.45, colors[(r + cI + 3) % 6], Math.PI); person(x + 0.28, z + 0.45, colors[(r + cI + 4) % 6], Math.PI); }
  }
  // Tube lights + fans
  const tubes: THREE.Mesh[] = [];
  for (const x of [-2, 0, 2]) for (const z of [-3, -0.5]) { const t = box(1.1, 0.05, 0.08, glow(0xeaffff), x, 3.95, z); tubes.push(t); }
  const light = new THREE.PointLight(0xfff1db, 8, 12, 1.4); light.position.set(0, 3.6, -1.5); light.castShadow = true; scene.add(light);
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x3a3328, 0.45));
  const fans: THREE.Group[] = [];
  for (const x of [-1.6, 1.6]) {
    const f = new THREE.Group(); f.position.set(x, 3.75, -1.2);
    for (let i = 0; i < 3; i++) { const blade = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.02, 0.14), std({ color: 0x7a6f66 })); blade.position.x = 0.5; const arm = new THREE.Group(); arm.rotation.y = (i * Math.PI * 2) / 3; arm.add(blade); f.add(arm); }
    scene.add(f); fans.push(f);
  }
  return { cam: new THREE.Vector3(0, 1.7, 2.6), look: new THREE.Vector3(0, 1.6, -4), update: (t) => { fans.forEach((f) => (f.rotation.y = t * 5)); tubes[1].visible = Math.sin(t * 11) > -0.95; } };
}

function campus(scene: THREE.Scene): Built {
  const { std, box, plane, person } = kit(scene);
  scene.background = tex(1024, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#2b2a6b"); g.addColorStop(0.45, "#e9785a"); g.addColorStop(0.75, "#ffc76b"); g.addColorStop(1, "#ffe7b0");
    c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
  });
  scene.fog = new THREE.Fog(0xe9a06b, 12, 40);
  plane(80, 80, std({ color: 0x4b6b3a }), 0, 0, 0, 0, -Math.PI / 2);
  plane(4, 60, std({ color: 0x3a3a40, roughness: 0.9 }), 0, 0.01, -10, 0, -Math.PI / 2);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 24), new THREE.MeshBasicMaterial({ color: 0xffd28a })); sun.position.set(-6, 4, -34); scene.add(sun);
  const sunL = new THREE.DirectionalLight(0xffb36b, 2.4); sunL.position.set(-8, 6, -20); sunL.castShadow = true; sunL.shadow.mapSize.set(1024, 1024);
  Object.assign(sunL.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15 }); scene.add(sunL);
  scene.add(new THREE.HemisphereLight(0xffd7b0, 0x2a3a20, 0.7));
  // Gate
  const stone = std({ color: 0xd8c8a8 });
  box(1, 5, 1, stone, -3.2, 2.5, -8); box(1, 5, 1, stone, 3.2, 2.5, -8); box(8, 1.1, 1.1, stone, 0, 5.4, -8);
  const sign = tex(1024, 140, (c) => { c.fillStyle = "#1d2a5a"; c.fillRect(0, 0, 1024, 140); c.fillStyle = "#ffd36b"; c.font = "bold 46px serif"; c.textAlign = "center"; c.fillText("SHRI VISHWAKARMA INSTITUTE OF TECHNOLOGY", 512, 70, 954); c.font = "28px serif"; c.fillStyle = "#fff"; c.fillText("Est. 2008 · NAAC B+ · Approved by AICTE", 512, 118); });
  plane(7.6, 1.0, new THREE.MeshBasicMaterial({ map: sign }), 0, 5.4, -7.43);
  // College building behind
  box(16, 6, 3, std({ color: 0xbfa28a }), 0, 3, -20);
  for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) box(1.2, 1.2, 0.1, std({ color: 0x2a3550, emissive: 0xffb84d, emissiveIntensity: (i + j) % 3 === 0 ? 0.6 : 0 }), -6 + i * 2, 2 + j * 2.2, -18.45);
  // Trees
  const r = rnd(5);
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? 1 : -1, z = -2 - i * 2.4, x = side * (4.5 + r() * 4);
    box(0.25, 1.8, 0.25, std({ color: 0x5a3e2a }), x, 0.9, z);
    const top = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 + r() * 0.5, 0), std({ color: [0x3f7a3a, 0x4f8a3a, 0x2f6a35][i % 3], flatShading: true }));
    top.position.set(x, 2.4, z); top.castShadow = true; scene.add(top);
  }
  // New students walking in
  const walkers = [person(-0.6, -2, 0x4c8dff), person(0.7, -4, 0xe5484d), person(0.1, -6, 0xf5a524), person(-1.1, -9, 0x30c27a)];
  walkers.forEach((w) => (w.rotation.y = Math.PI));
  return { cam: new THREE.Vector3(0, 1.8, 4), look: new THREE.Vector3(0, 3, -10), update: (t) => walkers.forEach((w, i) => { w.position.z = -2 - i * 2.5 - ((t * 0.6) % 6); w.position.y = Math.abs(Math.sin(t * 6 + i)) * 0.04; }) };
}

function canteen(scene: THREE.Scene): Built {
  const { std, box, plane, glow, person } = kit(scene);
  scene.background = new THREE.Color(0x120d0a); scene.fog = new THREE.Fog(0x120d0a, 5, 14);
  plane(14, 14, std({ color: 0x5a4a3a, roughness: 0.7 }), 0, 0, 0, 0, -Math.PI / 2);
  const wall = std({ color: 0x8a5a3a });
  plane(14, 4, wall, 0, 2, -4.5); plane(14, 4, wall, -4.5, 2, 0, Math.PI / 2); plane(14, 4, wall, 4.5, 2, 0, -Math.PI / 2);
  // Counter + menu board
  box(5, 1.1, 0.8, std({ color: 0x3a6b5a }), 0, 0.55, -3.8);
  const menu = tex(800, 420, (c) => {
    c.fillStyle = "#1a1a1a"; c.fillRect(0, 0, 800, 420); c.fillStyle = "#ffd36b"; c.font = "bold 54px sans-serif"; c.textAlign = "center"; c.fillText("HOSTEL CANTEEN", 400, 70);
    c.font = "38px sans-serif"; c.fillStyle = "#fff"; c.textAlign = "left";
    [["Chai", "₹10"], ["Maggi", "₹30"], ["Samosa", "₹15"], ["Cold coffee", "₹40"], ["Udhaar", "NOT ALLOWED"]].forEach(([a, b], i) => { c.fillText(a, 80, 140 + i * 56); c.textAlign = "right"; c.fillText(b, 720, 140 + i * 56); c.textAlign = "left"; });
  });
  plane(2.6, 1.37, new THREE.MeshStandardMaterial({ map: menu, emissive: 0xffffff, emissiveMap: menu, emissiveIntensity: 0.35 }), 0, 2.4, -4.45);
  const notice = tex(500, 600, (c) => {
    c.fillStyle = "#c79a6a"; c.fillRect(0, 0, 500, 600);
    const notes: [string, string][] = [["#fff", "CODING CLUB\nDSA from day 1"], ["#ffe066", "HACKATHON\nthis weekend!"], ["#9ee6a8", "GDG: Intro to\nGen AI · Fri 5PM"], ["#ff9ea1", "Lost: calculator\nRoom 214"]];
    notes.forEach(([col, txt], i) => { const x = 30 + (i % 2) * 235, y = 30 + Math.floor(i / 2) * 280; c.fillStyle = col; c.fillRect(x, y, 210, 250); c.fillStyle = "#222"; c.font = "bold 30px sans-serif"; txt.split("\n").forEach((l, k) => c.fillText(l, x + 14, y + 60 + k * 44)); });
  });
  plane(1.4, 1.7, new THREE.MeshStandardMaterial({ map: notice }), -4.45, 1.8, -1.5, Math.PI / 2);
  // Tables, chai glasses, students
  const tableMat = std({ color: 0xd9d2c4, roughness: 0.4 });
  const shirt = [0x4c8dff, 0xe5484d, 0x30c27a, 0xf5a524, 0x9b7bff, 0xf6f1e7];
  [[-2, -1.6], [2, -1.6], [-2, 0.6], [2, 0.6]].forEach(([x, z], i) => {
    box(1.8, 0.05, 0.9, tableMat, x, 0.75, z); box(0.08, 0.75, 0.08, std({ color: 0x333 }), x, 0.37, z);
    for (let k = 0; k < 3; k++) { const g = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.09, 12), std({ color: 0xc8843a, transparent: true, opacity: 0.85 })); g.position.set(x - 0.5 + k * 0.5, 0.82, z); scene.add(g); }
    person(x - 0.5, z - 0.75, shirt[i % 6], 0); person(x + 0.5, z + 0.75, shirt[(i + 2) % 6], Math.PI);
  });
  // Hanging bulbs
  const bulbs: THREE.Mesh[] = [];
  for (const x of [-2.5, -0.8, 0.8, 2.5]) {
    box(0.01, 0.9, 0.01, std({ color: 0x111 }), x, 3.55, -1); const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), glow(0xffcf7a)); b.position.set(x, 3.05, -1); scene.add(b); bulbs.push(b);
    const l = new THREE.PointLight(0xffb867, 5, 6, 1.5); l.position.set(x, 2.95, -1); scene.add(l);
  }
  scene.add(new THREE.HemisphereLight(0x8a6a5a, 0x1a1008, 0.4));
  return { cam: new THREE.Vector3(0, 1.75, 3.4), look: new THREE.Vector3(0, 1.4, -4), update: (t) => bulbs.forEach((b, i) => b.position.x += Math.sin(t * 1.3 + i) * 0.0008) };
}

function hackathon(scene: THREE.Scene): Built {
  const { std, box, plane, glow, person } = kit(scene);
  scene.background = new THREE.Color(0x07060d); scene.fog = new THREE.Fog(0x07060d, 6, 16);
  plane(20, 20, std({ color: 0x15131c, roughness: 0.5, metalness: 0.2 }), 0, 0, 0, 0, -Math.PI / 2);
  const banner = tex(1200, 300, (c) => {
    const g = c.createLinearGradient(0, 0, 1200, 0); g.addColorStop(0, "#7c4dff"); g.addColorStop(1, "#e5484d"); c.fillStyle = g; c.fillRect(0, 0, 1200, 300);
    c.fillStyle = "#fff"; c.font = "bold 120px sans-serif"; c.textAlign = "center"; c.fillText("HACK·24", 600, 160); c.font = "bold 44px sans-serif"; c.fillText("BUILD WITH AI · 24 HOURS", 600, 240);
  });
  plane(8, 2, new THREE.MeshBasicMaterial({ map: banner }), 0, 3.6, -6);
  const clock = tex(400, 160, (c) => { c.fillStyle = "#000"; c.fillRect(0, 0, 400, 160); c.fillStyle = "#30c27a"; c.font = "bold 110px monospace"; c.textAlign = "center"; c.fillText("03:41", 200, 120); });
  plane(1.8, 0.72, new THREE.MeshBasicMaterial({ map: clock }), 4.5, 2.4, -5.9);
  const laptops: THREE.Mesh[] = [];
  const screenCols = [0x4c8dff, 0x30c27a, 0x9b7bff, 0xf5a524];
  for (let r = 0; r < 3; r++) for (const x of [-2.6, 0, 2.6]) {
    const z = -3.6 + r * 1.8;
    box(2.0, 0.05, 0.9, std({ color: 0x2a2734 }), x, 0.75, z);
    for (const dx of [-0.5, 0.5]) {
      box(0.45, 0.02, 0.3, std({ color: 0x9a96a3, metalness: 0.6 }), x + dx, 0.79, z + 0.05);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.28), glow(screenCols[(r + Math.round(x) + Math.round(dx * 2) + 8) % 4]));
      scr.position.set(x + dx, 0.95, z - 0.1); scr.rotation.x = -0.2; scene.add(scr); laptops.push(scr);
      if (r > 0) person(x + dx, z + 0.6, [0x1d1a22, 0x3b5bdb, 0x5b3f8c][r % 3], Math.PI);
    }
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 12), std({ color: 0x30c27a, metalness: 0.7, roughness: 0.3 })); can.position.set(x, 0.85, z + 0.3); scene.add(can);
  }
  // String lights
  const lights: THREE.Mesh[] = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40, x = -6 + t * 12; const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), glow([0xffcf6e, 0x8fd3ff, 0xff8fa3][i % 3])); b.position.set(x, 4.2 - Math.sin(t * Math.PI * 4) ** 2 * 0.3, -2); scene.add(b); lights.push(b); }
  const key = new THREE.PointLight(0x9b7bff, 8, 14, 1.4); key.position.set(0, 3.5, -2); scene.add(key);
  scene.add(new THREE.HemisphereLight(0x4a4a8a, 0x0a0a10, 0.5));
  return { cam: new THREE.Vector3(0, 2.0, 3.6), look: new THREE.Vector3(0, 1.4, -5), update: (t) => { laptops.forEach((s, i) => ((s.material as THREE.MeshBasicMaterial).color.offsetHSL(Math.sin(t * 2 + i) * 0.0008, 0, 0))); lights.forEach((b, i) => b.scale.setScalar(0.8 + Math.sin(t * 3 + i) * 0.3)); } };
}

function sign(text: string, bg: string, fg: string, w = 256, h = 512, vertical = true) {
  return tex(w, h, (c) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12);
    c.fillStyle = fg; c.textAlign = "center"; c.font = `bold ${vertical ? 86 : 70}px sans-serif`;
    if (vertical) [...text].forEach((ch, i) => c.fillText(ch, w / 2, 110 + i * 100)); else c.fillText(text, w / 2, h / 2 + 24);
  });
}

function tokyo(scene: THREE.Scene): Built {
  const { std, box, plane, glow, person } = kit(scene);
  scene.background = new THREE.Color(0x0a0a18); scene.fog = new THREE.Fog(0x140c24, 8, 34);
  plane(14, 80, std({ color: 0x1a1a22, roughness: 0.25, metalness: 0.5 }), 0, 0, -20, 0, -Math.PI / 2);
  plane(2.2, 80, std({ color: 0x2a2a33, roughness: 0.6 }), -4.4, 0.02, -20, 0, -Math.PI / 2);
  plane(2.2, 80, std({ color: 0x2a2a33, roughness: 0.6 }), 4.4, 0.02, -20, 0, -Math.PI / 2);
  const signs: [string, string, string][] = [["ラーメン", "#e5484d", "#fff"], ["カラオケ", "#7c4dff", "#fff"], ["コンビニ", "#30c27a", "#fff"], ["寿司", "#f5a524", "#1d1b22"], ["居酒屋", "#e5484d", "#ffe066"], ["ゲーム", "#4c8dff", "#fff"]];
  const r = rnd(9); const glowSigns: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i++) for (const side of [-1, 1]) {
    const z = -4 - i * 4.2, h = 6 + r() * 8, x = side * (7.5 + r() * 1.5);
    box(4, h, 3.8, std({ color: [0x22202e, 0x2a2436, 0x1d2230][i % 3] }), x, h / 2, z);
    for (let k = 0; k < 6; k++) box(0.5, 0.35, 0.05, std({ color: 0x111, emissive: r() < 0.5 ? 0xffd28a : 0x8fd3ff, emissiveIntensity: r() < 0.55 ? 0.9 : 0 }), x - side * 2.02, 1.8 + k * 1.1, z - 1 + (k % 3) * 0.9).rotation.y = Math.PI / 2;
    const [t, bg, fg] = signs[(i + (side > 0 ? 3 : 0)) % signs.length];
    const m = new THREE.MeshBasicMaterial({ map: sign(t, bg, fg) });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.8 * (t.length / 4 + 0.2)), m);
    sg.position.set(x - side * 2.1, 3.4, z + 1.2); sg.rotation.y = -side * Math.PI / 2; scene.add(sg); glowSigns.push(sg);
  }
  // Konbini storefront + vending machines
  const store = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.0), new THREE.MeshBasicMaterial({ map: sign("CONBINI 24h", "#f6f1e7", "#30a060", 512, 128, false) }));
  store.position.set(-5.45, 3.0, -6); store.rotation.y = Math.PI / 2; scene.add(store);
  box(0.05, 2.2, 3.4, glow(0x8a8270), -5.5, 1.2, -6);
  for (const z of [-9, -9.9, -13]) { box(0.8, 1.9, 0.7, std({ color: 0xe9e9f2, emissive: 0x9fd0ff, emissiveIntensity: 0.6 }), 5.2, 0.95, z); }
  // Lanterns
  const lanterns: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), glow(0xff5a3c)); l.scale.y = 1.3; l.position.set(i % 2 ? 4 : -4, 3.0, -3 - i * 2.6); scene.add(l); lanterns.push(l); }
  const keyL = new THREE.PointLight(0xff7ab0, 10, 20, 1.3); keyL.position.set(0, 5, -8); scene.add(keyL);
  const keyB = new THREE.PointLight(0x6ab0ff, 8, 20, 1.3); keyB.position.set(0, 4, -20); scene.add(keyB);
  scene.add(new THREE.HemisphereLight(0x6a5aa0, 0x0a0a10, 0.5));
  const walkers = [person(-3.8, -6, 0x2b2f3a, Math.PI), person(3.6, -10, 0xf6f1e7), person(-3.2, -14, 0x1d1a22, Math.PI), person(4.0, -17, 0x9b7bff)];
  const you = person(0, -3, 0x3b5bdb, Math.PI);
  return { cam: new THREE.Vector3(0, 1.9, 3.5), look: new THREE.Vector3(0, 2.2, -20), update: (t) => {
    walkers.forEach((w, i) => { w.position.z = -5 - i * 4 + Math.sin(t * 0.4 + i) * 1.5; });
    you.position.y = Math.abs(Math.sin(t * 4)) * 0.03;
    lanterns.forEach((l, i) => l.scale.setScalar(1 + Math.sin(t * 2 + i) * 0.05));
    glowSigns.forEach((g, i) => (g.visible = !(i === 3 && Math.sin(t * 9) > 0.92)));
  } };
}

function office(scene: THREE.Scene): Built {
  const { std, box, plane, glow, person } = kit(scene);
  scene.background = new THREE.Color(0x0c1020); scene.fog = new THREE.Fog(0x0c1020, 8, 22);
  plane(20, 20, std({ color: 0x8a8f99, roughness: 0.5 }), 0, 0, 0, 0, -Math.PI / 2);
  plane(20, 20, std({ color: 0xe9ecf2 }), 0, 3.6, 0, 0, Math.PI / 2);
  const city = tex(1024, 400, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, "#3a4f8a"); g.addColorStop(1, "#f2a07a"); c.fillStyle = g; c.fillRect(0, 0, 1024, 400);
    const r = rnd(4); let x = 0; while (x < 1024) { const w = 30 + r() * 70, h = 80 + r() * 260; c.fillStyle = `hsl(225,25%,${15 + r() * 12}%)`; c.fillRect(x, 400 - h, w, h); x += w + 3; }
    c.fillStyle = "#e5484d"; c.fillRect(700, 60, 6, 340); c.beginPath(); c.moveTo(680, 100); c.lineTo(726, 100); c.lineTo(703, 20); c.fill();
  });
  plane(14, 3.4, new THREE.MeshBasicMaterial({ map: city }), 0, 1.9, -6);
  for (let i = -3; i <= 3; i++) box(0.08, 3.6, 0.1, std({ color: 0x2a2e3a }), i * 2, 1.8, -5.95);
  const signTex = tex(600, 140, (c) => { c.fillStyle = "#fff"; c.fillRect(0, 0, 600, 140); c.fillStyle = "#e5484d"; c.font = "bold 64px sans-serif"; c.textAlign = "center"; c.fillText("SAKURA SYSTEMS", 300, 92); });
  plane(3, 0.7, new THREE.MeshBasicMaterial({ map: signTex }), -5.5, 2.6, -2, Math.PI / 2);
  const monitors: THREE.Mesh[] = [];
  for (let r2 = 0; r2 < 3; r2++) for (const x of [-2.4, 0, 2.4]) {
    const z = -3.8 + r2 * 1.7;
    box(2.0, 0.05, 0.85, std({ color: 0xf2f2f2, roughness: 0.4 }), x, 0.74, z);
    for (const dx of [-0.5, 0.5]) {
      box(0.5, 0.32, 0.03, std({ color: 0x111 }), x + dx, 1.1, z - 0.25);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.28), glow([0x5a8cff, 0x30c27a, 0xf6f1e7][(r2 + Math.round(x)) % 3 < 0 ? 0 : (r2 + Math.round(x) + 6) % 3]));
      scr.position.set(x + dx, 1.1, z - 0.23); scene.add(scr); monitors.push(scr);
      if (!(r2 === 2 && x === 0)) person(x + dx, z + 0.35, [0x2b2f3a, 0xf6f1e7, 0x1d1a22][(r2 + 3) % 3], Math.PI);
    }
  }
  const you = person(0.5, 0.0, 0x3b5bdb, Math.PI);
  for (const x of [-3, 0, 3]) box(1.6, 0.04, 0.3, glow(0xf8fbff), x, 3.55, -2);
  const l1 = new THREE.PointLight(0xf4f7ff, 9, 14, 1.3); l1.position.set(0, 3.3, -2); l1.castShadow = true; scene.add(l1);
  scene.add(new THREE.HemisphereLight(0xdfe6ff, 0x404040, 0.7));
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.5, 16), std({ color: 0xf6f1e7 })); pot.position.set(4.2, 0.25, -4); scene.add(pot);
  for (let i = 0; i < 6; i++) { const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 0), std({ color: 0x3f8a4a, flatShading: true })); leaf.position.set(4.2 + Math.sin(i) * 0.25, 0.8 + (i % 3) * 0.25, -4 + Math.cos(i * 2) * 0.2); scene.add(leaf); }
  return { cam: new THREE.Vector3(0, 1.85, 3.2), look: new THREE.Vector3(0, 1.4, -6), update: (t) => { you.rotation.y = Math.PI + Math.sin(t * 0.6) * 0.2; } };
}

const BUILDERS: Record<Place, (s: THREE.Scene) => Built> = { coaching, campus, canteen, hackathon, tokyo, office };

export function Place3D({ place }: { place: Place }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" }); } catch { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(52, 1, 0.05, 120);
    const built = BUILDERS[place](scene);
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.6, 0.85);
    composer.addPass(bloom); composer.addPass(new OutputPass());
    const resize = () => { const w = el.clientWidth || 1, h = el.clientHeight || 1; renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    const ro = new ResizeObserver(resize); ro.observe(el); resize();
    const mouse = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; };
    addEventListener("pointermove", onMove);
    const clock = new THREE.Clock();
    let raf = 0, intro = 0, alive = true;
    const tick = () => {
      if (!alive) return;
      raf = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      intro = Math.min(1, intro + 0.006);
      const e = 1 - Math.pow(1 - intro, 3);
      camera.position.set(built.cam.x + mouse.x * 0.35, built.cam.y - mouse.y * 0.15, built.cam.z + (1 - e) * 1.4);
      camera.lookAt(built.look);
      built.update(t);
      composer.render();
    };
    tick();
    el.dataset.ready = "1";
    return () => {
      alive = false; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener("pointermove", onMove);
      scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); const mat = m.material as THREE.MeshStandardMaterial | undefined; mat?.map?.dispose(); mat?.dispose?.(); });
      composer.dispose(); renderer.dispose(); renderer.domElement.remove();
    };
  }, [place]);
  return <div ref={host} key={place} className="room3d" aria-hidden />;
}
