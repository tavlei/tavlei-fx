import type { ProceduralMesh } from '../fxir';

/** Flat arrays, FXIR axes (+Y up, +Z forward; Unity flips z in its adapter). Counter-clockwise front faces. */
export type MeshData = { positions: number[]; normals: number[]; uvs: number[]; indices: number[] };

const empty = (): MeshData => ({ positions: [], normals: [], uvs: [], indices: [] });
const vert = (m: MeshData, p: [number, number, number], n: [number, number, number], uv: [number, number]) => {
  m.positions.push(...p);
  m.normals.push(...n);
  m.uvs.push(...uv);
};

/** Strip of `segments` quads between two vertex rows (a = row 0, b = row 1), vertices interleaved a0 b0 a1 b1 ... */
function strip(m: MeshData, segments: number, flip: boolean) {
  for (let i = 0; i < segments; i++) {
    const a = 2 * i, b = a + 1, c = a + 2, d = a + 3;
    if (flip) m.indices.push(a, c, b, b, c, d);
    else m.indices.push(a, b, c, b, d, c);
  }
}

/**
 * quad: 1 x 1 centred, in XY facing +Z. ring: annulus in XZ, normal +Y. crescent: like ring but spanning `arc`
 * degrees centred on +X; its inner edge is `radius - width * sin(pi k / segments)`, so the width tapers to 0 at
 * both tips. cone: side surface only, along +Y from y = 0 (radiusBottom at 0, radiusTop at height). dome: upper
 * hemisphere along +Y from y = 0, outward normals. uv: u around, v across (ring, crescent) or up (cone, dome).
 */
export function proceduralMesh(def: ProceduralMesh): MeshData {
  const m = empty();
  if (def.procedural === 'quad') {
    vert(m, [-0.5, -0.5, 0], [0, 0, 1], [0, 0]);
    vert(m, [0.5, -0.5, 0], [0, 0, 1], [1, 0]);
    vert(m, [0.5, 0.5, 0], [0, 0, 1], [1, 1]);
    vert(m, [-0.5, 0.5, 0], [0, 0, 1], [0, 1]);
    m.indices.push(0, 1, 2, 0, 2, 3);
  } else if (def.procedural === 'ring' || def.procedural === 'crescent') {
    const s = def.segments;
    for (let i = 0; i <= s; i++) {
      let th: number, rIn: number, rOut: number;
      if (def.procedural === 'ring') {
        th = (2 * Math.PI * i) / s;
        rIn = def.inner;
        rOut = def.outer;
      } else {
        const arc = (def.arc * Math.PI) / 180;
        th = -arc / 2 + (arc * i) / s;
        rOut = def.radius;
        rIn = def.radius - def.width * Math.sin((Math.PI * i) / s);
      }
      const cx = Math.cos(th), sz = Math.sin(th);
      vert(m, [rIn * cx, 0, rIn * sz], [0, 1, 0], [i / s, 0]);
      vert(m, [rOut * cx, 0, rOut * sz], [0, 1, 0], [i / s, 1]);
    }
    strip(m, s, true);
  } else if (def.procedural === 'cone') {
    const s = def.segments;
    const dr = def.radiusBottom - def.radiusTop;
    for (let i = 0; i <= s; i++) {
      const th = (2 * Math.PI * i) / s;
      const cx = Math.cos(th), sz = Math.sin(th);
      const len = Math.hypot(def.height, dr);
      const n: [number, number, number] = [(def.height * cx) / len, dr / len, (def.height * sz) / len];
      vert(m, [def.radiusBottom * cx, 0, def.radiusBottom * sz], n, [i / s, 0]);
      vert(m, [def.radiusTop * cx, def.height, def.radiusTop * sz], n, [i / s, 1]);
    }
    strip(m, s, false);
  } else {
    const s = def.segments;
    const rings = Math.max(2, Math.floor(s / 2));
    for (let j = 0; j <= rings; j++) {
      const phi = ((Math.PI / 2) * j) / rings;
      for (let i = 0; i <= s; i++) {
        const th = (2 * Math.PI * i) / s;
        const n: [number, number, number] = [Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th)];
        vert(m, [n[0] * def.radius, n[1] * def.radius, n[2] * def.radius], n, [i / s, Math.cos(phi)]);
      }
    }
    const row = s + 1;
    for (let j = 0; j < rings; j++)
      for (let i = 0; i < s; i++) {
        const a = j * row + i, b = a + row, c = a + 1, d = b + 1;
        m.indices.push(a, c, b, b, c, d);
      }
  }
  return m;
}
