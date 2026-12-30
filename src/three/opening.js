import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { gsap } from 'gsap';
import { paperSheet, ridge, linen, satin, contactShadow, loadImage, drawCover, cardNormal } from './paper.js';
import { heroCanvas } from './cardTexture.js';
import { makeSeal } from './seal.js';

/* The opening, as one continuous piece of physical motion.

   A cotton-paper envelope lies on linen, tied with a silk ribbon and sealed
   with pearl wax. Tap: one tail of the bow is pulled, the loops slip through
   the knot and the whole ribbon is drawn around the envelope and away. The
   flap peels open (bending like paper, the seal going with it) to show the
   painted liner. The card slides out, bowing over the open flap, and rises
   to meet the camera, which settles straight above it. The card's face is a
   painting of the page's first screen, so when it fills the screen the real
   page is already there, identical, and nothing animates a second time.

   World units: the envelope is 1 wide; z is up from the table. */

const deg = THREE.MathUtils.degToRad;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ss = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

export function createOpening(host, { onOpen, onGone, debug } = {}) {
  const vw = host.clientWidth, vh = host.clientHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const small = Math.min(vw, vh) < 600;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!debug });
  renderer.setPixelRatio(dpr);
  renderer.setSize(vw, vh);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.setClearColor('#DCD2C2');
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.92;
  host.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';

  // soft fall-off of the light toward the corners, like a single window
  const vig = document.createElement('div');
  vig.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 85% at 46% 44%,rgba(40,28,14,0) 48%,rgba(40,28,14,.2) 100%)';
  host.appendChild(vig);
  const dof = document.createElement('div');
  const m = 'linear-gradient(180deg,#000 0%,rgba(0,0,0,.55) 14%,transparent 30%,transparent 70%,rgba(0,0,0,.6) 86%,#000 100%)';
  dof.style.cssText = `position:absolute;inset:0;pointer-events:none;-webkit-backdrop-filter:blur(3.5px);backdrop-filter:blur(3.5px);-webkit-mask:${m};mask:${m}`;
  host.appendChild(dof);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.32;

  /* ---------------- dimensions ---------------- */
  const aspect = vw / vh;
  const Wc = 0.92, Hc = Wc / aspect;           // card = the screen's shape
  const W = 1, H = Hc + 0.07;                   // envelope
  const fd = Math.min(0.5, H * 0.42);           // flap depth
  const nd = fd * 0.6;                          // pocket V-notch depth
  const zPocket = 0.006, zHinge = 0.0012, zWrap = 0.0068 - 0.0012, zR = 0.0098, zBack = -0.0022, zTable = -0.0036;
  const yb = H / 2 - fd * 0.5;                  // ribbon band / knot height
  const cardY0 = -0.012, cardZ0 = 0.0036;
  const cardYOut = H / 2 + Hc / 2 + 0.03;       // centre once fully out
  const fov = 30;
  const tanH = Math.tan(deg(fov / 2));
  const cardZF = 0.42;                          // lifted height
  const camDF = (Hc / 2) / tanH;                // distance at which the card fills the screen

  /* ---------------- placement ----------------
     Nothing on a real table is perfectly square to the camera: the envelope
     lies a few degrees turned and a touch off centre. The card straightens
     as it lifts, so the page still lands square. */
  const rz = aspect < 1 ? deg(-2.4) : deg(-2);
  const rig = new THREE.Group(); rig.rotation.z = rz; rig.position.set(0.006, 0, 0);
  scene.add(rig);
  const cR = Math.cos(rz), sR = Math.sin(rz);
  const PF = new THREE.Vector3(-sR * cardYOut + rig.position.x, cR * cardYOut, cardZF); // card centre at the end, world

  /* ---------------- lights ---------------- */
  scene.add(new THREE.HemisphereLight('#FFF8EE', '#B49A74', 0.55));
  const key = new THREE.DirectionalLight('#FFF1DE', 2.2);
  key.position.set(-2.6, 1.3, 2.3);
  key.target.position.set(0, 0.4, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  const sc = key.shadow.camera; sc.left = -2.2; sc.right = 2.2; sc.top = 3.6; sc.bottom = -2.4; sc.near = 0.5; sc.far = 9;
  key.shadow.intensity = 0.52; key.shadow.bias = -0.00015; key.shadow.normalBias = 0.001; key.shadow.radius = 9; key.shadow.blurSamples = 16;
  scene.add(key, key.target);

  /* ---------------- table ---------------- */
  const ln = linen();
  const table = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: ln.map, normalMap: ln.normalMap, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.95 }));
  table.position.z = zTable; table.receiveShadow = true; scene.add(table);
  const cs = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.36, H * 1.2), new THREE.MeshBasicMaterial({ map: contactShadow(W, H), transparent: true, depthWrite: false }));
  cs.position.set(0.012, -0.012, zTable + 0.0004); rig.add(cs);

  /* ---------------- paper ---------------- */
  const ivory = '#F2EBDD';
  const gold = new THREE.MeshStandardMaterial({ color: '#96773F', metalness: 0.62, roughness: 0.36, envMapIntensity: 1.8, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });

  // pocket (front of the envelope, below the flap) with the bottom flap's
  // ogee overlap in blind emboss and the guest line in gold foil
  const pocketTex = paperSheet(W, H, small ? 760 : 1024, ivory, ({ alb, hgt, foil, px }) => {
    const X = (x) => (x + W / 2) * px, Y = (y) => (H / 2 - y) * px;
    const apex = -H / 2 + Math.min(0.62, H * (aspect < 1 ? 0.3 : 0.16));
    const arch = (c) => {
      c.beginPath(); c.moveTo(X(-W / 2 - 0.01), Y(-H / 2 + 0.02));
      c.bezierCurveTo(X(-W / 2 + 0.18), Y(apex - 0.2), X(-0.17), Y(apex - 0.1), X(-0.06), Y(apex - 0.03));
      c.quadraticCurveTo(X(-0.015), Y(apex), X(0), Y(apex + 0.03));
      c.quadraticCurveTo(X(0.015), Y(apex), X(0.06), Y(apex - 0.03));
      c.bezierCurveTo(X(0.17), Y(apex - 0.1), X(W / 2 - 0.18), Y(apex - 0.2), X(W / 2 + 0.01), Y(-H / 2 + 0.02));
    };
    // paper edges catch a little less light than the face
    alb.save(); alb.strokeStyle = 'rgba(120,96,64,.16)'; alb.lineWidth = 0.006 * px; alb.shadowColor = 'rgba(120,96,64,.25)'; alb.shadowBlur = 0.008 * px;
    alb.strokeRect(0, 0, W * px, H * px); alb.restore();
    // overlapping bottom flap: raised plateau with a soft edge
    hgt.save(); arch(hgt); hgt.lineTo(X(W / 2 + 0.01), Y(-H / 2 - 0.02)); hgt.lineTo(X(-W / 2 - 0.01), Y(-H / 2 - 0.02)); hgt.closePath();
    hgt.shadowColor = 'rgba(255,255,255,.35)'; hgt.shadowBlur = 0.006 * px; hgt.fillStyle = 'rgba(255,255,255,.35)'; hgt.fill(); hgt.restore();
    alb.save(); arch(alb); alb.strokeStyle = 'rgba(120,92,58,.16)'; alb.lineWidth = 0.0025 * px; alb.stroke(); alb.restore();
    alb.save(); arch(alb); alb.lineTo(X(W / 2), Y(-H / 2)); alb.lineTo(X(-W / 2), Y(-H / 2)); alb.closePath(); alb.fillStyle = 'rgba(255,253,248,.18)'; alb.fill(); alb.restore();
    // side seams under the V
    hgt.save(); hgt.strokeStyle = 'rgba(0,0,0,.12)'; hgt.lineWidth = 0.004 * px;
    hgt.beginPath(); hgt.moveTo(X(-W / 2), Y(H / 2)); hgt.lineTo(X(0), Y(H / 2 - nd)); hgt.lineTo(X(W / 2), Y(H / 2)); hgt.stroke(); hgt.restore();
    // guest line, foil-stamped (pressed slightly into the paper)
    // guest line sits in the open field between the seal and the bottom flap
    const top = H / 2 - fd - 0.12, bot = apex + 0.03;
    const fs = Math.min(0.112, (top - bot) * 0.44) * px, gy = Y((top + bot) / 2 + 0.01);
    { // addressed by hand, in sepia ink
      const c = alb; c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `italic 500 ${fs}px "Cormorant Garamond", serif`;
      const tw = c.measureText('For you & your family').width, maxW = 0.74 * W * px;
      if (tw > maxW) c.font = `italic 500 ${fs * maxW / tw}px "Cormorant Garamond", serif`;
      c.fillStyle = 'rgba(74,54,34,.9)';
      c.fillText('For you & your family', X(0), gy);
      c.restore();
    }
  });
  const pocketMat = new THREE.MeshStandardMaterial({ map: pocketTex.map, normalMap: pocketTex.normalMap, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 0.88 });
  const edgeMat = new THREE.MeshStandardMaterial({ color: '#E9E0CF', roughness: 0.9 });

  const shape = new THREE.Shape();
  shape.moveTo(-W / 2, -H / 2); shape.lineTo(W / 2, -H / 2); shape.lineTo(W / 2, H / 2);
  shape.lineTo(0.03, H / 2 - nd + 0.012); shape.quadraticCurveTo(0, H / 2 - nd - 0.004, -0.03, H / 2 - nd + 0.012);
  shape.lineTo(-W / 2, H / 2); shape.closePath();
  const pocketGeo = new THREE.ExtrudeGeometry(shape, { depth: zPocket - 0.0025, bevelEnabled: false, curveSegments: 8 });
  pocketGeo.translate(0, 0, 0.0025);
  { const p = pocketGeo.attributes.position, uv = pocketGeo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + W / 2) / W, (p.getY(i) + H / 2) / H); uv.needsUpdate = true; }
  const pocket = new THREE.Mesh(pocketGeo, [pocketMat, edgeMat]);
  pocket.castShadow = true; pocket.receiveShadow = true;
  const pocketFoil = new THREE.Mesh(pocketGeo, [gold.clone(), new THREE.MeshBasicMaterial({ visible: false })]);
  pocketFoil.material[0].alphaMap = pocketTex.foilMap;

  // envelope body (back panel) with the painted liner on its inside
  const linerC = document.createElement('canvas');
  const baseGeo = new THREE.BoxGeometry(W, H, 0.0025); baseGeo.translate(0, 0, 0.00125);
  const linerMat = new THREE.MeshStandardMaterial({ color: '#EFE6D6', roughness: 0.85 });
  const base = new THREE.Mesh(baseGeo, [edgeMat, edgeMat, edgeMat, edgeMat, linerMat, edgeMat]);
  base.receiveShadow = true;

  const env = new THREE.Group();
  env.add(base, pocket, pocketFoil);
  rig.add(env);

  /* ---------------- flap (bendable) ---------------- */
  const flapTex = paperSheet(W, fd, small ? 640 : 900, ivory, ({ alb, hgt, foil, px }) => {
    const X = (x) => (x + W / 2) * px, Y = (r) => r * px;
    const v = (c, inset) => { // V edge path, inset perpendicular to the edges
      const k = Math.hypot(W / 2, fd) / (W / 2);
      c.beginPath(); c.moveTo(X(-W / 2 + inset * k * 0.5), Y(0.002)); c.lineTo(X(0), Y(fd - inset * k)); c.lineTo(X(W / 2 - inset * k * 0.5), Y(0.002));
    };
    ridge(hgt, (c) => v(c, 0.03), 0.0028 * px, 0.55);
    ridge(hgt, (c) => v(c, 0.041), 0.0016 * px, 0.4);
    alb.save(); v(alb, 0.03); alb.strokeStyle = 'rgba(255,253,247,.5)'; alb.lineWidth = 0.002 * px; alb.stroke(); alb.restore();
    foil.save(); v(foil, 0.0045); foil.strokeStyle = '#fff'; foil.lineWidth = 0.0055 * px; foil.lineJoin = 'round'; foil.stroke(); foil.restore();
  });
  const R = 26, C = 22;
  const flapGeo = new THREE.BufferGeometry();
  const fpos = new Float32Array((R + 1) * (C + 1) * 3), fuv = new Float32Array((R + 1) * (C + 1) * 2), fidx = [];
  const fx = new Float32Array((R + 1) * (C + 1));
  for (let i = 0; i <= R; i++) {
    const r = fd * i / R, hw = (W / 2) * (1 - r / fd) + (i === R ? 0.0005 : 0);
    for (let j = 0; j <= C; j++) {
      const k = i * (C + 1) + j, x = -hw + 2 * hw * j / C;
      fx[k] = x; fuv[k * 2] = (x + W / 2) / W; fuv[k * 2 + 1] = 1 - r / fd;
      if (i < R && j < C) { const a = k, b = k + 1, c = k + C + 1, d = c + 1; fidx.push(a, c, b, b, c, d); }
    }
  }
  flapGeo.setAttribute('position', new THREE.BufferAttribute(fpos, 3));
  flapGeo.setAttribute('uv', new THREE.BufferAttribute(fuv, 2));
  flapGeo.setIndex(fidx);
  const flapFront = new THREE.MeshStandardMaterial({ map: flapTex.map, normalMap: flapTex.normalMap, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.86, side: THREE.FrontSide, shadowSide: THREE.DoubleSide });
  const flapLiner = new THREE.MeshStandardMaterial({ color: '#EFE6D6', roughness: 0.8, side: THREE.BackSide, shadowSide: THREE.DoubleSide });
  const flapGold = gold.clone(); flapGold.alphaMap = flapTex.foilMap;
  const flapA = new THREE.Mesh(flapGeo, flapFront), flapB = new THREE.Mesh(flapGeo, flapLiner), flapC = new THREE.Mesh(flapGeo, flapGold);
  flapA.castShadow = flapB.castShadow = true; flapA.receiveShadow = flapB.receiveShadow = true;
  rig.add(flapA, flapB, flapC);

  // paint the liners (flap inside + envelope inside) once the painting is in
  loadImage('art/rx-liner.webp').then((img) => {
    const lw = small ? 640 : 900;
    const lc = document.createElement('canvas'); lc.width = lw; lc.height = Math.round(lw * fd / W);
    const x = lc.getContext('2d'), px = lw / W;
    x.fillStyle = ivory; x.fillRect(0, 0, lc.width, lc.height);
    const ins = 0.045, k = Math.hypot(W / 2, fd) / (W / 2);
    x.save(); x.beginPath(); x.moveTo(ins * k * px * 0.5, 0); x.lineTo(lw / 2, (fd - ins * k) * px); x.lineTo(lw - ins * k * px * 0.5, 0); x.closePath(); x.clip();
    drawCover(x, img, 0, 0, lw, lc.height, 0.5, 0.3); x.restore();
    x.strokeStyle = 'rgba(184,150,96,.9)'; x.lineWidth = 0.003 * px; x.beginPath(); x.moveTo(ins * k * px * 0.5, 0); x.lineTo(lw / 2, (fd - ins * k) * px); x.lineTo(lw - ins * k * px * 0.5, 0); x.stroke();
    // flap's back faces are seen mirrored left-right; mirror the art so it reads correctly
    const m = document.createElement('canvas'); m.width = lc.width; m.height = lc.height;
    const mx = m.getContext('2d'); mx.translate(lc.width, 0); mx.scale(-1, 1); mx.drawImage(lc, 0, 0);
    const t1 = new THREE.CanvasTexture(m); t1.colorSpace = THREE.SRGBColorSpace; t1.anisotropy = 8;
    flapLiner.map = t1; flapLiner.color.set('#ffffff'); flapLiner.needsUpdate = true;
    linerC.width = small ? 640 : 900; linerC.height = Math.round(linerC.width * H / W);
    const y = linerC.getContext('2d'); y.fillStyle = ivory; y.fillRect(0, 0, linerC.width, linerC.height);
    const p2 = linerC.width / W, i2 = 0.03 * p2;
    drawCover(y, img, i2, i2, linerC.width - 2 * i2, linerC.height - 2 * i2, 0.5, 0.35);
    const t2 = new THREE.CanvasTexture(linerC); t2.colorSpace = THREE.SRGBColorSpace;
    linerMat.map = t2; linerMat.color.set('#e8e0d2'); linerMat.needsUpdate = true;
  }).catch(() => {});

  const flapRow = (r, theta, curl) => { // position offset (y,z) and angle at distance r from the hinge
    const k = -curl / fd, phi = theta + k * r;
    if (Math.abs(k) < 1e-5) return [-r * Math.cos(theta), r * Math.sin(theta), phi];
    return [-(Math.sin(phi) - Math.sin(theta)) / k, (Math.cos(theta) - Math.cos(phi)) / k, phi];
  };
  const S = { flap: 0 };
  const flapMax = deg(176);
  function updateFlap() {
    const prog = S.flap, theta = flapMax * prog;
    const curl = deg(7) * prog + deg(28) * Math.sin(Math.PI * prog);
    const wrap = zWrap * (1 - ss(0, 0.35, prog)); // the fold wraps over the envelope's thickness when closed
    for (let i = 0; i <= R; i++) {
      const [dy, dz] = flapRow(fd * i / R, theta, curl);
      for (let j = 0; j <= C; j++) { const k = i * (C + 1) + j; fpos[k * 3] = fx[k]; fpos[k * 3 + 1] = H / 2 + dy; fpos[k * 3 + 2] = zHinge + wrap + dz; }
    }
    flapGeo.attributes.position.needsUpdate = true;
    flapGeo.computeVertexNormals();
    flapGeo.computeBoundingSphere();
    // the seal rides on the flap tip
    const rs = fd - 0.03, [dy, dz, phi] = flapRow(rs, theta, curl);
    seal.position.set(0, H / 2 + dy + Math.sin(phi) * 0.0018, zHinge + wrap + dz + Math.cos(phi) * 0.0018);
    seal.rotation.set(-phi, 0, 0);
  }

  /* ---------------- wax seal ---------------- */
  // poured gold wax seal holding the flap's point to the pocket; it rides with the flap
  const seal = new THREE.Group();
  const sealMesh = makeSeal(0.29, 0.009);
  sealMesh.position.z = 0.0004;
  seal.add(sealMesh); rig.add(seal);
  updateFlap();

  /* ---------------- card ---------------- */
  const CX = 18, CY = Math.max(24, Math.round(18 * Hc / Wc));
  const cardGeo = new THREE.PlaneGeometry(Wc, Hc, CX, CY);
  const cbase = cardGeo.attributes.position.array.slice();
  // printed card stock: matte face with cotton fibres that catch raking light
  const cNrm = cardNormal(); cNrm.repeat.set(Wc * 5, Hc * 5);
  const cardLit = new THREE.MeshStandardMaterial({ color: '#F7F1E6', roughness: 0.82, normalMap: cNrm, normalScale: new THREE.Vector2(0.09, 0.09), side: THREE.DoubleSide, shadowSide: THREE.DoubleSide, envMapIntensity: 0.5 });
  const cardFlat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, depthFunc: THREE.LessEqualDepth, toneMapped: false });
  const card = new THREE.Mesh(cardGeo, cardLit), cardTop = new THREE.Mesh(cardGeo, cardFlat);
  card.castShadow = true; card.receiveShadow = true; cardTop.renderOrder = 2;
  rig.add(card, cardTop);
  // the card's thickness, gilded on its edges like a fine invitation; it follows the bend
  const CT = 0.0065;
  const ring = [];
  for (let i = 0; i <= CX; i++) ring.push(i);                                   // top row
  for (let j = 1; j <= CY; j++) ring.push(j * (CX + 1) + CX);                   // right side
  for (let i = CX - 1; i >= 0; i--) ring.push(CY * (CX + 1) + i);               // bottom row
  for (let j = CY - 1; j >= 1; j--) ring.push(j * (CX + 1));                    // left side
  ring.push(0);
  const edgeGeo = new THREE.BufferGeometry();
  const ePos = new Float32Array(ring.length * 2 * 3), eIdx = [];
  for (let k = 0; k < ring.length - 1; k++) { const a = k * 2, b = a + 1, c = a + 2, d = a + 3; eIdx.push(a, b, c, c, b, d); }
  edgeGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3)); edgeGeo.setIndex(eIdx);
  const edge = new THREE.Mesh(edgeGeo, new THREE.MeshStandardMaterial({ color: '#C2A066', metalness: 0.85, roughness: 0.32, envMapIntensity: 1.6, side: THREE.DoubleSide }));
  edge.castShadow = true; edge.frustumCulled = false;
  rig.add(edge);
  function updateEdge() {
    const p = cardGeo.attributes.position.array, n = cardGeo.attributes.normal.array, fade = 1 - ss(0.82, 1, S.lift);
    ring.forEach((vi, k) => {
      const o = vi * 3, t = CT * fade;
      ePos[k * 6] = p[o]; ePos[k * 6 + 1] = p[o + 1]; ePos[k * 6 + 2] = p[o + 2];
      ePos[k * 6 + 3] = p[o] - n[o] * t; ePos[k * 6 + 4] = p[o + 1] - n[o + 1] * t; ePos[k * 6 + 5] = p[o + 2] - n[o + 2] * t;
    });
    edgeGeo.attributes.position.needsUpdate = true; edgeGeo.computeVertexNormals(); edgeGeo.computeBoundingSphere();
    edge.visible = fade > 0.001;
  }
  // The card is a picture of the page's first screen. It is painted once early
  // (so the card shows something while the guest looks at the envelope) and
  // painted again when the seal is pressed, when every font has settled, so it
  // always matches the page it turns into.
  const paintCard = () => heroCanvas(vw, vh, dpr).then((c) => {
    const old = cardLit.map;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
    cardLit.map = t; cardLit.color.set('#ffffff'); cardLit.needsUpdate = true;
    cardFlat.map = t; cardFlat.needsUpdate = true;
    if (old && old !== t) old.dispose();
  }).catch(() => {});
  let cardReady = paintCard();
  S.slide = 0; S.lift = 0;
  function updateCard() {
    const p = cardGeo.attributes.position.array;
    const cy = THREE.MathUtils.lerp(cardY0, cardYOut, S.slide);
    const lift = S.lift, mouth = H / 2 + 0.004, bendA = deg(15) * (1 - lift) * ss(0, 0.12, S.slide);
    const zl = THREE.MathUtils.lerp(cardZ0, cardZF, lift);
    for (let i = 0; i < p.length; i += 3) {
      const x = cbase[i], v = cbase[i + 1];
      const fxl = x * cR + v * sR, fyl = cardYOut - x * sR + v * cR; // final pose, in the rig's frame
      let y = cy + v, z = cardZ0;
      const s = y - mouth;
      if (s > 0 && bendA > 0) { // bows up over the open flap, rounding into the bend
        const r0 = 0.12;
        z += Math.tan(bendA) * (s < r0 ? s * s / (2 * r0) : s - r0 / 2);
      }
      // lift: blend toward the flat final pose
      p[i] = THREE.MathUtils.lerp(x, fxl, lift); p[i + 1] = THREE.MathUtils.lerp(y, fyl, lift); p[i + 2] = THREE.MathUtils.lerp(z, zl, lift);
    }
    cardGeo.attributes.position.needsUpdate = true;
    cardGeo.computeVertexNormals();
    cardGeo.computeBoundingSphere();
    updateEdge();
  }
  updateCard();

  /* ---------------- ribbon ---------------- */
  const satinTex = satin();
  const silk = new THREE.MeshPhysicalMaterial({ map: satinTex, color: '#ffffff', roughness: 0.3, sheen: 0.7, sheenRoughness: 0.28, sheenColor: '#FFF4E0', anisotropy: 0.85, clearcoat: 0.12, clearcoatRoughness: 0.5, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide, envMapIntensity: 1.3 });
  const RW = 0.082;          // band width
  const LW = 0.078;          // loop width

  // Strip mesh along a list of centre points with per-point width direction.
  function strip(n) {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array((n + 1) * 3 * 3), uv = new Float32Array((n + 1) * 3 * 2), idx = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j, b = a + 1, c = a + 3, d = c + 1; idx.push(a, c, b, b, c, d); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new THREE.Mesh(g, silk); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
    m.userData.n = n;
    return m;
  }
  const _t = new THREE.Vector3(), _n = new THREE.Vector3();
  function setStrip(m, pts, wd, width, uOff = 0, notch = 0, crown = 0.0012) {
    const g = m.geometry, pos = g.attributes.position.array, uv = g.attributes.uv.array, n = m.userData.n;
    let acc = 0;
    for (let i = 0; i <= n; i++) {
      const p = pts[i], w = wd[i], ww = (typeof width === 'function' ? width(i / n) : width) / 2;
      if (i) acc += p.distanceTo(pts[i - 1]);
      _t.subVectors(pts[Math.min(n, i + 1)], pts[Math.max(0, i - 1)]);
      _n.crossVectors(_t, w); if (_n.lengthSq() > 1e-12) _n.normalize();
      for (let j = 0; j < 3; j++) {
        const o = (j - 1) * ww, k = (i * 3 + j) * 3, c = j === 1 ? crown * Math.min(1, ww / 0.02) : 0; // satin rounds over its width
        let px = p.x + w.x * o + _n.x * c, py = p.y + w.y * o + _n.y * c, pz = p.z + w.z * o + _n.z * c;
        if (notch && i === n && j === 1) { const t = p.clone().sub(pts[i - 1]).normalize(); px -= t.x * notch; py -= t.y * notch; pz -= t.z * notch; }
        pos[k] = px; pos[k + 1] = py; pos[k + 2] = pz;
        uv[(i * 3 + j) * 2] = (acc + uOff) / 0.3; uv[(i * 3 + j) * 2 + 1] = j / 2;
      }
    }
    g.attributes.position.needsUpdate = true; g.attributes.uv.needsUpdate = true; g.computeVertexNormals();
  }

  // Band path: from the knot, right across the front, round the edge, back
  // underneath, round the left edge and in to the knot again.
  const K = new THREE.Vector3(0, yb, zR);
  const rr = (zR - zBack) / 2, zc = (zR + zBack) / 2, xe = W / 2 + 0.0012 - rr;
  const path = [];
  const pushLine = (a, b, step = 0.012) => { const n = Math.max(1, Math.ceil(a.distanceTo(b) / step)); for (let i = path.length ? 1 : 0; i <= n; i++) path.push(a.clone().lerp(b, i / n)); };
  const pushArc = (cx, from, to) => { for (let i = 1; i <= 10; i++) { const a = from + (to - from) * i / 10; path.push(new THREE.Vector3(cx + Math.cos(a) * rr, yb, zc + Math.sin(a) * rr)); } };
  pushLine(K, new THREE.Vector3(xe, yb, zR));
  pushArc(xe, Math.PI / 2, -Math.PI / 2);
  pushLine(new THREE.Vector3(xe, yb, zBack), new THREE.Vector3(-xe, yb, zBack));
  pushArc(-xe, -Math.PI / 2, -Math.PI * 1.5);
  pushLine(new THREE.Vector3(-xe, yb, zR), K);
  // trajectory the free end follows: the right tail lying on the paper, then
  // lifting off toward the camera and out of frame
  const traj = new THREE.CatmullRomCurve3([
    K.clone(),
    new THREE.Vector3(0.05, yb - 0.035, zR + 0.0022),
    new THREE.Vector3(0.105, yb - 0.09, zR + 0.0008),
    new THREE.Vector3(0.16, yb - 0.145, zR + 0.003),
    new THREE.Vector3(0.205, yb - 0.19, zR + 0.0012),
    new THREE.Vector3(0.3, yb - 0.235, zR + 0.012),
    new THREE.Vector3(0.52, yb - 0.25, 0.04),
    new THREE.Vector3(0.82, yb - 0.2, 0.075),
    new THREE.Vector3(1.25, yb - 0.1, 0.1),
    new THREE.Vector3(2.0, yb + 0.02, 0.12),
    new THREE.Vector3(3.6, yb + 0.15, 0.14),
  ], false, 'centripetal');
  const trajN = 500, trajPts = traj.getSpacedPoints(trajN), trajL = traj.getLength();
  // arc-length tables
  const pathS = [0]; for (let i = 1; i < path.length; i++) pathS.push(pathS[i - 1] + path[i].distanceTo(path[i - 1]));
  const Lp = pathS[pathS.length - 1];
  const tailLen = 0.3;                         // resting right tail
  const Ltot = Lp + tailLen;
  const yAxis = new THREE.Vector3(0, 1, 0), zAxis = new THREE.Vector3(0, 0, 1);
  function along(q, out, wout) {
    if (q <= Lp) {
      let lo = 0, hi = pathS.length - 1;
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (pathS[mid] < q) lo = mid; else hi = mid; }
      const t = (q - pathS[lo]) / Math.max(1e-6, pathS[hi] - pathS[lo]);
      out.copy(path[lo]).lerp(path[hi], t); wout.copy(yAxis);
      return;
    }
    const f = (q - Lp) / trajL;
    if (f >= 1) { const a = trajPts[trajN - 1], b = trajPts[trajN]; out.copy(b).addScaledVector(b.clone().sub(a).normalize(), (f - 1) * trajL); }
    else { const fi = f * trajN, i = Math.floor(fi); out.copy(trajPts[i]).lerp(trajPts[Math.min(trajN, i + 1)], fi - i); }
    const tg = traj.getTangentAt(Math.min(1, Math.max(0, f)));
    wout.crossVectors(zAxis, tg); if (wout.lengthSq() < 1e-6) wout.copy(yAxis); wout.normalize();
    // keep the width orientation continuous with the band
    if (wout.y < 0) wout.negate();
  }
  const NB = 300, band = strip(NB);
  const bp = Array.from({ length: NB + 1 }, () => new THREE.Vector3()), bw = Array.from({ length: NB + 1 }, () => new THREE.Vector3());
  S.pull = 0;
  function updateBand() {
    for (let i = 0; i <= NB; i++) along(i / NB * Ltot + S.pull, bp[i], bw[i]);
    setStrip(band, bp, bw, RW, S.pull, 0.032);
  }

  // Bow: two loops and a left tail around a knot; collapsing = untying.
  const bow = new THREE.Group(); bow.position.copy(K); // ribbon kept off the envelope: the seal closes it
  const loopCurve = (dir, sc = 1) => {
    const u = new THREE.Vector3(Math.cos(dir), Math.sin(dir), 0);
    const P = (a, z) => u.clone().multiplyScalar(a * sc).setZ(z * sc);
    return new THREE.CatmullRomCurve3([P(0.0, 0.005), P(0.06, 0.036), P(0.14, 0.056), P(0.21, 0.048), P(0.24, 0.022), P(0.215, 0.005), P(0.13, 0.002), P(0.05, 0.0015), P(0.006, 0.002)], false, 'centripetal');
  };
  const loops = [[deg(163), 1.06], [deg(16), 0.97]].map(([d, sc]) => ({ curve: loopCurve(d, sc), dir: d, mesh: strip(64) }));
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0.003), new THREE.Vector3(-0.05, -0.035, 0.0022), new THREE.Vector3(-0.1, -0.085, 0.0008), new THREE.Vector3(-0.155, -0.14, 0.003), new THREE.Vector3(-0.2, -0.185, 0.0012), new THREE.Vector3(-0.232, -0.22, 0.0052),
  ]);
  const tailMesh = strip(40);
  const knot = new THREE.Group(); knot.position.z = 0.002;
  { const cuff = strip(24), pts = [], wd = [];
    for (let i = 0; i <= 24; i++) { const a = deg(-115 + 230 * i / 24); pts.push(new THREE.Vector3(0, Math.sin(a) * 0.04, Math.cos(a) * 0.0135)); wd.push(new THREE.Vector3(1, 0, 0)); }
    setStrip(cuff, pts, wd, (t) => 0.05 * (0.86 + 0.14 * Math.sin(Math.PI * t)), 0, 0, 0.003);
    knot.add(cuff); }
  bow.add(knot, tailMesh, ...loops.map((l) => l.mesh));
  S.untie = 0;
  function updateBow() {
    const u = S.untie, k = 1 - u;
    loops.forEach((l) => {
      const n = l.mesh.userData.n, pts = [], wd = [];
      const w = new THREE.Vector3(-Math.sin(l.dir), Math.cos(l.dir), 0);
      for (let i = 0; i <= n; i++) {
        const t = i / n, p = l.curve.getPointAt(t);
        p.multiplyScalar(Math.max(0.0001, k)); p.z = Math.max(p.z, 0.0012);
        pts.push(p); wd.push(w);
      }
      setStrip(l.mesh, pts, wd, (t) => LW * (0.38 + 0.62 * Math.pow(Math.sin(Math.PI * t), 0.6)) * (0.5 + 0.5 * k), 0, 0, 0.004);
    });
    { // left tail is drawn into the knot
      const n = tailMesh.userData.n, pts = [], wd = [], len = Math.max(0.0001, k);
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * len, p = tailCurve.getPointAt(t), tg = tailCurve.getTangentAt(t);
        pts.push(p); wd.push(new THREE.Vector3(-tg.y, tg.x, 0).normalize());
      }
      setStrip(tailMesh, pts, wd, RW * 0.92, 0, k > 0.2 ? 0.03 : 0);
    }
    const ks = Math.max(0.001, 1 - ss(0.55, 1, u));
    knot.scale.set(ks, ks, ks);
    bow.visible = u < 0.999;
  }
  updateBow(); updateBand();

  /* ---------------- camera ---------------- */
  const camera = new THREE.PerspectiveCamera(fov, aspect, 0.05, 60);
  const tilt0 = deg(aspect < 1 ? 27 : 32);
  // fit the whole envelope (plus the bow) with a margin
  const needW = W * (aspect < 1 ? 1.24 : 1.5), needH = H * 1.3;
  const d0 = Math.max((needH / 2) / tanH, (needW / 2) / (tanH * aspect)) * 1.0;
  const T0 = new THREE.Vector3(0.02, -0.02 + H * 0.02, 0), T1 = PF.clone();
  S.cam = 0; S.arrive = 1; S.sway = 0;
  const tgt = new THREE.Vector3();
  function updateCamera(time) {
    const c = S.cam, e = c; // eased by the tween itself
    tgt.lerpVectors(T0, T1, e);
    const tilt = THREE.MathUtils.lerp(tilt0, 0, e);
    const dist = THREE.MathUtils.lerp(d0 * (1 + 0.14 * (1 - S.arrive)), camDF, e);
    const sway = (1 - e) * (deg(-5) + 0.012 * Math.sin(time * 0.35) + deg(6) * (1 - S.arrive));
    const tl = tilt + (1 - e) * 0.008 * Math.sin(time * 0.27 + 1);
    camera.position.set(tgt.x + Math.sin(sway) * Math.sin(tl) * dist, tgt.y - Math.cos(sway) * Math.sin(tl) * dist, tgt.z + Math.cos(tl) * dist);
    camera.up.set(0, 1, 0);
    camera.lookAt(tgt);
  }

  /* ---------------- loop ---------------- */
  let raf = 0, alive = true, opened = false, t0 = performance.now();
  const dirty = { flap: false, card: false, band: false, bow: false };
  function frame() {
    if (!alive) return;
    const time = (performance.now() - t0) / 1000;
    if (dirty.bow) { updateBow(); dirty.bow = false; }
    if (dirty.band) { updateBand(); dirty.band = false; }
    if (dirty.flap) { updateFlap(); dirty.flap = false; }
    if (dirty.card) { updateCard(); dirty.card = false; }
    key.position.x = -2.4 + Math.sin(time * 0.3) * 0.15;
    updateCamera(time);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  const vis = () => { if (document.hidden) cancelAnimationFrame(raf); else if (alive) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } };
  document.addEventListener('visibilitychange', vis);
  raf = requestAnimationFrame(frame);

  const mark = (k) => () => { dirty[k] = true; };
  const tl = gsap.timeline({ paused: true });
  // press the seal, the flap peels away with it, the card rises to the camera
  tl.to(sealMesh.scale, { x: 0.965, y: 0.965, duration: 0.14, ease: 'power2.out', yoyo: true, repeat: 1 }, 0)
    .to(S, { flap: 1, duration: 1.3, ease: 'power2.inOut', onUpdate: mark('flap') }, 0.28)
    .to(S, { slide: 1, duration: 1.25, ease: 'power2.inOut', onUpdate: mark('card') }, 1.2)
    .to(S, { lift: 1, duration: 1.45, ease: 'power2.inOut', onUpdate: mark('card') }, 2.0)
    .to(S, { cam: 1, duration: 2.25, ease: 'power2.inOut' }, 1.2)
    .to(cardFlat, { opacity: 1, duration: 0.45, ease: 'sine.inOut' }, 3.0)
    .to(cs.material, { opacity: 0, duration: 0.8 }, 1.85)
    .to([vig, dof], { opacity: 0, duration: 1.4, ease: 'sine.inOut' }, 1.25);

  const api = {
    ready: cardReady,
    arrive() { gsap.fromTo(S, { arrive: 0 }, { arrive: 1, duration: 2.2, ease: 'power3.out' }); },
    async open() {
      if (opened) return; opened = true;
      await Promise.race([cardReady.then(() => (document.fonts ? document.fonts.ready : null)).then(paintCard), new Promise((r) => setTimeout(r, 2500))]);
      tl.eventCallback('onComplete', () => {
        onOpen && onOpen();          // the page under the stage is now identical to this frame
        onGone && onGone(api);       // the wrapper fades the stage out and disposes
      });
      tl.play(0);
    },
    seek(t) { // debug: render the timeline at time t
      opened = true; tl.pause(); tl.time(t, false);
      dirty.bow = dirty.band = dirty.flap = dirty.card = true;
    },
    dispose() {
      if (!alive) return; alive = false;
      cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis);
      tl.kill();
      scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => { if (!m) return; Object.values(m).forEach((v) => v && v.isTexture && v.dispose()); m.dispose && m.dispose(); }); });
      envTex.dispose(); pmrem.dispose(); renderer.dispose();
      renderer.domElement.remove(); vig.remove(); dof.remove();
    },
    duration: () => tl.duration(),
  };
  return api;
}
