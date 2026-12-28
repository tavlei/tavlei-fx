// Original low-poly landscape. All geometry, the sky and the glyphs are built locally.
import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { spells } from './spells.mjs';
import { readRow, seals } from './puzzles.mjs';

export const wand = [-1.84, 1.49, 0.25];
export const center = [2.37, 1.35, 0.15];
const tau = 2 * Math.PI;

// The peaks are straight line segments at several depths, behind the lit meshes.
// The pixel coordinates of the sky never depend on the virtual camera's zoom.
const skyFragment = `
  varying vec2 v;
  uniform float aspect;
  uniform float twilight;
  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * vec3(.1031,.1030,.0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float ridge(float x, float seed) {
    float i = floor(x);
    return mix(hash(vec2(i,seed)),hash(vec2(i+1.,seed)),fract(x));
  }
  void main() {
    vec2 uv = vec2((v.x-.5)*aspect, v.y);
    vec2 sun = uv - vec2(.0,.561);
    float d = length(sun);
    vec3 col = mix(vec3(.025,.091,.23), vec3(.23,.48,.63), smoothstep(.0,.31,.98-uv.y));
    col = mix(col, vec3(1.,.58,.43), smoothstep(.0,.236,.754-uv.y));
    vec2 cell = uv*76.;
    vec2 grid = floor(cell);
    float sparkle = step(.933,hash(grid))*smoothstep(.62,.87,uv.y);
    col += .86*sparkle*(1.-smoothstep(.01,.09,length(fract(cell)-vec2(hash(grid+91.),hash(grid+56.)))));
    col += vec3(.98,.32,.14)*exp(-d*5.1);
    col = mix(col,vec3(1.,.947,.715),1.-smoothstep(.097,.099,d));
    float halo = 1. - smoothstep(.0004,.0021,abs(d-.126));
    col += vec3(.2,.32,.19)*halo;
    float cloud = hash(vec2(floor(uv.y*130.),7.));
    if(uv.y<.775 && uv.y>.48 && cloud>.768){
      col = mix(col, vec3(1.,.813,.69), .44*smoothstep(.3,.78,cos(8.*uv.x+cloud*71.)));
    }
    for(int i=0;i<4;i++){
      float layer=float(i);
      float x=uv.x*(6.4-layer*.85)+layer*1.87;
      float peak = .359 + .155*ridge(x,layer+21.) + .093*ridge(3.1*x,layer+32.)
          +.072*ridge(7.4*x,layer+61.) + .113*min(abs(uv.x),.98)-layer*.069;
      peak -= .135*exp(-abs(uv.x)*9.);
      vec3 rock=mix(vec3(.52,.409,.526),vec3(.068,.185,.321),layer*.32);
      if(uv.y < peak) {
        float fog = smoothstep(.0,.16,peak-uv.y);
        col=mix(rock, vec3(.48,.62,.736),fog*.57);
        col+=vec3(.4,.19,.085)*exp(-d*6.)*.65;
      }
    }
    col=mix(col, vec3(.026,.088,.19),smoothstep(.0,.398,.36-uv.y));
    if(twilight > 0.) {
      // The last seals reach moonrise. Keep the horizon visible behind the glyphs.
      vec3 night=col.bgr*vec3(.46,.53,.78) + vec3(.037,.021,.14);
      night += vec3(.12,.36,.34)*exp(-d*6.);
      float crescent = 1.-smoothstep(.095,.098,d);
      float shadow = smoothstep(.089,.092,length(sun-vec2(.034,.027)));
      night=mix(night,vec3(.153,.266,.421),crescent);
      night=mix(night,vec3(.97,1.,.90),crescent*shadow);
      night+=vec3(.31,.75,.79)*halo*(.5+.5*shadow);
      col=mix(col,night,twilight);
    }
    col *= 1.-.36*pow(abs(v.x-.5)*2.,2.);
    col += vec3(hash(gl_FragCoord.xy)-.5)*.011;
    gl_FragColor = vec4(col,1.);
  }
`;

function Sky({ twilight }) {
  const { width, height } = useThree((s) => s.size);
  const uniforms = useMemo(
    () => ({ aspect: { value: width / height }, twilight: { value: twilight } }),
    [width, height, twilight],
  );
  return (
    <mesh frustumCulled={false} renderOrder={-1000}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
        toneMapped={false}
        vertexShader="varying vec2 v; void main() { v=uv; gl_Position=vec4(position.xy,1.,1.); }"
        fragmentShader={skyFragment}
      />
    </mesh>
  );
}
function Rock({ color, ...props }) {
  return (
    <mesh {...props}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial flatShading color={color} />
    </mesh>
  );
}
function Cone({ color, lit = false, radii, ...props }) {
  return (
    <mesh {...props}>
      <cylinderGeometry args={radii} />
      {lit ? (
        <meshBasicMaterial color={color} toneMapped={false} />
      ) : (
        <meshStandardMaterial color={color} flatShading />
      )}
    </mesh>
  );
}
function Torus({ color, radius, width = 0.019, sides = 48, ...props }) {
  return (
    <mesh {...props}>
      <torusGeometry args={[radius, width, 5, sides]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  );
}
function Gem({ color, lit = false, ...props }) {
  return (
    <mesh {...props}>
      <octahedronGeometry />
      {lit ? (
        <meshBasicMaterial color={color} toneMapped={false} />
      ) : (
        <meshStandardMaterial color={color} flatShading emissive={color} emissiveIntensity={0.26} />
      )}
    </mesh>
  );
}

function Platform({ x }) {
  const side = Math.sign(x);
  return (
    <group position={[x, 0, 0]}>
      <Cone radii={[1.25, 0.33, 2.13, 9]} position={[0, -1.335, 0]} color="#293854" />
      {Array.from({ length: 11 }, (_, i) => {
        const a = (i / 11) * tau + 0.162;
        const w = 0.37 + Math.cos(i * 4) * 0.124;
        return (
          <Rock
            key={i}
            scale={[w, 0.67 + 0.37 * Math.sin(i * 1.45), w]}
            rotation={[0.06, i * 4, Math.cos(a) * -0.11]}
            position={[1.03 * Math.cos(a), -0.689, 1.03 * Math.sin(a)]}
            color={['#253f5b', '#445475', '#182c48'][i % 3]}
          />
        );
      })}
      <Cone radii={[1.19, 1.32, 0.22, 12]} position={[0, -0.373, 0]} color="#4d465a" />
      <Cone radii={[1.385, 1.24, 0.092, 12]} position={[0, -0.219, 0]} color="#ad693e" />
      <Cone radii={[1.349, 1.393, 0.19, 12]} position={[0, -0.089, 0]} color="#577183" />
      <Torus
        radius={1.218}
        width={0.021}
        sides={12}
        color="#ffd681"
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.019, 0]}
      />
      <Torus
        radius={0.868}
        width={0.012}
        color="#f5ac60"
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.019, 0]}
      />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * tau;
        return (
          <Gem
            key={i}
            position={[Math.cos(a) * 1.046, 0.023, Math.sin(a) * 1.046]}
            scale={[0.118, 0.023, 0.051]}
            rotation={[0, -a, 0]}
            color="#ffdf99"
            lit
          />
        );
      })}
      <Cone radii={[0.61, 0.61, 0.02, 24]} position={[0, 0.013, 0]} scale={[1, 1, 0.6]} color="#252c40" />
      {Array.from({ length: 6 }, (_, i) => (
        <Gem
          key={i}
          position={[side * (1.01 + 0.24 * Math.sin(i)), 0.048, -0.45 - i * 0.1]}
          rotation={[0.31, 0.12 * i, -side * (0.17 + i * 0.098)]}
          scale={[0.119, 0.25 + 0.13 * Math.cos(i * 2), 0.15]}
          color={i % 2 ? '#6597bd' : '#168496'}
        />
      ))}
    </group>
  );
}

function Mage({ casting, still, units }) {
  const scarf = useRef(),
    arm = useRef();
  useFrame(({ clock }) => {
    const f = still ? 0 : Math.sin(clock.elapsedTime * 3.8);
    scarf.current.rotation.z = 0.19 + f * 0.054;
    arm.current.rotation.z = casting !== null ? -0.32 : 0;
  });
  const spell = spells[casting] ?? spells[1];
  return (
    <group position={[-2.58, 0.03, 0]}>
      <group ref={scarf} position={[0, 0.99, -0.22]}>
        <Gem
          position={[-0.69, 0.13, 0.02]}
          scale={[0.91, 0.123, 0.112]}
          rotation={[0, 0, -0.219]}
          color="#f25135"
        />
        <Gem
          position={[-0.8, 0.27, -0.04]}
          scale={[0.6, 0.113, 0.103]}
          rotation={[0, 0, -0.44]}
          color="#bc2648"
        />
      </group>
      {[-1, 1].map((s) => (
        <Rock key={s} position={[s * 0.203, 0.108, 0.041]} scale={[0.21, 0.13, 0.18]} color="#221b37" />
      ))}
      <Cone
        radii={[0.192, 0.452, 0.874, 9]}
        position={[-0.073, 0.596, 0]}
        rotation={[0, 0.31, -0.12]}
        color="#3e4ea3"
      />
      <Cone
        radii={[0.426, 0.461, 0.064, 9]}
        position={[-0.121, 0.23, 0]}
        rotation={[0, 0.31, -0.12]}
        color="#ffb543"
      />
      <Rock position={[0.057, 1.168, 0.074]} scale={[0.346, 0.366, 0.333]} color="#101835" />
      <Cone
        radii={[0.31, 0.369, 0.147, 9]}
        position={[-0.003, 0.999, 0]}
        rotation={[0, 0, -0.19]}
        color="#fa4f32"
      />
      {[0.094, 0.269].map((x, i) => (
        <Gem
          key={i}
          position={[x, 1.212, 0.39 - i * 0.095]}
          scale={[0.042, 0.089, 0.044]}
          color="#ffefaa"
          lit
        />
      ))}
      <Gem position={[0.12, 0.845, 0.297]} scale={[0.097, 0.144, 0.068]} color="#ffbc62" />
      <group position={[0.022, 1.388, 0.012]} rotation={[0, 0, 0.083]}>
        <Cone radii={[0.534, 0.682, 0.092, 11]} color="#373873" />
        <Cone radii={[0.67, 0.682, 0.031, 11]} position={[0, -0.039, 0]} color="#ffc767" />
        <Cone
          radii={[0.17, 0.454, 0.482, 9]}
          position={[-0.11, 0.26, 0]}
          rotation={[0, 0, 0.414]}
          color="#4957b2"
        />
        <Cone
          radii={[0.342, 0.392, 0.09, 9]}
          position={[-0.089, 0.151, 0.009]}
          rotation={[0, 0, 0.21]}
          color="#e34b29"
        />
        <Cone
          radii={[0, 0.191, 0.523, 8]}
          position={[-0.44, 0.59, 0]}
          rotation={[0, 0, 1.079]}
          color="#4957b2"
        />
        <Gem position={[-0.683, 0.71, 0]} scale={[0.061, 0.098, 0.061]} color="#ffde6c" lit />
        <Gem position={[0.139, 0.16, 0.341]} scale={[0.09, 0.135, 0.062]} color="#ffdf83" lit />
      </group>
      <group ref={arm} position={[0.208, 0.846, 0.183]}>
        <Cone
          radii={[0.17, 0.122, 0.429, 9]}
          position={[0.214, 0.009, 0]}
          rotation={[0, 0, -1.36]}
          color="#414fa8"
        />
        <Rock position={[0.47, 0.009, 0.046]} scale={[0.146, 0.141, 0.139]} color="#ac5a43" />
      </group>
      <Cone
        radii={[0.041, 0.042, 1.31, 7]}
        position={[0.68, 0.681, 0.25]}
        rotation={[0, 0, -0.096]}
        color="#c57a45"
      />
      <Torus
        position={[0.74, 1.46, 0.25]}
        radius={0.223}
        sides={6}
        width={0.033}
        rotation={[0, 0, Math.PI / 2]}
        color="#fbb854"
      />
      <Gem position={[0.74, 1.46, 0.25]} scale={[0.112, 0.181, 0.112]} color={spell.color} lit />
      <pointLight
        position={[0.74, 1.46, 0.42]}
        color={spell.color}
        intensity={(casting !== null ? 3.4 : 0.48) * units * units}
        distance={2.42 * units}
      />
    </group>
  );
}

// The 3D target and the buttons use the same Paths. Shape is an extra cue for
// players who have trouble distinguishing the three colours.
const Textures = React.createContext(null);
function GlyphTextures({ children }) {
  // A full board reuses three textures, including after an undo or level change.
  const maps = useMemo(
    () =>
      new Map(
        spells.map((spell) => {
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = 256;
          const c = canvas.getContext('2d');
          c.scale(256 / 24, 256 / 24);
          c.fillStyle = spell.color;
          c.fill(new Path2D(spell.icon), 'evenodd');
          const tex = new THREE.CanvasTexture(canvas);
          tex.colorSpace = THREE.SRGBColorSpace;
          return [spell, tex];
        }),
      ),
    [],
  );
  React.useEffect(() => () => maps.forEach((map) => map.dispose()), [maps]);
  return <Textures.Provider value={maps}>{children}</Textures.Provider>;
}

function Glyph({ spell }) {
  const map = React.useContext(Textures).get(spell);
  return (
    <mesh position={[0, 0, 0.227]}>
      <planeGeometry args={[0.98, 0.98]} />
      <meshBasicMaterial map={map} transparent alphaTest={0.1} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}
function Ward({ round, still }) {
  const ring = useRef(),
    root = useRef(),
    power = useRef(),
    kick = useRef(0);
  useLayoutEffect(() => {
    if (round.last && !still) kick.current = round.last === 'hit' ? 1 : 0.36;
  }, [round.hits, round.misses, round.last, still]);
  useFrame(({ clock }, dt) => {
    const t = still ? 0 : clock.elapsedTime;
    kick.current = Math.max(0, kick.current - 3.25 * dt);
    const k = kick.current;
    root.current.position.y = center[1] + Math.sin(t * 1.68) * 0.069;
    root.current.position.x = center[0] + k * 0.18;
    root.current.scale.setScalar(1 - k * 0.24);
    ring.current.rotation.z = t * 0.27;
    power.current.intensity = 0.77 + k * 9;
  });
  const spell = spells[round.ward];
  return (
    <group ref={root} position={[center[0], center[1], -0.18]} rotation={[-0.139, 0, 0]}>
      <pointLight ref={power} position={[0, -0.18, 0.39]} distance={3.1} color={spell.color} />
      <group ref={ring}>
        <Torus radius={0.893} color="#ffcf79" width={0.032} sides={8} />
        {Array.from({ length: 8 }, (_, i) => (
          <group key={i} rotation={[0, 0, (i * tau) / 8]}>
            <Gem position={[0, 0.938, 0]} scale={[0.147, i % 2 ? 0.184 : 0.321, 0.128]} color="#9c673e" />
            <Gem
              position={[0, 0.962, 0.12]}
              scale={[0.067, i % 2 ? 0.09 : 0.182, 0.054]}
              color={spell.color}
              lit
            />
          </group>
        ))}
      </group>
      <Cone radii={[0.736, 0.773, 0.275, 8]} rotation={[Math.PI / 2, 0, 0]} color="#182843" />
      <Torus position={[0, 0, 0.126]} radius={0.727} width={0.041} color={spell.color} sides={8} />
      <Torus position={[0, 0, 0.15]} radius={0.618} width={0.015} color="#d68b57" sides={8} />
      <Glyph spell={spell} />
    </group>
  );
}

// A row's first rune stays at a fixed position throughout a seal.
// Use this same point for the mesh face and the projectile destination.
const spacing = 0.62;
// A wider world gives three simultaneous bursts room without shrinking
// the buttons or changing any effect definition. Convert shot points once.
export const puzzleScale = 1.8;
export function stacked({ width, height }) {
  return width < height * 0.705;
}
const lift = [0.98, -1.08, 0];
export function castFrom(vertical) {
  return vertical ? wand.map((n, i) => n + lift[i]) : wand;
}
// Space the platforms using the starting rows even after a hit or an undo.
export function rowTarget(index, round, vertical) {
  const rows = round.history[0] ?? round.rows;
  const width = Math.max(...rows.map((row) => row.length));
  const x = vertical ? 0.26 - 0.5 * (width - 1) * spacing : Math.min(1.65, 3.73 - (width - 1) * spacing);
  return [x, (vertical ? 3.03 : 1.35) + ((rows.length - 1) * 0.5 - index) * 0.95, 0.18];
}

function Tablet({ spell, front, lit }) {
  const rim = lit ? '#fffada' : front ? '#ffda8b' : '#a48a73';
  return (
    <group scale={front ? 0.435 : 0.303}>
      <Cone radii={[0.98, 1.02, 0.37, 8]} rotation={[Math.PI / 2, Math.PI / 8, 0]} color="#19213c" />
      <Torus
        position={[0, 0, 0.146]}
        radius={0.953}
        sides={8}
        rotation={[0, 0, Math.PI / 8]}
        color={rim}
        width={front ? 0.073 : 0.042}
      />
      {front && (
        <>
          <Torus position={[0, 0, 0.174]} radius={0.777} sides={8} color={spell.color} width={0.022} />
          <Gem position={[-1.22, 0, 0]} scale={[0.18, 0.11, 0.13]} color={rim} lit />
        </>
      )}
      <group scale={front ? 1.154 : 1.41}>
        <Glyph spell={spell} />
      </group>
    </group>
  );
}

function SlidingRunes({ count, still, children }) {
  const track = useRef();
  const previous = useRef(count);
  useLayoutEffect(() => {
    track.current.position.x = !still && count === previous.current - 1 ? spacing : 0;
    previous.current = count;
  }, [count, still]);
  useFrame((_, dt) => {
    const p = track.current.position;
    if (p.x > 0) p.x = p.x < 0.001 ? 0 : p.x * Math.exp(-20 * dt);
  });
  return <group ref={track}>{children}</group>;
}

function RuneRows({ round, vertical, still }) {
  return round.rows.map((row, i) => {
    const [x, y, z] = rowTarget(i, round, vertical);
    const runes = readRow(row);
    const length = (round.history[0] ?? round.rows)[i].length;
    return (
      <group key={i} position={[x, y, z - 0.126]} rotation={[-0.22, 0, 0]}>
        <Cone
          radii={[0.048, 0.048, spacing * (length - 1), 8]}
          position={[((length - 1) * spacing) / 2, 0, -0.12]}
          rotation={[0, 0, Math.PI / 2]}
          color="#af693b"
        />
        {Array.from({ length }, (_, j) => (
          <Gem
            key={j}
            position={[j ? spacing * j + 0.138 : 0, 0, -0.104]}
            scale={j ? [0.13, 0.14, 0.08] : [0.23, 0.324, 0.15]}
            color={runes.length ? '#926450' : '#ffdc84'}
            lit={!runes.length}
          />
        ))}
        <SlidingRunes key={round.day ?? round.level} count={row.length} still={still}>
          {runes.map((spell, j) => (
            <group key={j} position={[j ? spacing * j + 0.138 : 0, 0, 0]}>
              <Tablet spell={spell} front={j === 0} lit={j === 0 && spells[round.casting] === spell} />
            </group>
          ))}
        </SlidingRunes>
      </group>
    );
  });
}

function Cliffs() {
  return [-1, 1].flatMap((s) =>
    Array.from({ length: 8 }, (_, i) => {
      const x = s * (4.94 + i * 0.815),
        z = -2.8 - 0.43 * (i % 4),
        h = 1.15 + 0.47 * i + 0.539 * Math.sin(i * 4 - 0.2 * s);
      return (
        <group position={[x, -2.72, z]} key={s + '-' + i}>
          <Cone radii={[0.55, 0.97, h * 2, 6]} color="#345671" rotation={[0.03, 0.28 * i, -s * 0.043]} />
          <Rock position={[0, h, 0]} color="#435c71" scale={[0.61, 0.5, 0.64]} />
          {i % 2 === 0 && <Gem position={[0, h + 1.239, 0]} scale={[0.14, 0.37, 0.14]} color="#ffb46c" />}
        </group>
      );
    }),
  );
}

export function Stage({ round, still, children }) {
  const { width, height } = useThree((s) => s.size);
  const camera = useThree((s) => s.camera);
  const puzzle = Boolean(round.rows);
  const units = puzzle ? puzzleScale : 1;
  const vertical = puzzle && stacked({ width, height });
  useLayoutEffect(() => {
    const y = vertical ? 1.47 : 1.03;
    const short = height < 412 && width <= 555;
    camera.position.set(0, (y + 2.73) * units, 12 * units);
    camera.zoom = vertical
      ? Math.min(width / 6.46, height / 13.6)
      : puzzle
        ? Math.min(width / 8.96, height / (short ? 8.46 : 7.2))
        : Math.min(width / 8.59, height / 6.44);
    camera.zoom /= units;
    camera.lookAt(0, y * units, 0);
    camera.updateProjectionMatrix();
  }, [width, height, camera, puzzle, vertical, units]);
  return (
    <>
      <Sky twilight={round.day ? 0.78 : round.rows ? round.level / (seals.length - 1) : 0} />
      <hemisphereLight args={['#d5ecff', '#967196', 1.6]} />
      <directionalLight position={[-1, 4, -5]} color="#ffd0a1" intensity={3.83} />
      <directionalLight position={[4, 3, 4]} color="#ffdda7" intensity={1.75} />
      <group scale={units}>
        <Cliffs />
        <group position={vertical ? lift : [0, 0, 0]}>
          <Platform x={-2.58} />
          <Mage casting={round.casting} still={still} units={units} />
        </group>
        {!vertical && <Platform x={2.37} />}
        <GlyphTextures>
          {round.rows ? (
            <RuneRows round={round} vertical={vertical} still={still} />
          ) : (
            <Ward round={round} still={still} />
          )}
        </GlyphTextures>
      </group>
      {children}
    </>
  );
}
