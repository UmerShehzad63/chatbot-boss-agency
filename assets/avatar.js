// The BOSS AI character: an original cartoon bust, modelled entirely in code.
import * as THREE from "./vendor/three.module.min.js";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";

const COLORS = { skin: "#a8683f", hair: "#17130f", shirt: "#f3f1ec", gold: "#d9a531", frame: "#15161a", lip: "#94523f" };
const { sin, cos, PI, abs, max, min, sqrt, pow } = Math;
const lerp = THREE.MathUtils.lerp;
const smooth = THREE.MathUtils.smoothstep;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- Head surface: every facial feature is placed on this shape ---------- */

const HEIGHT = 1.13;
const widthAt = (y) => 0.89 + 0.07 * smooth(-y, 0, 0.5) + 0.06 * smooth(-y, 0.5, 0.95) - 0.03 * smooth(y, 0.3, 0.9);
const depthAt = (y) => 0.95 - 0.04 * smooth(-y, 0.3, 1);
const forwardAt = (y) => 0.08 * smooth(-y, 0.3, 0.95);

function shapeHead(p) {
  const { x, y, z } = p;
  return p.set(x * widthAt(y), y * HEIGHT, z * depthAt(y) + forwardAt(y));
}
function faceZ(x, y) {
  const uy = y / HEIGHT;
  const ux = x / widthAt(uy);
  return sqrt(max(0, 1 - ux * ux - uy * uy)) * depthAt(uy) + forwardAt(uy);
}

/* ---------- Small modelling helpers ---------- */

// A tube that swells and tapers: used for hair, brows and lips.
function taper(points, radius, profile = (t) => sin(PI * min(1, t * 0.86 + 0.14)), flat = 1) {
  const curve = new THREE.CatmullRomCurve3(points);
  const rings = 22;
  const sides = 10;
  const geo = new THREE.TubeGeometry(curve, rings, 1, sides, false);
  const pos = geo.attributes.position;
  const centre = v3();
  const p = v3();
  for (let i = 0; i <= rings; i++) {
    curve.getPointAt(i / rings, centre);
    const r = max(0.002, radius * profile(i / rings));
    for (let j = 0; j <= sides; j++) {
      const k = i * (sides + 1) + j;
      p.fromBufferAttribute(pos, k).sub(centre).multiplyScalar(r);
      p.z *= flat;
      p.add(centre);
      pos.setXYZ(k, p.x, p.y, p.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

// A sheet between two curves that hugs the face. Can be redrawn, which is how the mouth moves.
function facePatch(columns = 28, rows = 6) {
  const geo = new THREE.PlaneGeometry(1, 1, columns, rows);
  geo.userData.draw = (halfWidth, top, bottom, lift) => {
    const pos = geo.attributes.position;
    let k = 0;
    for (let r = 0; r <= rows; r++) {
      for (let c = 0; c <= columns; c++) {
        const u = (c / columns) * 2 - 1;
        const x = u * halfWidth;
        const y = lerp(top(u), bottom(u), r / rows);
        pos.setXYZ(k++, x, y, faceZ(x, y) + lift);
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  };
  return geo;
}

function roundedRect(path, w, h, r) {
  path.moveTo(-w + r, -h);
  path.lineTo(w - r, -h).quadraticCurveTo(w, -h, w, -h + r);
  path.lineTo(w, h - r).quadraticCurveTo(w, h, w - r, h);
  path.lineTo(-w + r, h).quadraticCurveTo(-w, h, -w, h - r);
  path.lineTo(-w, -h + r).quadraticCurveTo(-w, -h, -w + r, -h);
  return path;
}

/* ---------- Character ---------- */

function buildCharacter() {
  const mat = {
    skin: new THREE.MeshPhysicalMaterial({ color: "#ffffff", vertexColors: true, roughness: 0.55, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color("#ffb48a") }),
    plainSkin: new THREE.MeshPhysicalMaterial({ color: COLORS.skin, roughness: 0.55, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color("#ffb48a") }),
    hair: new THREE.MeshPhysicalMaterial({ color: COLORS.hair, roughness: 0.6, clearcoat: 0.12, clearcoatRoughness: 0.5 }),
    shirt: new THREE.MeshStandardMaterial({ color: COLORS.shirt, roughness: 0.85, side: THREE.DoubleSide }),
    gold: new THREE.MeshStandardMaterial({ color: COLORS.gold, roughness: 0.22, metalness: 1 }),
    frame: new THREE.MeshPhysicalMaterial({ color: COLORS.frame, roughness: 0.25, clearcoat: 1 }),
    lens: new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.07, roughness: 0.05, depthWrite: false }),
    white: new THREE.MeshPhysicalMaterial({ color: "#fbf8f3", roughness: 0.25, clearcoat: 0.6 }),
    iris: new THREE.MeshStandardMaterial({ color: "#3a2114", roughness: 0.3 }),
    pupil: new THREE.MeshStandardMaterial({ color: "#090606", roughness: 0.2 }),
    glint: new THREE.MeshBasicMaterial({ color: "#ffffff" }),
    mouth: new THREE.MeshStandardMaterial({ color: "#4a1a18", roughness: 0.8, side: THREE.DoubleSide }),
    teeth: new THREE.MeshPhysicalMaterial({ color: "#fdfbf6", roughness: 0.3, side: THREE.DoubleSide }),
    lip: new THREE.MeshPhysicalMaterial({ color: COLORS.lip, roughness: 0.5 }),
  };
  const add = (parent, geo, material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const root = new THREE.Group();
  const head = new THREE.Group();
  root.add(head);

  /* Head, tinted by region: warm cheeks and a light beard shadow */
  const skull = new THREE.SphereGeometry(1, 96, 72);
  const pos = skull.attributes.position;
  const tint = new Float32Array(pos.count * 3);
  const base = new THREE.Color(COLORS.skin);
  const warm = new THREE.Color("#b4603f");
  const beard = new THREE.Color("#7d5340");
  const c = new THREE.Color();
  const p = v3();
  for (let i = 0; i < pos.count; i++) {
    shapeHead(p.fromBufferAttribute(pos, i));
    pos.setXYZ(i, p.x, p.y, p.z);
    const front = smooth(p.z, 0.1, 0.6);
    const cheek = max(0, 1 - sqrt(pow((abs(p.x) - 0.5) / 0.3, 2) + pow((p.y + 0.27) / 0.24, 2)));
    const jaw = smooth(-p.y, 0.42, 0.8) * smooth(p.z, -0.25, 0.3);
    c.copy(base).lerp(warm, cheek * front * 0.5).lerp(beard, jaw * 0.42);
    c.toArray(tint, i * 3);
  }
  skull.setAttribute("color", new THREE.BufferAttribute(tint, 3));
  skull.computeVertexNormals();
  add(head, skull, mat.skin);

  /* Ears */
  for (const s of [-1, 1]) {
    const ear = add(head, new THREE.SphereGeometry(0.2, 32, 24), mat.plainSkin, s * 0.91, -0.04, -0.06);
    ear.scale.set(0.42, 1.12, 0.72);
    ear.rotation.set(0, s * 0.35, s * -0.1);
    const rim = add(head, new THREE.TorusGeometry(0.13, 0.034, 12, 32), mat.plainSkin, s * 0.965, -0.01, -0.03);
    rim.scale.set(0.8, 1.2, 1);
    rim.rotation.y = s * 1.15;
  }

  /* Nose */
  add(head, taper([v3(0, 0.14, faceZ(0, 0.14) - 0.05), v3(0, -0.05, faceZ(0, -0.05) + 0.015), v3(0, -0.2, faceZ(0, -0.2) + 0.06)], 0.105, (t) => 0.55 + 0.45 * t), mat.plainSkin);
  add(head, new THREE.SphereGeometry(0.128, 32, 24), mat.plainSkin, 0, -0.22, faceZ(0, -0.22) + 0.065).scale.set(1.08, 0.86, 0.9);
  for (const s of [-1, 1]) add(head, new THREE.SphereGeometry(0.075, 24, 16), mat.plainSkin, s * 0.108, -0.245, faceZ(0.1, -0.245) + 0.025);

  /* Eyes */
  const eyes = [];
  const lids = [];
  for (const s of [-1, 1]) {
    const x = s * 0.33;
    const y = 0.07;
    const socket = new THREE.Group();
    socket.position.set(x, y, faceZ(x, y) - 0.085);
    head.add(socket);
    const ball = new THREE.Group();
    socket.add(ball);
    add(ball, new THREE.SphereGeometry(0.165, 40, 32), mat.white);
    const disc = (r, z, material) => {
      const m = add(ball, new THREE.SphereGeometry(r, 32, 16, 0, PI * 2, 0, PI / 2), material, 0, 0, z);
      m.rotation.x = PI / 2;
      m.scale.y = 0.28;
      m.castShadow = false;
    };
    disc(0.092, 0.137, mat.iris);
    disc(0.05, 0.154, mat.pupil);
    add(ball, new THREE.SphereGeometry(0.018, 12, 12), mat.glint, 0.035, 0.04, 0.168).castShadow = false;
    eyes.push(ball);

    const upper = add(socket, new THREE.SphereGeometry(0.176, 40, 20, 0, PI * 2, 0, PI / 2), mat.plainSkin);
    const lower = add(socket, new THREE.SphereGeometry(0.174, 40, 20, 0, PI * 2, PI / 2, PI / 2), mat.plainSkin);
    lower.rotation.x = 0.42;
    lids.push(upper);
  }

  /* Brows */
  const brows = [-1, 1].map((s) => {
    const at = (x, y) => v3(s * x, y, faceZ(x, y) + 0.022);
    return add(head, taper([at(0.13, 0.35), at(0.3, 0.415), at(0.46, 0.405), at(0.6, 0.32)], 0.046, (t) => 0.7 + 0.45 * sin(PI * t) - 0.55 * t * t, 0.7), mat.hair);
  });

  /* Mouth */
  const cavity = facePatch();
  const teeth = facePatch();
  add(head, cavity, mat.mouth).castShadow = false;
  add(head, teeth, mat.teeth).castShadow = false;
  const lipLine = (width, y0, curve, radius) => {
    const pts = [-1, -0.6, -0.2, 0.2, 0.6, 1].map((u) => v3(u * width, y0 + curve * u * u, faceZ(u * width, y0 + curve * u * u) + 0.01));
    return taper(pts, radius, (t) => 0.35 + 0.65 * sin(PI * t));
  };
  const MOUTH = { width: 0.3, top: -0.475, curve: 0.085 };
  add(head, lipLine(MOUTH.width + 0.015, MOUTH.top + 0.008, MOUTH.curve, 0.026), mat.lip);
  const lowerLip = add(head, lipLine(MOUTH.width * 0.86, -0.595, 0.165, 0.036), mat.lip);
  const drawMouth = (open) => {
    const drop = 0.105 + open * 0.085;
    const top = (u) => MOUTH.top + MOUTH.curve * u * u;
    const bottom = (u) => top(u) - drop * (1 - pow(abs(u), 2.4));
    cavity.userData.draw(MOUTH.width, top, bottom, 0.008);
    teeth.userData.draw(MOUTH.width * 0.93, (u) => top(u) - 0.006, (u) => top(u) - 0.006 - 0.075 * (1 - pow(abs(u), 3)), 0.014);
    lowerLip.position.y = -open * 0.08;
  };
  drawMouth(0);

  /* Hair: a close-cropped base, then locks combed up and back */
  const cap = new THREE.SphereGeometry(1, 96, 72);
  const cp = cap.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    p.fromBufferAttribute(cp, i);
    const angle = Math.atan2(abs(p.x), p.z); // 0 faces forward, PI faces back
    const line = angle < 0.95 ? lerp(0.67, 0.56, angle / 0.95) : angle < 1.35 ? lerp(0.56, 0.02, (angle - 0.95) / 0.4) : lerp(0.02, -0.5, smooth(angle, 1.35, 2.2));
    const cover = smooth(p.y - line, -0.02, 0.05);
    const grow = lerp(0.95, 1.035 + 0.07 * smooth(p.y, 0.3, 0.95), cover);
    shapeHead(p).multiplyScalar(grow);
    cp.setXYZ(i, p.x, p.y, p.z);
  }
  cap.computeVertexNormals();
  add(head, cap, mat.hair);

  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const onScalp = (a, y, lift) => {
    const r = sqrt(max(0, 1 - y * y));
    return shapeHead(v3(sin(a) * r, y, cos(a) * r)).multiplyScalar(1 + lift);
  };
  for (let row = 0; row < 8; row++) {
    const count = 25 - row;
    for (let i = 0; i < count; i++) {
      const u = (i / (count - 1)) * 2 - 1;
      const a = u * (0.98 + row * 0.12) + (rand() - 0.5) * 0.1;
      const y0 = 0.665 - abs(u) * 0.1 + row * 0.04 + (rand() - 0.5) * 0.02;
      const height = (0.19 - row * 0.012) * (1 - 0.45 * u * u) + rand() * 0.07;
      const side = 0.06 + (rand() - 0.5) * 0.22;
      const start = onScalp(a, y0, 0.0);
      const mid = onScalp(a * 0.95 + side * 0.5, min(0.97, y0 + 0.12), height * 0.95);
      const end = onScalp(a * 0.86 + side, min(0.995, y0 + 0.25), height * 0.78 + 0.03);
      const tip = end.clone().add(v3(side * 0.7, 0.03 + rand() * 0.07, -0.13));
      add(head, taper([start, mid, end, tip], 0.058 + rand() * 0.02, (t) => 0.7 + 0.35 * sin(PI * min(1, t * 1.05)) - 0.68 * pow(t, 2.5)), mat.hair);
    }
  }

  /* Glasses */
  const glasses = new THREE.Group();
  head.add(glasses);
  const lensZ = faceZ(0.33, 0.07) + 0.115;
  for (const s of [-1, 1]) {
    const rim = roundedRect(new THREE.Shape(), 0.285, 0.2, 0.085);
    rim.holes.push(roundedRect(new THREE.Path(), 0.254, 0.166, 0.062));
    const g = new THREE.Group();
    g.position.set(s * 0.345, 0.065, lensZ);
    g.rotation.y = s * 0.16;
    glasses.add(g);
    add(g, new THREE.ExtrudeGeometry(rim, { depth: 0.035, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.01, bevelSegments: 4, curveSegments: 16 }), mat.frame);
    const lens = add(g, new THREE.ShapeGeometry(roundedRect(new THREE.Shape(), 0.25, 0.163, 0.06)), mat.lens, 0, 0, 0.02);
    lens.castShadow = lens.receiveShadow = false;
    add(glasses, taper([v3(s * 0.62, 0.14, lensZ - 0.03), v3(s * 0.83, 0.13, lensZ - 0.28), v3(s * 0.94, 0.11, 0.1), v3(s * 0.945, 0.06, -0.12)], 0.027, () => 1), mat.frame);
  }
  add(glasses, taper([v3(-0.075, 0.1, lensZ + 0.045), v3(0, 0.125, lensZ + 0.07), v3(0.075, 0.1, lensZ + 0.045)], 0.026, () => 1), mat.frame);

  /* Neck and shoulders */
  const body = new THREE.Group();
  root.add(body);
  add(body, new THREE.CylinderGeometry(0.45, 0.56, 1.1, 48), mat.plainSkin, 0, -1.2, -0.1);

  // Collar stand: closes the gap between the neck and the folded collar.
  add(body, new THREE.CylinderGeometry(0.55, 0.62, 0.42, 48, 1, true, 0.62, PI * 2 - 1.24), mat.shirt, 0, -1.24, -0.09);

  const profile = [[0.5, -1.27], [0.62, -1.36], [0.92, -1.47], [1.27, -1.62], [1.53, -1.86], [1.65, -2.2], [1.66, -2.7], [1.62, -3.3]].map(([x, y]) => new THREE.Vector2(x, y));
  const torsoCurve = new THREE.SplineCurve(profile).getPoints(48).reverse();
  const torso = new THREE.LatheGeometry(torsoCurve, 96);
  const depth = 0.6;
  torso.scale(1, 1, depth);
  add(body, torso, mat.shirt, 0, 0, -0.1);
  const torsoZ = (x, y) => {
    let r = 1.66;
    for (let i = 1; i < torsoCurve.length; i++) {
      const a = torsoCurve[i - 1];
      const b = torsoCurve[i];
      if ((a.y - y) * (b.y - y) <= 0 && a.y !== b.y) { r = lerp(a.x, b.x, (y - a.y) / (b.y - a.y)); break; }
    }
    return sqrt(max(0, r * r - x * x)) * depth - 0.1;
  };

  /* Open collar: skin in the V, folded collar either side, placket below */
  const V = { top: -1.3, bottom: -2.12, half: 0.36 };
  const chest = new THREE.PlaneGeometry(1, 1, 20, 24);
  const chp = chest.attributes.position;
  for (let r = 0, k = 0; r <= 24; r++) for (let q = 0; q <= 20; q++, k++) {
    const f = r / 24;
    const x = ((q / 20) * 2 - 1) * V.half * (1 - f) * (1 + 0.15 * sin(PI * f));
    const y = lerp(V.top, V.bottom, f);
    chp.setXYZ(k, x, y, torsoZ(x, y) + 0.012);
  }
  chest.computeVertexNormals();
  add(body, chest, mat.plainSkin);

  for (const s of [-1, 1]) {
    // Each row runs from the fold at the neck to the outer edge of the collar.
    const flap = new THREE.PlaneGeometry(1, 1, 10, 28);
    const fp = flap.attributes.position;
    for (let r = 0, k = 0; r <= 28; r++) for (let q = 0; q <= 10; q++, k++) {
      const f = r / 28; // back of neck to collar point
      const w = q / 10; // fold to edge
      const a = lerp(PI, 0.36, f);
      const fold = v3(s * sin(a) * 0.57, lerp(-1.02, -1.45, pow(f, 1.6)), cos(a) * 0.53 - 0.08);
      const reach = 0.27 + 0.2 * pow(f, 3);
      const edgeX = fold.x + s * reach * (0.75 * sin(a) + 0.22 * f);
      const edgeY = fold.y - 0.2 - 0.3 * pow(f, 3);
      const edgeZ = f > 0.45 ? max(torsoZ(edgeX, edgeY) + 0.05, cos(a) * 0.62) : cos(a) * 0.72 - 0.08;
      const x = lerp(fold.x, edgeX, w);
      const y = lerp(fold.y, edgeY, w) + 0.05 * sin(PI * w);
      const z = lerp(fold.z, edgeZ, w) + 0.06 * sin(PI * w);
      fp.setXYZ(k, x, y, z);
    }
    flap.computeVertexNormals();
    add(body, flap, mat.shirt);
    const lapel = [];
    for (let i = 0; i <= 6; i++) {
      const f = i / 6;
      const x = s * V.half * (1 - f) * (1 + 0.15 * sin(PI * f));
      const y = lerp(V.top - 0.1, V.bottom, f);
      lapel.push(v3(x, y, torsoZ(x, y) + 0.015));
    }
    add(body, taper(lapel, 0.03, () => 1), mat.shirt);
  }
  const placket = [];
  for (let i = 0; i <= 6; i++) placket.push(v3(0.03, lerp(V.bottom, -3.2, i / 6), torsoZ(0, lerp(V.bottom, -3.2, i / 6)) + 0.004));
  add(body, taper(placket, 0.022, () => 1), mat.shirt);
  for (const y of [-2.32, -2.72]) {
    const b = add(body, new THREE.CylinderGeometry(0.036, 0.036, 0.02, 24), mat.white, -0.05, y, torsoZ(0, y) + 0.018);
    b.rotation.x = PI / 2;
  }

  /* Gold chain, one link at a time */
  const chain = [];
  for (let i = 0; i <= 24; i++) {
    const a = lerp(-1.2, 1.2, i / 24);
    const drop = pow(cos(a * 0.86), 2);
    const x = sin(a) * 0.5 * (1 - 0.12 * drop);
    const y = -1.3 - 0.42 * drop;
    chain.push(v3(x, y, torsoZ(x, y) + 0.035));
  }
  const path = new THREE.CatmullRomCurve3(chain);
  const link = new THREE.TorusGeometry(0.043, 0.0175, 10, 20);
  const LINKS_COUNT = 40;
  const links = new THREE.InstancedMesh(link, mat.gold, LINKS_COUNT);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < LINKS_COUNT; i++) {
    const at = (i + 0.5) / LINKS_COUNT;
    dummy.position.copy(path.getPointAt(at));
    dummy.up.set(0, 0, 1);
    dummy.lookAt(dummy.position.clone().add(path.getTangentAt(at)));
    dummy.rotateY(PI / 2);
    dummy.rotateX(i % 2 ? 0.5 : -0.5);
    dummy.scale.set(1.25, 0.95, 1);
    dummy.updateMatrix();
    links.setMatrixAt(i, dummy.matrix);
  }
  links.castShadow = true;
  body.add(links);

  return { root, head, body, eyes, lids, brows, drawMouth };
}

/* ---------- Stage and movement ---------- */

/** Starts the character on a canvas. Returns null when WebGL is unavailable. */
export function createAvatar(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  } catch {
    return null;
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;
  pmrem.dispose();

  const key = new THREE.DirectionalLight("#fff1e2", 2.1);
  key.position.set(-2.4, 3.2, 4.6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -3.2 });
  key.shadow.radius = 6;
  key.shadow.normalBias = 0.03;
  const rim = new THREE.DirectionalLight("#bff747", 1.5);
  rim.position.set(3.4, 1.6, -2.6);
  const back = new THREE.DirectionalLight("#dfe8ff", 0.4);
  back.position.set(-3.4, 2, -2.4);
  scene.add(key, rim, back);

  const man = buildCharacter();
  scene.add(man.root);
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 40);

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const look = { x: 0, y: 0 };
  const now = { x: 0, y: 0, tilt: 0, lean: 0, brow: 0, mouth: 0, nod: 0, lid: 0 };
  let state = "idle";
  let talkUntil = 0;
  let greetAt = -10;
  let blinkAt = 1.8;
  let frame = 0;
  let visible = true;
  const clock = new THREE.Clock();

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(min(devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Keep the whole head in view in narrow and wide boxes alike.
    camera.position.set(0, -0.1, max(9.6, 8.6 / max(camera.aspect, 0.4)));
    camera.lookAt(0, -0.38, 0);
    camera.updateProjectionMatrix();
    if (still) draw(0);
  }

  function draw(dt) {
    const time = clock.elapsedTime;
    const ease = (k, target, speed) => (now[k] += (target - now[k]) * (still ? 1 : 1 - Math.exp(-speed * dt)));
    const thinking = state === "thinking";
    const talking = time < talkUntil;

    ease("x", thinking ? 0.45 : look.x, 6);
    ease("y", thinking ? 0.6 : look.y, 6);
    ease("tilt", thinking ? 0.1 : state === "listening" ? -0.07 : 0, 4);
    ease("lean", state === "listening" ? 0.06 : 0, 4);
    ease("brow", thinking ? 1 : talking ? 0.35 : 0, 7);
    ease("mouth", talking ? 0.35 + 0.65 * abs(sin(time * 9.5) * sin(time * 4.1 + 1)) : 0, 16);

    const breath = still ? 0 : sin(time * 1.5);
    const greet = time - greetAt;
    const nod = greet > 0 && greet < 1.1 ? sin(greet * PI * 2 / 1.1) * 0.13 * (1 - greet / 1.1) : 0;
    man.head.rotation.set(-now.y * 0.2 + now.lean + nod + (talking ? sin(time * 5) * 0.016 : 0), now.x * 0.42 + (still ? 0 : sin(time * 0.6) * 0.02), now.tilt + (still ? 0 : sin(time * 0.8) * 0.01));
    man.head.position.y = breath * 0.012;
    man.body.position.y = 0.17 + breath * 0.008;
    man.body.rotation.y = now.x * 0.1;

    for (const eye of man.eyes) eye.rotation.set(-now.y * 0.32, now.x * 0.42, 0);
    if (time > blinkAt + 0.16) blinkAt = time + 2.2 + Math.random() * 3;
    const blink = still || time < blinkAt ? 0 : sin(((time - blinkAt) / 0.16) * PI);
    for (const lid of man.lids) lid.rotation.x = lerp(-0.62 - now.y * 0.18, 0.42, max(0, min(1, blink)));
    man.brows.forEach((brow, i) => (brow.position.y = now.brow * (i ? 0.055 : 0.03)));
    man.drawMouth(now.mouth);
    renderer.render(scene, camera);
  }

  function tick() {
    frame = 0;
    if (!visible || document.hidden) return;
    draw(min(clock.getDelta(), 0.05));
    frame = requestAnimationFrame(tick);
  }
  const wake = () => {
    if (!still && !frame && visible && !document.hidden) {
      clock.getDelta();
      frame = requestAnimationFrame(tick);
    }
  };

  const onPointer = (e) => {
    const box = canvas.getBoundingClientRect();
    look.x = max(-1, min(1, (e.clientX - box.left - box.width / 2) / (innerWidth * 0.5)));
    look.y = max(-1, min(1, -(e.clientY - box.top - box.height * 0.4) / (innerHeight * 0.5)));
  };
  if (!still) addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("visibilitychange", wake);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); }).observe(canvas);

  resize();
  draw(0);
  wake();

  return {
    setState(next) { state = next; if (still) draw(0); },
    talk(seconds) { if (!still) talkUntil = clock.elapsedTime + seconds; },
    greet() { if (!still) greetAt = clock.elapsedTime; },
  };
}
