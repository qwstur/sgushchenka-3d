// /data/user/0/com.antigravity.mobile/files/.gemini/antigravity-app/scratch/sgushchenka-3d/scene.js
import * as THREE from "./vendor/three.module.min.js";
import {
  buildLabelTexture,
  buildLabelRoughnessTexture,
  buildLabelBumpTexture,
  buildMetalMaps,
  buildContactShadowTexture,
  createStudioEnvironment,
} from "./textures.js";

const CAN_R = 1.02;
const CAN_HALF_H = 1.16;

// Keyframes for the 6 editorial scroll chapters (desktop baseline; responsive shifts applied dynamically)
const CHAPTER_KEYS = [
  // 0: Hero (centered between monumental split headline)
  { posX: 0.0, posY: -0.02, posZ: 0.0, scale: 1.02, rotX: 0.14, rotY: 0.06, rotZ: -0.06, lid: 0.0, ribbon: 0.0, camZ: 5.55, camY: 0.18 },
  // 1: Craft (can shifts right, tilted slightly to flaunt double-seam rolled rim & pull-tab)
  { posX: 1.38, posY: -0.04, posZ: 0.25, scale: 1.08, rotX: 0.42, rotY: -0.58, rotZ: 0.09, lid: 0.0, ribbon: 0.0, camZ: 5.15, camY: 0.45 },
  // 2: Composition / Back Label (can shifts left, swings cleanly 180 deg to show nutrition & barcode!)
  { posX: -1.35, posY: 0.0, posZ: 0.15, scale: 1.04, rotX: 0.05, rotY: Math.PI - 0.04, rotZ: -0.03, lid: 0.0, ribbon: 0.0, camZ: 5.2, camY: 0.12 },
  // 3: Pour / Texture (can shifts right, lid peels open, silky condensed milk ribbon unfurls!)
  { posX: 1.24, posY: -0.14, posZ: 0.35, scale: 1.08, rotX: 0.38, rotY: -0.44, rotZ: -0.10, lid: 1.0, ribbon: 1.0, camZ: 5.05, camY: 0.56 },
  // 4: Two Flavors (can rises centered above the dual comparison cards)
  { posX: 0.0, posY: 0.68, posZ: -0.25, scale: 0.90, rotX: 0.18, rotY: 0.22, rotZ: 0.04, lid: 0.28, ribbon: 0.35, camZ: 5.45, camY: 0.28 },
  // 5: Table / Footer (can glides softly into atmospheric background)
  { posX: 0.0, posY: 0.85, posZ: -1.9, scale: 0.80, rotX: 0.22, rotY: 1.05, rotZ: -0.05, lid: 0.18, ribbon: 0.25, camZ: 6.2, camY: 0.4 },
];

const PRESETS = {
  front: { rotX: 0.14, rotY: 0.0, rotZ: -0.03, lid: null },
  lid: { rotX: 0.88, rotY: -0.35, rotZ: 0.0, lid: 0.0 },
  seam: { rotX: 0.10, rotY: Math.PI * 0.52, rotZ: 0.05, lid: 0.0 },
  back: { rotX: 0.04, rotY: Math.PI, rotZ: 0.0, lid: 0.0 },
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

function createTaperedRibbonGeometry(curve, tubularSegs = 128, radialSegs = 20) {
  const frames = curve.computeFrenetFrames(tubularSegs, false);
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  const P = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    curve.getPointAt(t, P);
    N.copy(frames.normals[i]);
    B.copy(frames.binormals[i]);

    // Viscous thick-cream profile: fat leaving pool -> sculpted ribbon -> slender stretch -> rounded bead tip
    const baseR =
      t < 0.08
        ? lerp(0.28, 0.17, t / 0.08)
        : t < 0.86
          ? lerp(0.17, 0.055, (t - 0.08) / 0.78) * (1 + 0.14 * Math.sin(t * 22))
          : Math.max(0.008, Math.sin(((1 - t) / 0.14) * Math.PI * 0.5) * 0.085);

    const flatten = 1.0 + 0.38 * Math.sin(t * Math.PI);

    for (let j = 0; j <= radialSegs; j++) {
      const ang = (j / radialSegs) * Math.PI * 2;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);

      const rx = baseR * flatten * cos;
      const ry = (baseR / Math.sqrt(flatten)) * sin;

      v.copy(N).multiplyScalar(rx).addScaledVector(B, ry).normalize();
      normals.push(v.x, v.y, v.z);
      positions.push(
        P.x + N.x * rx + B.x * ry,
        P.y + N.y * rx + B.y * ry,
        P.z + N.z * rx + B.z * ry
      );
      uvs.push(t, j / radialSegs);
    }
  }

  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = (radialSegs + 1) * i + j;
      const b = (radialSegs + 1) * (i + 1) + j;
      const c = (radialSegs + 1) * (i + 1) + (j + 1);
      const d = (radialSegs + 1) * i + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

function buildTinBodyGeometry() {
  // Authentic Russian condensed milk can profile (bottom rim -> stiffening ribs -> waist -> top double-seam rim)
  const pts = [
    new THREE.Vector2(0.0, -CAN_HALF_H + 0.055),
    new THREE.Vector2(0.86, -CAN_HALF_H + 0.055),
    new THREE.Vector2(0.91, -CAN_HALF_H + 0.03),
    new THREE.Vector2(0.95, -CAN_HALF_H + 0.0),
    new THREE.Vector2(1.015, -CAN_HALF_H + 0.0),
    new THREE.Vector2(1.062, -CAN_HALF_H + 0.025),
    new THREE.Vector2(1.068, -CAN_HALF_H + 0.068),
    new THREE.Vector2(1.045, -CAN_HALF_H + 0.105),
    new THREE.Vector2(1.018, -CAN_HALF_H + 0.125),
    new THREE.Vector2(1.036, -CAN_HALF_H + 0.155),
    new THREE.Vector2(1.014, -CAN_HALF_H + 0.195),
    // Recessed waist under paper label
    new THREE.Vector2(1.008, -CAN_HALF_H + 0.22),
    new THREE.Vector2(1.008, CAN_HALF_H - 0.22),
    // Upper corrugated collar
    new THREE.Vector2(1.014, CAN_HALF_H - 0.195),
    new THREE.Vector2(1.036, CAN_HALF_H - 0.155),
    new THREE.Vector2(1.018, CAN_HALF_H - 0.125),
    new THREE.Vector2(1.045, CAN_HALF_H - 0.105),
    // Crisp top double-seam rolled flange
    new THREE.Vector2(1.068, CAN_HALF_H - 0.068),
    new THREE.Vector2(1.064, CAN_HALF_H - 0.018),
    new THREE.Vector2(1.032, CAN_HALF_H + 0.008),
    new THREE.Vector2(0.985, CAN_HALF_H + 0.002),
    new THREE.Vector2(0.952, CAN_HALF_H - 0.025),
    new THREE.Vector2(0.935, CAN_HALF_H - 0.07),
  ];
  const geo = new THREE.LatheGeometry(pts, 128);
  geo.computeVertexNormals();
  return geo;
}

function buildCorrugatedLabelGeometry() {
  // CylinderGeometry guarantees exact UV mapping: after rotateY(-PI/2), u=0.25 faces +Z front, u=0.75 faces -Z back
  const labelH = 1.90;
  const geo = new THREE.CylinderGeometry(1.022, 1.022, labelH, 128, 36, true);
  geo.rotateY(-Math.PI / 2);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const yn = y / (labelH * 0.5);
    // Subtle physical stiffening ribs under the wrapped paper near top/bottom shoulders
    const ribTop = Math.exp(-Math.pow((yn - 0.78) / 0.06, 2)) * 0.009;
    const ribTop2 = Math.exp(-Math.pow((yn - 0.61) / 0.055, 2)) * 0.006;
    const ribBot = Math.exp(-Math.pow((yn + 0.78) / 0.06, 2)) * 0.009;
    const ribBot2 = Math.exp(-Math.pow((yn + 0.61) / 0.055, 2)) * 0.006;
    const factor = 1 + ribTop + ribTop2 + ribBot + ribBot2;
    pos.setX(i, x * factor);
    pos.setZ(i, z * factor);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildPullTabGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.14, -0.05);
  shape.lineTo(0.14, -0.05);
  shape.quadraticCurveTo(0.24, -0.05, 0.24, 0.08);
  shape.lineTo(0.21, 0.36);
  shape.quadraticCurveTo(0.19, 0.54, 0.0, 0.54);
  shape.quadraticCurveTo(-0.19, 0.54, -0.21, 0.36);
  shape.lineTo(-0.24, 0.08);
  shape.quadraticCurveTo(-0.24, -0.05, -0.14, -0.05);

  const hole = new THREE.Path();
  hole.absellipse(0, 0.31, 0.125, 0.145, 0, Math.PI * 2, false, 0);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.011,
    bevelSize: 0.011,
    bevelSegments: 4,
    curveSegments: 24,
  });
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

export function initCanScene({ canvas, stageWrap, fallbackEl, onFirstFrame, onInteract, onLidSync }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch (err) {
    fallbackEl.hidden = false;
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 0.2, 5.55);

  // Studio softbox environment map for realistic metallic liquid reflections
  const envMap = createStudioEnvironment(renderer);
  scene.environment = envMap;

  // Lighting rig
  const hemiLight = new THREE.HemisphereLight(0xf6f9ff, 0xcabfae, 0.95);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(4.5, 5.8, 5.2);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xd2e4ff, 1.05);
  fillLight.position.set(-5.0, 2.0, 3.2);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffdfa8, 1.75);
  rimLight.position.set(2.5, 3.8, -5.2);
  scene.add(rimLight);

  const kickerLight = new THREE.PointLight(0xffffff, 4.0, 14);
  kickerLight.position.set(-2.4, 2.8, 3.8);
  scene.add(kickerLight);

  // Textures (kept mutable so we can refresh once Google Fonts load crisp Cyrillic glyphs)
  let labelTexClassic = buildLabelTexture("classic");
  let labelTexBoiled = buildLabelTexture("boiled");
  const labelRough = buildLabelRoughnessTexture();
  const labelBump = buildLabelBumpTexture();
  const { metalRoughness, lidBump } = buildMetalMaps();
  const shadowTex = buildContactShadowTexture();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      const nextClassic = buildLabelTexture("classic");
      const nextBoiled = buildLabelTexture("boiled");
      labelTexClassic.dispose();
      labelTexBoiled.dispose();
      labelTexClassic = nextClassic;
      labelTexBoiled = nextBoiled;
      labelMaterial.map = state.flavor === "boiled" ? labelTexBoiled : labelTexClassic;
      labelMaterial.needsUpdate = true;
    }).catch(() => {});
  }

  // Materials
  const tinMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xe6ebf2,
    metalness: 0.96,
    roughness: 0.23,
    roughnessMap: metalRoughness,
    clearcoat: 0.25,
    clearcoatRoughness: 0.18,
    envMapIntensity: 1.25,
  });

  const lidMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xe8edf3,
    metalness: 0.95,
    roughness: 0.25,
    bumpMap: lidBump,
    bumpScale: 0.022,
    envMapIntensity: 1.32,
  });

  const innerTinMaterial = new THREE.MeshStandardMaterial({
    color: 0xbac3ce,
    metalness: 0.92,
    roughness: 0.34,
    side: THREE.BackSide,
    envMapIntensity: 0.85,
  });

  const labelMaterial = new THREE.MeshPhysicalMaterial({
    map: labelTexClassic,
    roughnessMap: labelRough,
    bumpMap: labelBump,
    bumpScale: 0.012,
    roughness: 1.0,
    metalness: 0.04,
    clearcoat: 0.18,
    clearcoatRoughness: 0.32,
    envMapIntensity: 0.65,
  });

  const creamColors = {
    classic: { color: new THREE.Color("#fff3d9"), sheen: new THREE.Color("#ffffff"), emissive: new THREE.Color("#3b2e16"), rimLight: new THREE.Color("#d9e8ff") },
    boiled: { color: new THREE.Color("#964a17"), sheen: new THREE.Color("#e8ad66"), emissive: new THREE.Color("#260f03"), rimLight: new THREE.Color("#ffcf94") },
  };

  const milkMaterial = new THREE.MeshPhysicalMaterial({
    color: creamColors.classic.color.clone(),
    roughness: 0.06,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.035,
    reflectivity: 0.96,
    sheen: 0.25,
    sheenColor: creamColors.classic.sheen.clone(),
    emissive: creamColors.classic.emissive.clone(),
    emissiveIntensity: 0.18,
    envMapIntensity: 1.35,
  });

  const targetMilkColor = creamColors.classic.color.clone();
  const targetSheenColor = creamColors.classic.sheen.clone();
  const targetEmissiveColor = creamColors.classic.emissive.clone();
  const targetRimColor = creamColors.classic.rimLight.clone();

  // Root group for choreography + interactive spin
  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  const canTiltGroup = new THREE.Group();
  stageGroup.add(canTiltGroup);

  const canSpinGroup = new THREE.Group();
  canTiltGroup.add(canSpinGroup);

  // 1. Tinplate rolled body
  const bodyMesh = new THREE.Mesh(buildTinBodyGeometry(), tinMaterial);
  canSpinGroup.add(bodyMesh);

  // 2. Wrapped paper label (exact UV alignment)
  const labelMesh = new THREE.Mesh(buildCorrugatedLabelGeometry(), labelMaterial);
  canSpinGroup.add(labelMesh);

  // 3. Bottom stamped lid
  const bottomDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.955, 0.955, 0.02, 72), lidMaterial);
  bottomDisc.position.y = -CAN_HALF_H + 0.048;
  canSpinGroup.add(bottomDisc);

  // 4. Inner cavity wall (visible when opened!)
  const innerWall = new THREE.Mesh(new THREE.CylinderGeometry(0.935, 0.935, 0.34, 72, 1, true), innerTinMaterial);
  innerWall.position.y = CAN_HALF_H - 0.18;
  canSpinGroup.add(innerWall);

  // 5. Glossy undulating condensed milk pool inside can
  const poolGeo = new THREE.CircleGeometry(0.936, 72);
  poolGeo.rotateX(-Math.PI / 2);
  const poolMesh = new THREE.Mesh(poolGeo, milkMaterial);
  poolMesh.position.y = CAN_HALF_H - 0.145;
  canSpinGroup.add(poolMesh);

  // Raised sticky meniscus collar meeting the inner steel wall
  const meniscusGeo = new THREE.TorusGeometry(0.915, 0.042, 18, 72);
  meniscusGeo.rotateX(Math.PI / 2);
  const meniscus = new THREE.Mesh(meniscusGeo, milkMaterial);
  meniscus.position.y = CAN_HALF_H - 0.135;
  canSpinGroup.add(meniscus);

  // 6. Hinged Top Lid with Stamped Concentric Rings + Pull-Tab
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, CAN_HALF_H - 0.032, -0.925);
  canSpinGroup.add(lidPivot);

  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0, 0.925);
  lidPivot.add(lidGroup);

  const lidDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.94, 0.94, 0.028, 72), lidMaterial);
  lidGroup.add(lidDisc);

  // Scored tear-ring groove bead around lid perimeter
  const tearRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.84, 0.012, 10, 72),
    tinMaterial
  );
  tearRing.rotation.x = Math.PI / 2;
  tearRing.position.y = 0.016;
  lidGroup.add(tearRing);

  // Cream clinging delicately to underside of opened lid
  const lidCream = new THREE.Mesh(new THREE.CircleGeometry(0.76, 48), milkMaterial);
  lidCream.rotation.x = Math.PI / 2;
  lidCream.position.y = -0.0155;
  lidGroup.add(lidCream);

  // Rivet + Pull-Tab assembly
  const pullTabPivot = new THREE.Group();
  pullTabPivot.position.set(0, 0.032, 0.50);
  lidGroup.add(pullTabPivot);

  const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.056, 24), tinMaterial);
  rivet.position.set(0, -0.002, 0);
  pullTabPivot.add(rivet);

  const pullTab = new THREE.Mesh(buildPullTabGeometry(), tinMaterial);
  pullTab.position.set(0, 0.038, -0.04);
  pullTab.rotation.y = Math.PI; // ring points neatly back across lid center
  pullTabPivot.add(pullTab);

  // 7. Sculptural silky condensed milk ribbon draping out of open can
  // Origin anchored directly inside the milk pool so scaling unfurls cleanly from the surface
  const ribbonOrigin = new THREE.Vector3(0.02, CAN_HALF_H - 0.16, 0.02);
  const ribbonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.0, 0.0),
    new THREE.Vector3(0.16, 0.52, 0.26),
    new THREE.Vector3(0.66, 0.68, 0.70),
    new THREE.Vector3(1.22, 0.30, 0.86),
    new THREE.Vector3(1.36, -0.58, 0.60),
    new THREE.Vector3(1.04, -1.26, 0.96),
    new THREE.Vector3(0.43, -1.68, 1.22),
    new THREE.Vector3(-0.34, -1.94, 1.16),
  ]);
  const ribbonMesh = new THREE.Mesh(createTaperedRibbonGeometry(ribbonCurve, 128, 22), milkMaterial);
  ribbonMesh.position.copy(ribbonOrigin);
  ribbonMesh.scale.setScalar(0.001);
  ribbonMesh.visible = false;
  canSpinGroup.add(ribbonMesh);

  // 8. Soft studio contact shadow underneath
  const shadowGeo = new THREE.PlaneGeometry(4.2, 4.2);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.position.y = -CAN_HALF_H - 0.36;
  stageGroup.add(shadowPlane);

  // 9. Macro glossy floating pearls/droplets for TV-commercial depth
  const dropletsGroup = new THREE.Group();
  scene.add(dropletsGroup);
  const dropletGeo = new THREE.SphereGeometry(1, 20, 20);
  const droplets = [];
  const dropSpecs = [
    [-2.4, 1.25, -0.8, 0.11], [2.5, 0.95, -0.4, 0.085], [-1.9, -1.05, 0.9, 0.07],
    [2.1, -0.88, 0.6, 0.125], [0.95, 1.72, -1.1, 0.075], [-1.15, 1.65, -0.6, 0.06],
    [2.95, 0.15, -1.2, 0.095], [-2.9, 0.25, -1.4, 0.10], [1.65, -1.55, -0.9, 0.08],
    [-1.4, -1.5, -0.5, 0.09], [0.15, 1.95, -1.6, 0.055], [-2.2, 0.85, 0.5, 0.048],
    [1.4, 1.48, 0.7, 0.058], [0.55, -1.45, 0.85, 0.062],
  ];
  dropSpecs.forEach(([x, y, z, r], i) => {
    const m = new THREE.Mesh(dropletGeo, milkMaterial);
    m.position.set(x, y, z);
    m.scale.setScalar(r);
    dropletsGroup.add(m);
    droplets.push({ mesh: m, base: new THREE.Vector3(x, y, z), radius: r, phase: i * 0.9, speed: 0.6 + (i % 4) * 0.18 });
  });

  // State
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = {
    flavor: "classic",
    autoSpin: !reducedMotion,
    lidOverride: null,      // null = follow scroll; number 0..1 = manual
    ribbonVisible: true,
    presetRotY: null,
    presetRotX: null,
    presetRotZ: null,
    scrollTarget: 0,
    scrollSmooth: 0,
    userRotY: 0,
    userRotX: 0,
    velY: 0,
    velX: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    pointerX: 0,
    pointerY: 0,
    curPosX: 0,
    curPosY: 0,
    curPosZ: 0,
    curScale: 1,
    curRotX: 0.14,
    curRotY: 0.06,
    curRotZ: -0.06,
    curLid: 0,
    curRibbon: 0,
    curCamZ: 5.55,
    curCamY: 0.18,
    pausedHidden: false,
    firstFrameSent: false,
    flavorFlash: 0,
  };

  // Drag-to-spin (supports mouse + horizontal touch while leaving vertical scroll smooth on mobile)
  let pointerId = null;
  let dragMoved = false;

  const onPointerDown = (e) => {
    if (e.target !== canvas) return;
    pointerId = e.pointerId;
    state.dragging = true;
    dragMoved = false;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    state.presetRotY = null;
    state.presetRotX = null;
    state.presetRotZ = null;
    stageWrap.classList.add("is-dragging");
  };

  const onPointerMove = (e) => {
    // Subtle studio light parallax on hover
    state.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    state.pointerY = (e.clientY / window.innerHeight) * 2 - 1;

    if (!state.dragging || e.pointerId !== pointerId) return;
    const dx = e.clientX - state.lastX;
    const dy = e.clientY - state.lastY;
    state.lastX = e.clientX;
    state.lastY = e.clientY;

    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) dragMoved = true;
    state.userRotY += dx * 0.0105;
    state.userRotX = clamp(state.userRotX + dy * 0.0055, -0.55, 0.72);
    state.velY = dx * 0.0105;
    state.velX = dy * 0.004;
    if (dragMoved && onInteract) onInteract();
  };

  const onPointerUp = (e) => {
    if (e.pointerId !== pointerId) return;
    state.dragging = false;
    pointerId = null;
    stageWrap.classList.remove("is-dragging");
  };

  stageWrap.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerup", onPointerUp, { passive: true });
  window.addEventListener("pointercancel", onPointerUp, { passive: true });

  // Resize observer
  const handleResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
  };
  window.addEventListener("resize", handleResize);

  // Pause rendering when tab hidden
  const handleVisibility = () => {
    state.pausedHidden = document.hidden;
  };
  document.addEventListener("visibilitychange", handleVisibility);

  // WebGL context loss fallback
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    fallbackEl.hidden = false;
  });

  function computeScrollTarget() {
    const sections = Array.from(document.querySelectorAll(".chapter"));
    if (!sections.length) return 0;
    const vh = window.innerHeight;
    const center = window.scrollY + vh * 0.5;
    let totalProgress = 0;
    for (let i = 0; i < sections.length - 1; i++) {
      const a = sections[i].offsetTop + sections[i].offsetHeight * 0.5;
      const b = sections[i + 1].offsetTop + sections[i + 1].offsetHeight * 0.5;
      if (center >= a && center <= b) {
        totalProgress = i + (center - a) / Math.max(1, b - a);
        return clamp(totalProgress, 0, CHAPTER_KEYS.length - 1);
      }
    }
    if (center > sections[sections.length - 1].offsetTop + sections[sections.length - 1].offsetHeight * 0.5) {
      return CHAPTER_KEYS.length - 1;
    }
    return 0;
  }

  function updateScroll() {
    state.scrollTarget = computeScrollTarget();
  }
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  let rafId = 0;
  let lastTime = performance.now();
  let elapsed = 0;
  let lastSyncedLidBucket = -1;

  function sampleKeyframes(progress) {
    const idx = Math.floor(progress);
    const nextIdx = Math.min(CHAPTER_KEYS.length - 1, idx + 1);
    const f = smoothstep(progress - idx);
    const a = CHAPTER_KEYS[idx];
    const b = CHAPTER_KEYS[nextIdx];
    const isNarrow = window.innerWidth <= 1024;
    const isMobile = window.innerWidth <= 720;

    // Responsive X offset collapse on tablets/phones so can sits cleanly centered above editorial card
    const xMult = isMobile ? 0.0 : isNarrow ? 0.48 : 1.0;
    const mobileLift = isMobile && idx >= 1 && idx <= 3 ? 0.72 : 0;
    const mobileScale = isMobile ? 0.78 : isNarrow ? 0.88 : 1.0;

    return {
      posX: lerp(a.posX, b.posX, f) * xMult,
      posY: lerp(a.posY, b.posY, f) + mobileLift,
      posZ: lerp(a.posZ, b.posZ, f),
      scale: lerp(a.scale, b.scale, f) * mobileScale,
      rotX: lerp(a.rotX, b.rotX, f),
      rotY: lerp(a.rotY, b.rotY, f),
      rotZ: lerp(a.rotZ, b.rotZ, f),
      lid: lerp(a.lid, b.lid, f),
      ribbon: lerp(a.ribbon, b.ribbon, f),
      camZ: lerp(a.camZ, b.camZ, f) + (isMobile ? 0.95 : 0),
      camY: lerp(a.camY, b.camY, f),
    };
  }

  function animate(now) {
    rafId = requestAnimationFrame(animate);
    if (state.pausedHidden) return;

    const dt = Math.min(0.05, (now - lastTime) * 0.001);
    lastTime = now;
    elapsed += dt;

    // Smooth scroll interpolation
    state.scrollSmooth = lerp(state.scrollSmooth, state.scrollTarget, 1 - Math.exp(-7.5 * dt));
    const k = sampleKeyframes(state.scrollSmooth);

    // Inertia & optional gentle studio auto-spin
    if (!state.dragging) {
      state.userRotY += state.velY;
      state.userRotX = clamp(state.userRotX + state.velX, -0.55, 0.72);
      state.velY *= Math.exp(-4.8 * dt);
      state.velX *= Math.exp(-5.4 * dt);

      if (state.autoSpin && state.scrollSmooth < 0.55 && state.presetRotY === null) {
        state.userRotY += dt * 0.24;
      }
      // Subtle relax of vertical drag tilt when user scrolls through chapters
      if (state.scrollSmooth >= 0.8 && state.presetRotX === null) {
        state.userRotX = lerp(state.userRotX, 0, 1 - Math.exp(-2.2 * dt));
      }
    }

    const desiredLid = state.lidOverride !== null ? state.lidOverride : k.lid;
    const desiredRibbon = state.ribbonVisible ? Math.max(k.ribbon, desiredLid > 0.55 ? (desiredLid - 0.55) / 0.45 : 0) : 0;

    if (onLidSync && state.lidOverride === null) {
      const bucket = Math.round(desiredLid * 20);
      if (bucket !== lastSyncedLidBucket) {
        lastSyncedLidBucket = bucket;
        onLidSync(desiredLid);
      }
    }

    const damp = 1 - Math.exp(-6.8 * dt);
    state.curPosX = lerp(state.curPosX, k.posX, damp);
    state.curPosY = lerp(state.curPosY, k.posY, damp);
    state.curPosZ = lerp(state.curPosZ, k.posZ, damp);
    state.curScale = lerp(state.curScale, k.scale, damp);
    state.curLid = lerp(state.curLid, desiredLid, 1 - Math.exp(-5.5 * dt));
    state.curRibbon = lerp(state.curRibbon, desiredRibbon, 1 - Math.exp(-5.0 * dt));
    state.curCamZ = lerp(state.curCamZ, k.camZ, damp);
    state.curCamY = lerp(state.curCamY, k.camY, damp);

    const targetRotX = state.presetRotX !== null ? state.presetRotX : k.rotX;
    const targetRotY = state.presetRotY !== null ? state.presetRotY : k.rotY;
    const targetRotZ = state.presetRotZ !== null ? state.presetRotZ : k.rotZ;

    state.curRotX = lerp(state.curRotX, targetRotX, damp);
    state.curRotY = lerp(state.curRotY, targetRotY, damp);
    state.curRotZ = lerp(state.curRotZ, targetRotZ, damp);

    // Subtle flavor swap spin flourish
    if (state.flavorFlash > 0.001) {
      state.flavorFlash *= Math.exp(-4.2 * dt);
    }

    // Float breathing motion (disabled under prefers-reduced-motion)
    const bob = reducedMotion ? 0 : Math.sin(elapsed * 1.15) * 0.055;
    stageGroup.position.set(state.curPosX, state.curPosY + bob, state.curPosZ);
    stageGroup.scale.setScalar(state.curScale);

    canTiltGroup.rotation.x = state.curRotX + state.userRotX - state.pointerY * (reducedMotion ? 0 : 0.045);
    canTiltGroup.rotation.z = state.curRotZ + state.pointerX * (reducedMotion ? 0 : 0.03);
    canSpinGroup.rotation.y = state.curRotY + state.userRotY + state.flavorFlash * 0.45;

    // Two-stage lid opening: first pull-tab ring snaps UP (+X), then embossed lid peels BACK (-X)!
    const tabPhase = clamp(state.curLid / 0.28, 0, 1);
    const lidPhase = clamp((state.curLid - 0.16) / 0.84, 0, 1);
    pullTabPivot.rotation.x = smoothstep(tabPhase) * 0.95;
    lidPivot.rotation.x = -smoothstep(lidPhase) * 1.66;

    // Ribbon reveal scaling + subtle glossy drift
    if (state.curRibbon > 0.015) {
      ribbonMesh.visible = true;
      const rs = smoothstep(clamp(state.curRibbon, 0, 1));
      ribbonMesh.scale.set(rs, rs, rs);
      ribbonMesh.rotation.y = reducedMotion ? 0 : Math.sin(elapsed * 0.85) * 0.04;
    } else {
      ribbonMesh.visible = false;
    }

    // Soft floating studio contact shadow responds to lift & tilt
    shadowPlane.position.y = -CAN_HALF_H - 0.36 - bob * 0.55;
    shadowMat.opacity = clamp(0.68 - bob * 1.4 - state.curPosZ * 0.04, 0.22, 0.72);
    shadowPlane.scale.setScalar(1.0 + Math.abs(canTiltGroup.rotation.x) * 0.25);

    // Smooth camera & studio highlight glide
    camera.position.set(state.pointerX * (reducedMotion ? 0 : 0.18), state.curCamY, state.curCamZ);
    camera.lookAt(state.curPosX * 0.18, state.curPosY * 0.32, 0);

    kickerLight.position.x = -2.4 + Math.sin(elapsed * 0.45) * 1.4 + state.pointerX * 1.6;
    kickerLight.position.y = 2.6 - state.pointerY * 0.8;

    // Smooth flavor color transitions (cream vs caramel)
    const cLerp = 1 - Math.exp(-4.5 * dt);
    milkMaterial.color.lerp(targetMilkColor, cLerp);
    milkMaterial.sheenColor.lerp(targetSheenColor, cLerp);
    milkMaterial.emissive.lerp(targetEmissiveColor, cLerp);
    fillLight.color.lerp(targetRimColor, cLerp);

    // Floating commercial macro droplets
    dropletsGroup.visible = state.scrollSmooth < 4.85;
    const dropPresence = 0.65 + state.curRibbon * 0.55;
    for (const d of droplets) {
      const floatY = reducedMotion ? 0 : Math.sin(elapsed * d.speed + d.phase) * 0.18;
      const driftX = reducedMotion ? 0 : Math.cos(elapsed * d.speed * 0.7 + d.phase) * 0.08;
      d.mesh.position.set(
        d.base.x + driftX - state.pointerX * 0.14 * (d.base.z + 1.5),
        d.base.y + floatY + state.pointerY * 0.09,
        d.base.z
      );
      d.mesh.scale.setScalar(d.radius * dropPresence);
    }

    renderer.render(scene, camera);

    if (!state.firstFrameSent) {
      state.firstFrameSent = true;
      if (onFirstFrame) onFirstFrame();
    }
  }

  rafId = requestAnimationFrame(animate);

  return {
    setFlavor(flavor) {
      if (flavor !== "classic" && flavor !== "boiled") return;
      state.flavor = flavor;
      labelMaterial.map = flavor === "boiled" ? labelTexBoiled : labelTexClassic;
      labelMaterial.needsUpdate = true;
      const target = creamColors[flavor];
      targetMilkColor.copy(target.color);
      targetSheenColor.copy(target.sheen);
      targetEmissiveColor.copy(target.emissive);
      targetRimColor.copy(target.rimLight);
      state.flavorFlash = 1.0;
    },
    setLid(value) {
      state.lidOverride = value === null ? null : clamp(value, 0, 1);
    },
    getLid() {
      return state.lidOverride !== null ? state.lidOverride : state.curLid;
    },
    setRibbonVisible(visible) {
      state.ribbonVisible = Boolean(visible);
    },
    setAutoSpin(active) {
      state.autoSpin = Boolean(active);
    },
    setPreset(name) {
      const p = PRESETS[name];
      if (!p) return;
      state.presetRotX = p.rotX;
      state.presetRotY = p.rotY;
      state.presetRotZ = p.rotZ;
      state.userRotX = 0;
      state.userRotY = 0;
      if (p.lid !== null) state.lidOverride = p.lid;
    },
    resetView() {
      state.presetRotX = null;
      state.presetRotY = null;
      state.presetRotZ = null;
      state.userRotX = 0;
      state.userRotY = 0;
      state.velX = 0;
      state.velY = 0;
      state.lidOverride = null;
    },
    dispose() {
      cancelAnimationFrame(rafId);
      stageWrap.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", updateScroll);
      document.removeEventListener("visibilitychange", handleVisibility);
      renderer.dispose();
      envMap.dispose();
    },
  };
}
