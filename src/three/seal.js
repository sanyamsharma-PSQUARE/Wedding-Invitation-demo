import * as THREE from 'three';

/* A real wax seal: a photographed seal (art/seal-poppy.webp, cut out) laid over
   a mesh that gives it physical thickness. The mesh rises from its poured
   edge into a rounded lip, so it catches light on its rim, sits proud of
   the paper and casts a true shadow; the photograph carries the detail. */
export function makeSeal(diameter = 0.3, height = 0.009) {
  const seg = 120, geo = new THREE.PlaneGeometry(diameter, diameter, seg, seg);
  // the cut-out has a soft edge; blending it (rather than a hard alpha cut)
  // keeps the rim smooth on large, sharp desktop screens
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.42, metalness: 0.0, alphaTest: 0.04, envMapIntensity: 0.45, transparent: true, depthWrite: true });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true; mesh.receiveShadow = false;
  const img = new Image();
  img.onload = () => {
    const N = 320, c = document.createElement('canvas'); c.width = c.height = N;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0, N, N);
    const d = x.getImageData(0, 0, N, N).data;
    // thickness from the cut-out: blurred alpha gives a rounded lip; a touch of
    // luminance lifts the relief so the rim and flower meet the light
    const A = new Float32Array(N * N); for (let i = 0; i < N * N; i++) A[i] = d[i * 4 + 3] / 255;
    const B = new Float32Array(N * N), r = 8;
    for (let y = 0; y < N; y++) for (let X = 0; X < N; X++) { let s = 0, n = 0; for (let k = -r; k <= r; k += 2) { const xx = Math.min(N - 1, Math.max(0, X + k)); s += A[y * N + xx]; n++; } B[y * N + X] = s / n; }
    const Cb = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let X = 0; X < N; X++) { let s = 0, n = 0; for (let k = -r; k <= r; k += 2) { const yy = Math.min(N - 1, Math.max(0, y + k)); s += B[yy * N + X]; n++; } Cb[y * N + X] = s / n; }
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / diameter + 0.5, v = 0.5 - p.getY(i) / diameter;
      const px = Math.min(N - 1, Math.max(0, Math.round(u * (N - 1)))), py = Math.min(N - 1, Math.max(0, Math.round(v * (N - 1))));
      const k = py * N + px, a = A[k], lum = (d[k * 4] + d[k * 4 + 1] + d[k * 4 + 2]) / 765;
      // the rim rises gradually from the paper (no vertical wall to stretch the edge)
      p.setZ(i, 0.0002 + height * (Math.pow(Cb[k], 0.9) * 0.85 + lum * 0.15 * a));
    }
    p.needsUpdate = true; geo.computeVertexNormals();
    const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true;
    mat.map = t; mat.emissiveMap = t; mat.emissive.set('#ffffff'); mat.emissiveIntensity = 0.28; mat.needsUpdate = true;
  };
  img.src = 'art/seal-poppy.webp';
  return mesh;
}
