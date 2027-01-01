import { Assembly, usePour } from './DrinkAssembly.jsx';
import { fallTime, fillFraction, fillTime } from './pourMotion.js';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Text } from '@react-three/drei';
import * as THREE from 'three';
import ErrorBoundary from '../components/ui/ErrorBoundary.jsx';
import {
  CreamFoam,
  FruitPiece,
  MatchaMound,
  MilkSplash,
  PureeRibbon,
  CoffeeBeanCluster,
  MintSprig,
  CocoaPuff,
  IceCube,
} from './ingredients.jsx';
import { flavorColor, liquidPalette } from '../lib/drinks.js';

const FLOOR_Y = -2.0;
const BASE_Y = -1.83;

const GLASS_SHAPES = {
  tumbler: {
    height: 2.1,
    innerBase: 0.17,
    liquidTop: 1.78,
    topRadius: 0.83,
    label: { y: 1.0, radius: 0.78 },
    glass: [
      [0, 0], [0.62, 0], [0.68, 0.06], [0.74, 0.32], [0.86, 1.82],
      [0.9, 2.04], [0.9, 2.1], [0.86, 2.1], [0.84, 2.0], [0.66, 0.36],
      [0.6, 0.2], [0.18, 0.16], [0, 0.16],
    ],
    liquid: [
      [0, 0.19], [0.58, 0.19], [0.63, 0.34], [0.8, 1.62], [0.83, 1.78],
    ],
  },
  goblet: {
    height: 2.06,
    innerBase: 0.68,
    liquidTop: 1.74,
    topRadius: 0.9,
    label: { y: 1.18, radius: 0.92 },
    glass: [
      [0, 0], [0.44, 0], [0.49, 0.05], [0.45, 0.11], [0.14, 0.16],
      [0.11, 0.44], [0.17, 0.54], [0.56, 0.7], [0.86, 0.97], [0.98, 1.4],
      [0.97, 1.78], [0.93, 2.0], [0.93, 2.06], [0.89, 2.06], [0.93, 1.78],
      [0.94, 1.4], [0.82, 1.0], [0.5, 0.76], [0.2, 0.66], [0, 0.66],
    ],
    liquid: [
      [0, 0.7], [0.42, 0.74], [0.78, 1.0], [0.9, 1.4], [0.89, 1.74],
    ],
  },
  flute: {
    height: 2.46,
    innerBase: 0.64,
    liquidTop: 2.06,
    topRadius: 0.56,
    label: { y: 1.52, radius: 0.58 },
    glass: [
      [0, 0], [0.36, 0], [0.41, 0.04], [0.12, 0.1], [0.1, 0.4],
      [0.16, 0.5], [0.46, 0.62], [0.6, 1.05], [0.67, 2.15], [0.71, 2.42],
      [0.71, 2.46], [0.67, 2.46], [0.61, 2.3], [0.54, 1.08], [0.42, 0.68],
      [0.2, 0.62], [0, 0.62],
    ],
    liquid: [
      [0, 0.66], [0.38, 0.68], [0.5, 1.06], [0.55, 2.06],
    ],
  },
  mason: {
    height: 1.92,
    innerBase: 0.18,
    liquidTop: 1.62,
    topRadius: 0.81,
    label: { y: 0.95, radius: 0.84 },
    glass: [
      [0, 0], [0.76, 0], [0.82, 0.08], [0.87, 1.72], [0.92, 1.8],
      [0.92, 1.92], [0.88, 1.92], [0.86, 1.8], [0.72, 0.22], [0.24, 0.17],
      [0, 0.17],
    ],
    liquid: [
      [0, 0.2], [0.7, 0.2], [0.76, 0.32], [0.8, 1.5], [0.81, 1.62],
    ],
  },
};

const FLOATING_ICE = [
  [-0.45, 1.42, 0.35],
  [0.6, 1.14, 0.3],
  [0.14, 0.9, 0.46],
  [0, 1.2, 0],
  [0, 1.2, 0],
  [0, 1.2, 0],
];

// Hero-specific floating ingredients - Velvet Berry & Matcha theme
const HERO_INGREDIENTS = [
  { type: 'strawberry', position: [-2.2, 1.8, -0.8], rotation: [0.2, 0.5, 0.1], scale: 1.0, speed: 0.14, dropTrigger: 0.15 },
  { type: 'strawberry', position: [1.8, 2.0, 0.5], rotation: [-0.3, 1.2, -0.2], scale: 0.8, speed: 0.11, dropTrigger: 0.25 },
  { type: 'matcha', position: [-1.5, 1.0, 1.5], rotation: [0.4, -0.2, 0.3], scale: 1.2, speed: 0.16, dropTrigger: 0.35 },
  { type: 'matcha', position: [2.0, 0.6, -1.0], rotation: [-0.2, 0.7, -0.4], scale: 0.9, speed: 0.13, dropTrigger: 0.45 },
  { type: 'ice', position: [-0.8, -0.3, 1.8], rotation: [0.3, -0.5, 0.2], scale: 0.8, speed: 0.09, dropTrigger: 0.55 },
  { type: 'ice', position: [1.4, -0.7, -1.5], rotation: [-0.4, 1.0, -0.3], scale: 0.7, speed: 0.08, dropTrigger: 0.65 },
  { type: 'strawberry', position: [0.6, -1.2, 1.0], rotation: [0.1, -0.7, 0.4], scale: 0.7, speed: 0.10, dropTrigger: 0.75 },
  { type: 'matcha', position: [-1.8, -0.5, -0.8], rotation: [0.5, 0.2, -0.4], scale: 0.85, speed: 0.15, dropTrigger: 0.85 },
];

// Use physical height, independent of the number of segments in each glass.
const LIQUID_VERTEX = /* glsl */ `
  varying vec3 localPoint, viewNormal, eye;
  void main(){
    localPoint = position;
    vec4 p = modelViewMatrix * vec4(position, 1.);
    viewNormal = normalMatrix * normal;
    eye = -p.xyz;
    gl_Position = projectionMatrix * p;
  }
`;

const LIQUID_FRAGMENT = /* glsl */ `
  varying vec3 localPoint, viewNormal, eye;
  uniform vec3 uTop, uBottom, uGlow;
  uniform float uTime, uOpacity, uHeight, uCream, uLevel;
  float hash(vec2 p){
    vec3 q = fract(p.xyx * vec3(.1031,.1030,.0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y)*q.z);
  }
  float noise2d(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
               mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
  }
  void main(){
    if (localPoint.y > uLevel) discard;
    float h=clamp(localPoint.y/uHeight,0.,1.);
    vec3 n=normalize(viewNormal);
    float facing=clamp(dot(n,normalize(eye)),0.,1.);
    vec2 uv=vec2(localPoint.x*3.4,h*2.6);
    float drift=.04*sin(uTime*.45);
    float cloud=noise2d(uv+vec2(drift,0.));
    float fold=noise2d(uv*2.2+cloud*2.6);
    float flow=cloud*.66+fold*.25+.09*noise2d(uv*5.+fold);
    float level=h+(flow-.5)*.67;
    vec3 drink=mix(uBottom*.76,uTop,smoothstep(.04,.92,level));
    float milk=smoothstep(.23,.5,level)*(1.-smoothstep(.52,.83,level));
    drink=mix(drink,uGlow,milk*uCream*(.38+.54*fold));
    drink*=.53+.47*facing-.16*n.x;
    drink*=.8+.2*smoothstep(.0,.09,h);
    drink+=.055*pow(1.-facing,3.)+.015*hash(gl_FragCoord.xy);
    gl_FragColor=vec4(drink,uOpacity);
    #include <colorspace_fragment>
  }
`;

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function paintLabel(ctx) {
  const W = 1024;
  const H = 320;
  ctx.clearRect(0, 0, W, H);

  roundRectPath(ctx, 40, 62, 944, 196, 98);
  ctx.fillStyle = 'rgba(244, 239, 230, 0.95)';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(26, 20, 18, 0.85)';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1A1412';
  ctx.font = "400 112px 'Instrument Serif', 'Playfair Display', Georgia, serif";
  ctx.fillText('ChillChaska', 500, 145);

  ctx.fillStyle = '#9E2A45';
  ctx.beginPath();
  ctx.arc(884, 147, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(26, 20, 18, 0.72)';
  ctx.font = '700 26px Manrope, Arial, sans-serif';
  ctx.fillText('V I R A R   E A S T', 512, 220);
}

function useLabelTexture() {
  const [texture, setTexture] = useState(null);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    let cancelled = false;

    const paint = () => {
      if (cancelled) return;
      paintLabel(ctx);
      tex.needsUpdate = true;
      setTexture(tex);
    };

    paint();
    if (document.fonts?.ready) {
      document.fonts.ready.then(paint).catch(() => {});
    }

    return () => {
      cancelled = true;
      tex.dispose();
    };
  }, []);

  return texture;
}

function FloatingGroup({ floatPos, phase, children }) {
  const ref = useRef(null);
  useFrame((state, delta) => {
    ref.current.position.y = floatPos[1] + Math.sin(state.clock.elapsedTime + phase) * .085;
    ref.current.rotation.y += delta * .34;
  });
  return <group ref={ref} position={floatPos}>{children}</group>;
}

function PopIn({ show = false, position = [0, 0, 0], scale = 1, children }) {
  const ref = useRef(null);

  useFrame((_, delta) => {
    const group = ref.current;
    if (!group) return;
    const target = show ? scale : 0.0001;
    const next = THREE.MathUtils.damp(group.scale.x, target, 5, delta);
    group.scale.setScalar(Math.max(0.0001, next));
  });

  return (
    <group ref={ref} position={position} scale={0.0001}>
      {children}
    </group>
  );
}

// Interpolate only the rounded bowl, keeping the stem and lip crisp.
function profilePoints(points, offset, rounded, start, end) {
  const profile = points.map(([r, y]) => new THREE.Vector2(r, y - offset));
  if (!rounded) return profile;
  const bowl = new THREE.SplineCurve(profile.slice(start, end + 1));
  return [...profile.slice(0, start), ...bowl.getPoints(36), ...profile.slice(end + 1)];
}

function Cup({ config, shapeKey, labelTexture }) {
  const glassProfile = useMemo(
    () => profilePoints(config.glass, 0, shapeKey === 'goblet', 6, 11),
    [config, shapeKey],
  );
  const lip = Math.max(...config.glass.filter(([, y]) => y === config.height).map(([r]) => r));
  const labelWidth = Math.min(1.26, config.label.radius * 1.46);
  const labelHeight = labelWidth * 0.3125;

  return (
    <group>
      <mesh renderOrder={4} position={[0, config.height, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[lip - .02, .022, 12, 96]} />
        <meshPhysicalMaterial color="#a9bfbe" roughness={.1} envMapIntensity={.38} transparent opacity={.76} />
      </mesh>
      <mesh renderOrder={3}>
        <latheGeometry args={[glassProfile, 96]} />
        <shaderMaterial
          transparent depthWrite={false}
          vertexShader={`
            varying vec3 n, eye, point;
            void main(){
              point = position;
              vec4 p = modelViewMatrix * vec4(position,1.);
              eye = -p.xyz;
              n = normalMatrix * normal;
              gl_Position = projectionMatrix * p;
            }`}
          fragmentShader={`
            varying vec3 n, eye, point;
            void main(){
              vec3 normal = normalize(n);
              float edge = pow(1. - abs(dot(normal,normalize(eye))), 2.);
              float strip = (1.-smoothstep(.0,.09,abs(normal.x+.65)))*.55
                          + (1.-smoothstep(.0,.035,abs(normal.x-.72)))*.4;
              float rim = smoothstep(.45,.95,abs(normal.y));
              float reflection = smoothstep(.83,.91,abs(normal.x))*(1.-smoothstep(.92,.99,abs(normal.x)));
              strip += reflection*.32;
              vec3 tint = mix(vec3(.77,.88,.84),vec3(.11,.16,.17),edge);
              vec3 reflectionColor = mix(tint,vec3(1.),min(1.,strip*2.+rim));
              float alpha = .025+edge*.84+strip*.73+rim*.26;
              // Small beads on the cold exterior catch the studio lights.
              vec2 grid = vec2(atan(point.x,point.z)*.8,point.y)*12.;
              vec2 cell = floor(grid);
              vec3 seed = fract(cell.xyx*vec3(.1031,.103,.0973));
              seed += dot(seed,seed.yzx+33.33);
              seed = fract((seed.xxy+seed.yzz)*seed.zyx);
              vec2 delta = (fract(grid)-.5-(seed.xy-.5)*.59)*vec2(1.,.82);
              float d = length(delta)/(.06+.115*seed.z);
              float bead = (1.-smoothstep(.42,1.2,d))*step(.73,seed.z)
                         * smoothstep(.28,.76,normal.z)
                         * smoothstep(${config.innerBase.toFixed(3)}, ${(config.innerBase + .25).toFixed(3)}, point.y)
                         * (1.-smoothstep(${(config.liquidTop - .1).toFixed(3)}, ${config.liquidTop.toFixed(3)}, point.y));
              reflectionColor = mix(reflectionColor,vec3(.42+.58*smoothstep(-.06,.06,delta.y)),bead);
              gl_FragColor = vec4(reflectionColor,alpha+bead*.23);
            }`}
        />
      </mesh>

      {shapeKey === 'mason' ? (
        <>
          <mesh position={[0, config.height - 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.89, 0.02, 10, 72]} />
            <meshPhysicalMaterial
              color="#ffffff"
              transparent opacity={0.28} depthWrite={false}
              ior={1.5}
              thickness={0.6}
              roughness={0.03}
              clearcoat={1}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, config.height - 0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.885, 0.018, 10, 72]} />
            <meshPhysicalMaterial
              color="#ffffff"
              transparent opacity={0.28} depthWrite={false}
              ior={1.5}
              thickness={0.6}
              roughness={0.03}
              clearcoat={1}
              side={THREE.DoubleSide}
            />
          </mesh>
        </>
      ) : null}

      {labelTexture ? (
        <mesh renderOrder={5} position={[0, config.label.y, 0]}>
          <cylinderGeometry args={[config.label.radius + .025, config.label.radius + .01, labelHeight, 48, 1, true, -.71, 1.42]} />
          <meshBasicMaterial
            map={labelTexture}
            transparent
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ) : null}
    </group>
  );
}

function LiquidFill({ config, palette, active, category, pour, base = palette }) {
  const group = useRef(null);
  const surface = useRef(null);
  const rim = useRef(null);
  const profile = useMemo(
    () => profilePoints(config.liquid, config.innerBase, config === GLASS_SHAPES.goblet, 1, 4),
    [config],
  );
  const height = config.liquidTop - config.innerBase;
  const colors = useMemo(() => [palette.top, palette.bottom, palette.glow].map(c => new THREE.Color(c)), [palette]);
  const uniforms = useMemo(() => ({
    uTop: { value: new THREE.Color(base.top) },
    uBottom: { value: new THREE.Color(base.bottom) },
    uGlow: { value: new THREE.Color(base.glow) },
    uTime: { value: 0 },
    uOpacity: { value: base.opacity ?? 1 },
    uHeight: { value: height },
    uLevel: { value: height },
    uCream: { value: category === 'milkshake' || category === 'coffee' ? 1 : .1 },
  }), [base, height, category]);

  useFrame((state, delta) => {
    const { time, plan } = pour?.current ?? {};
    const age = plan ? time - plan.start : 10;
    const level = height * fillFraction(age);
    group.current.visible = active && level > .025;
    if (!group.current.visible) return;
    const flavor = plan?.events.find(e => e.type === 'flavor');
    const mixAge = flavor ? time - flavor.at - fallTime : age;
    if (age < fillTime) {
      uniforms.uTop.value.set(base.top);
      uniforms.uBottom.value.set(base.bottom);
      uniforms.uGlow.value.set(base.glow);
    }
    const blend = mixAge < 0 ? 0 : mixAge > 1 ? 1 : 1 - Math.exp(-5 * delta);
    uniforms.uTop.value.lerp(colors[0], blend);
    uniforms.uBottom.value.lerp(colors[1], blend);
    uniforms.uGlow.value.lerp(colors[2], blend);
    uniforms.uLevel.value = level;
    uniforms.uTime.value = state.clock.elapsedTime;
    // Intersect a horizontal plane with the inside wall as the level rises.
    const i = profile.findIndex(p => p.y >= level);
    let radius = config.topRadius;
    if (i > 0) {
      const a = profile[i - 1], b = profile[i];
      radius = THREE.MathUtils.lerp(a.x, b.x, (level - a.y) / (b.y - a.y));
    }
    surface.current.position.y = rim.current.position.y = level;
    surface.current.scale.set(radius, radius, 1);
    rim.current.scale.set(radius, radius, radius);
    const material = surface.current.material;
    material.uniforms.tint.value.copy(uniforms.uTop.value);
    const hit = plan?.events.findLast(e => time >= e.at + fallTime && ['flavor','ice','fruit','boba'].includes(e.type));
    material.uniforms.impact.value.set(hit?.x ?? -.12, hit?.z ?? .04);
    material.uniforms.age.value = hit ? time - hit.at - fallTime : age < fillTime ? (age - .24) % .33 : age - fillTime;
    material.uniforms.amplitude.value = hit?.type === 'boba' ? .024 : .08;
  });

  const wave = useMemo(() => ({
    age: { value: 10 }, impact: { value: new THREE.Vector2() },
    amplitude: { value: 0 }, tint: { value: new THREE.Color() },
  }), []);

  return (
    <group ref={group} position={[0, config.innerBase, 0]} visible={false}>
      <mesh renderOrder={1}>
        <latheGeometry args={[profile, 96, Math.PI]} />
        <shaderMaterial vertexShader={LIQUID_VERTEX} fragmentShader={LIQUID_FRAGMENT}
          uniforms={uniforms} transparent depthWrite />
      </mesh>
      <mesh ref={surface} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0, 1, 80, 24]} />
        <shaderMaterial uniforms={wave} side={THREE.DoubleSide}
          vertexShader={`
            uniform vec2 impact;
            uniform float age, amplitude;
            varying float ripple;
            void main(){
              vec3 p = position;
              float r = distance(vec2(p.x,-p.y),impact);
              ripple = sin(20.*r - 19.*age)*exp(-3.9*age-1.65*r)*(1.-smoothstep(.8,1.,length(p.xy)));
              p.z += amplitude*ripple;
              gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);
            }`}
          fragmentShader={`
            uniform vec3 tint;
            varying float ripple;
            void main(){
              gl_FragColor=vec4(tint*(1.+.45*ripple)+vec3(.24*max(0.,ripple)),1.);
              #include <colorspace_fragment>
            }`} />
      </mesh>
      <mesh ref={rim} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[.99, .014, 8, 96]} />
        <meshBasicMaterial color={base.glow} transparent opacity={.7} />
      </mesh>
    </group>
  );
}

function Bubbles({ active, innerBase, liquidTop, topRadius, category, pour }) {
  const refs = useRef([]);
  const scaleRef = useRef(0);
  const seeds = useMemo(
    () =>
      Array.from({ length: 9 }, (_, index) => ({
        angle: index * 2.4,
        radius: 0.18 + ((index * 0.23) % 0.42),
        speed: 0.16 + ((index * 0.07) % 0.14),
        offset: (index * 0.137) % 1,
        size: 0.02 + ((index * 0.011) % 0.02),
      })),
    [],
  );

  const hasBubbles = category === 'mojito' || category === 'cola' || category === 'iced-tea' || category === 'coffee';

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = pour?.current;
    const filled = !p?.plan || p.time >= p.plan.start + fillTime;
    scaleRef.current = filled ? THREE.MathUtils.damp(scaleRef.current, active && hasBubbles ? 1 : 0, 4, delta) : 0;
    seeds.forEach((seed, index) => {
      const mesh = refs.current[index];
      if (!mesh) return;
      const cycle = (t * seed.speed + seed.offset) % 1;
      const span = Math.max(0.12, liquidTop - innerBase - 0.28);
      const y = innerBase + 0.14 + cycle * span;
      const radius = seed.radius * topRadius * 0.85;
      mesh.position.set(Math.cos(seed.angle) * radius, y, Math.sin(seed.angle) * radius);
      const pop = 0.6 + Math.sin(cycle * Math.PI) * 0.7;
      mesh.scale.setScalar(Math.max(0.0001, seed.size * scaleRef.current * pop));
    });
  });

  return (
    <group>
      {seeds.map((seed, index) => (
        <mesh key={index} ref={(element) => (refs.current[index] = element)}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshPhysicalMaterial color="#fff8ea" transparent opacity={0.6} depthWrite={false} clearcoat={1} clearcoatRoughness={0.1}  thickness={0.5} ior={1.33} />
        </mesh>
      ))}
    </group>
  );
}

function Straw({ config, show, pour }) {
  const ref = useRef(null);

  useFrame((_, delta) => {
    const group = ref.current;
    if (!group) return;
    const p = pour?.current;
    const ready = !p?.plan || (p.time >= p.plan.start + fillTime &&
      p.plan.events.every(e => e.type !== 'ice' || p.time >= e.at + fallTime));
    const next = ready ? THREE.MathUtils.damp(group.scale.x, show ? 1 : .0001, 6, delta) : .0001;
    group.scale.setScalar(Math.max(0.0001, next));
  });

  return (
    <group
      ref={ref}
      position={[config.topRadius * .42, config.height - .34, -.19]}
      rotation={[0.05, 0, -0.32]}
      scale={0.0001}
    >
      <mesh position={[0, .28, 0]}>
        <cylinderGeometry args={[.045, .045, 1.86, 32, 1, true]} />
        <meshPhysicalMaterial color="#9E2A45" roughness={0.28} clearcoat={0.95} clearcoatRoughness={0.1} />
      </mesh>
      {[0.06, 0.38, 0.7, 1.02].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[.046, .004, 8, 32]} />
          <meshStandardMaterial color="#F4EFE6" roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function Drizzle({ color, radius }) {
  return (
    <group rotation={[Math.PI / 2, 0, 0.5]}>
      <mesh>
        <torusGeometry args={[radius * 0.56, 0.03, 12, 48, Math.PI * 1.3]} />
        <meshPhysicalMaterial color={color} roughness={0.22} clearcoat={0.9} clearcoatRoughness={0.15} />
      </mesh>
      <mesh rotation={[0, 0, 2.3]}>
        <torusGeometry args={[radius * 0.34, 0.026, 12, 40, Math.PI * 1.05]} />
        <meshPhysicalMaterial color={color} roughness={0.24} clearcoat={0.85} clearcoatRoughness={0.2} />
      </mesh>
    </group>
  );
}

function Boba({ radius }) {
  const pearls = Array.from({ length: 9 }, (_, index) => {
    const angle = (index / 9) * Math.PI * 2;
    const r = radius * (0.28 + (index % 3) * 0.14);
    return {
      x: Math.cos(angle) * r,
      y: (index % 2) * 0.055,
      z: Math.sin(angle) * r * 0.9,
    };
  });
  return (
    <group>
      {pearls.map((pearl, index) => (
        <mesh key={index} position={[pearl.x, pearl.y, pearl.z]}>
          <sphereGeometry args={[0.06, 16, 12]} />
          <meshPhysicalMaterial color="#2a1810" roughness={0.25} clearcoat={0.9} clearcoatRoughness={0.15} />
        </mesh>
      ))}
    </group>
  );
}

function Mint() {
  return (
    <group>
      <mesh position={[-0.07, 0.02, 0]} rotation={[0.4, 0.2, 0.7]} scale={[1, 1, 0.35]}>
        <sphereGeometry args={[0.13, 20, 14]} />
        <meshPhysicalMaterial color="#3f5a3a" roughness={0.55} clearcoat={0.3} clearcoatRoughness={0.4} transmission={0.1} thickness={0.2} ior={1.4} />
      </mesh>
      <mesh position={[0.08, 0.06, 0]} rotation={[-0.3, -0.3, -0.6]} scale={[1, 1, 0.35]}>
        <sphereGeometry args={[0.11, 20, 14]} />
        <meshPhysicalMaterial color="#55764b" roughness={0.55} clearcoat={0.3} clearcoatRoughness={0.4} transmission={0.1} thickness={0.2} ior={1.4} />
      </mesh>
      <mesh position={[0, -0.12, 0]}>
        <cylinderGeometry args={[0.012, 0.016, 0.24, 8]} />
        <meshPhysicalMaterial color="#3f5a3a" roughness={0.6} clearcoat={0.2} clearcoatRoughness={0.5} />
      </mesh>
    </group>
  );
}

function Studio({ isDark = false }) {
  return (
    <>
      <ambientLight intensity={isDark ? 0.5 : 0.6} />
      <directionalLight position={[4.5, 7, 5]} intensity={isDark ? 2.0 : 2.5} color={isDark ? '#fff5e6' : '#fff5e6'} />
      <directionalLight position={[-5, 3.5, -4]} intensity={isDark ? 1.6 : 2.0} color={isDark ? '#ffd9cf' : '#ffd9cf'} />
      <directionalLight position={[0, 2, -6]} intensity={isDark ? 0.8 : 1.0} color={isDark ? '#e4ecdf' : '#e4ecdf'} />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={[isDark ? '#07070A' : '#ece4d6']} />
        {isDark ? (
          <>
            <Lightformer form="rect" intensity={6} position={[-4, 5, 4]} scale={[6, 6, 1]} color="#fff5e6" />
            <Lightformer form="rect" intensity={4} position={[5, 2, 3]} scale={[5, 5, 1]} color="#ffe9dc" />
            <Lightformer form="ring" intensity={5} position={[0, 5, 6]} scale={2.2} color="#f4efe6" />
            <Lightformer form="rect" intensity={3} position={[0, 3, -6]} scale={[8, 4, 1]} color="#fff5e6" />
          </>
        ) : (
          <>
            <Lightformer form="rect" intensity={8} position={[-4, 5, 4]} scale={[6, 6, 1]} color="#ffffff" />
            <Lightformer form="rect" intensity={5} position={[5, 2, 3]} scale={[5, 5, 1]} color="#ffe9dc" />
            <Lightformer form="ring" intensity={6} position={[0, 3, 6]} scale={2.4} color="#ffffff" />
            <Lightformer form="rect" intensity={4} position={[0, 4, -6]} scale={[8, 4, 1]} color="#f4efe6" />
          </>
        )}
      </Environment>
    </>
  );
}

function Slab() {
  return (
    <group position={[0, FLOOR_Y, 0]}>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[1.28, 1.38, 0.16, 72]} />
        <meshPhysicalMaterial
          color="#a9784f"
          roughness={0.62}
          metalness={0.04}
          clearcoat={0.25}
          clearcoatRoughness={0.5}
          envMapIntensity={0.8}
        />
      </mesh>
      <mesh position={[0, 0.161, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.05, 1.09, 64]} />
        <meshBasicMaterial color="#6f4a2c" transparent opacity={0.28} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.162, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.55, 0.575, 48]} />
        <meshBasicMaterial color="#6f4a2c" transparent opacity={0.2} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

// Ghost parallax text component for hero - SLOW SPUN, ICE COLD
function GhostText({ scrollY = 0 }) {
  const groupRef = useRef(null);

  useFrame(() => {
    if (groupRef.current) {
      const parallaxX = scrollY * 0.0008;
      groupRef.current.position.x = THREE.MathUtils.damp(groupRef.current.position.x, parallaxX, 2, 1/60);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.5, -3]}>
      <Text
        fontSize={3.6}
        letterSpacing={0.18}
        lineHeight={1}
        anchorX="center"
        anchorY="middle"
        color="#F4EFE6"
        fillOpacity={0.05}
        position={[-4.5, 2.2, 0]}
        rotation={[-0.08, 0, 0]}
      >
        SLOW SPUN
      </Text>
      <Text
        fontSize={3.2}
        letterSpacing={0.16}
        lineHeight={1}
        anchorX="center"
        anchorY="middle"
        color="#D4A574"
        fillOpacity={0.045}
        position={[3.2, -0.4, 0]}
        rotation={[0.06, 0, 0]}
      >
        ICE COLD
      </Text>
      <Text
        fontSize={2.8}
        letterSpacing={0.18}
        lineHeight={1}
        anchorX="center"
        anchorY="middle"
        color="#F4EFE6"
        fillOpacity={0.04}
        position={[-2.4, -2.6, 0]}
        rotation={[0.06, 0.06, 0]}
      >
        VIRAR EAST
      </Text>
    </group>
  );
}

// Hero ingredient renderer with scroll-triggered drop
function HeroIngredient({ type, position, rotation, scale, speed, dropTrigger, scrollProgress = 0 }) {
  const ref = useRef(null);
  const initialPos = useRef(new THREE.Vector3(...position));
  const initialRot = useRef(new THREE.Euler(...rotation));
  const phase = useRef(Math.random() * Math.PI * 2);
  const hasDropped = useRef(false);

  // Target positions for dropped state (inside glass)
  const dropTargets = {
    strawberry: [-0.15, -0.5, 0.1],
    matcha: [0, -0.4, 0],
    ice: [0.1, -0.6, -0.1],
  };

  useFrame((state, delta) => {
    const group = ref.current;
    if (!group) return;
    const t = state.clock.elapsedTime;

    // Check if should drop based on scroll progress
    const shouldDrop = scrollProgress > dropTrigger;

    if (shouldDrop && !hasDropped.current) {
      hasDropped.current = true;
    }

    const targetPos = hasDropped.current
      ? new THREE.Vector3(...(dropTargets[type] || [0, -0.5, 0]))
      : initialPos.current;

    const targetRot = hasDropped.current
      ? new THREE.Euler(0, t * 0.2, 0)
      : initialRot.current;

    // Smooth transition to drop position
    group.position.x = THREE.MathUtils.damp(group.position.x, targetPos.x, hasDropped.current ? 4 : 2, delta);
    group.position.y = THREE.MathUtils.damp(group.position.y, targetPos.y, hasDropped.current ? 5 : 2, delta);
    group.position.z = THREE.MathUtils.damp(group.position.z, targetPos.z, hasDropped.current ? 4 : 2, delta);

    if (!hasDropped.current) {
      // Zero-gravity floating
      const floatX = Math.sin(t * 0.3 * speed + phase.current) * 0.18;
      const floatY = Math.cos(t * 0.25 * speed + phase.current * 1.3) * 0.15;
      const floatZ = Math.sin(t * 0.2 * speed + phase.current * 0.7) * 0.12;

      group.position.x += floatX;
      group.position.y += floatY;
      group.position.z += floatZ;

      const rotSpeed = 0.1 * speed;
      group.rotation.set(
        initialRot.current.x + t * rotSpeed * 0.3,
        initialRot.current.y + t * rotSpeed,
        initialRot.current.z + t * rotSpeed * 0.5
      );
    } else {
      // Settle into glass
      group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetRot.y, 3, delta);
    }

    group.scale.setScalar(scale);
  });

  const getIngredient = () => {
    switch (type) {
      case 'strawberry':
        return <FruitPiece flavor="strawberry" />;
      case 'matcha':
        return <MatchaMound />;
      case 'ice':
        return <IceCube />;
      default:
        return <FruitPiece flavor="strawberry" />;
    }
  };

  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale}>
      {getIngredient()}
    </group>
  );
}

function Scene({ variant, shape, recipe, replay, layered, scrollY = 0, scrollProgress = 0 }) {
  const root = useRef(null);
  const labelTexture = useLabelTexture();
  const isCustom = variant === 'customizer';
  const isHero = variant === 'hero';

  const safeRecipe = recipe || {};
  const glassId = safeRecipe.glass ?? shape ?? 'tumbler';
  const shapeKey = GLASS_SHAPES[glassId] ? glassId : 'tumbler';
  const config = GLASS_SHAPES[shapeKey];

  const category = isCustom ? safeRecipe.category ?? null : null;
  const flavor = isCustom ? safeRecipe.flavor ?? null : null;
  const ice = isCustom ? safeRecipe.ice ?? null : null;
  const toppings = isCustom && Array.isArray(safeRecipe.toppings) ? safeRecipe.toppings : [];

  const { pour, plan } = usePour(isCustom ? recipe : null, replay, layered);
  const base = useMemo(() => liquidPalette(category, null), [category]);
  const liquidOn = Boolean(category);
  const allCore = Boolean(category && flavor && ice);
  const hideUnselected = isCustom && (layered || category || flavor || ice || toppings.length > 0);
  const palette = useMemo(() => {
    const colors = liquidPalette(category, flavor);
    if (category === 'milkshake' && flavor) colors.bottom = flavorColor(flavor);
    return colors;
  }, [category, flavor]);

  const creamOn = toppings.includes('cream');
  const xf = config.topRadius / 0.83;

  useFrame((state, delta) => {
    const group = root.current;
    if (!group) return;
    const t = state.clock.elapsedTime;
    if (isCustom) {
      const composed = allCore || layered;
      const zoom = composed ? 1.36 : 1;
      if (Math.abs(state.camera.zoom - zoom) > .0001) {
        state.camera.zoom = THREE.MathUtils.damp(state.camera.zoom, zoom, 4, delta);
        state.camera.updateProjectionMatrix();
      }
      group.position.y = THREE.MathUtils.damp(group.position.y, composed ? 1.48 - config.height * .5 : 0, 4, delta);
      group.rotation.y = THREE.MathUtils.damp(group.rotation.y, state.pointer.x * 0.12, 2, delta);
      group.rotation.x = THREE.MathUtils.damp(group.rotation.x, -state.pointer.y * 0.04, 2, delta);
    } else if (isHero) {
      group.rotation.y = THREE.MathUtils.damp(group.rotation.y, Math.sin(t * 0.08) * 0.12, 2, delta);
      group.rotation.x = THREE.MathUtils.damp(group.rotation.x, Math.cos(t * 0.06) * 0.06, 2, delta);
    } else {
      const sway = Math.sin(t * 0.25) * 0.07 + state.pointer.x * 0.12;
      const tilt = -state.pointer.y * 0.04;
      group.rotation.y = THREE.MathUtils.damp(group.rotation.y, sway, 2, delta);
      group.rotation.x = THREE.MathUtils.damp(group.rotation.x, tilt, 2, delta);
    }
  });

  const drizzleY = config.liquidTop + (creamOn ? 0.3 : 0.06);
  const strawOn = isCustom && allCore;

  if (isHero) {
    return (
      <>
        <Studio isDark />
        <group ref={root}>
          <ContactShadows
            position={[0, BASE_Y + 0.004, 0]}
            opacity={0.4}
            scale={8}
            blur={3}
            far={4}
            resolution={512}
            color="#3a2416"
          />

          <GhostText scrollY={scrollY} />

          <group position={[0, BASE_Y, 0]}>
            <Cup config={config} shapeKey={shapeKey} labelTexture={labelTexture} />
            <LiquidFill
              config={config}
              palette={palette}
              active={true}
              category={category || 'milkshake'}
            />
            <Bubbles
              active={true}
              innerBase={config.innerBase}
              liquidTop={config.liquidTop}
              topRadius={config.topRadius}
              category={category || 'milkshake'}
            />
            <Straw config={config} show={true} />

            <PopIn show={true} position={[0, config.innerBase + 0.08, 0]}>
              <Boba radius={config.topRadius} />
            </PopIn>

            <PopIn show={true} position={[0, drizzleY, 0]}>
              <Drizzle color="#3b2114" radius={config.topRadius} />
            </PopIn>

            <PopIn show={true} position={[0, drizzleY + 0.015, 0]}>
              <Drizzle color="#9E2A45" radius={config.topRadius * 0.86} />
            </PopIn>

            <PopIn show={true} position={[0.08 * xf, config.liquidTop + 0.42, 0.1]}>
              <Mint />
            </PopIn>

            <PopIn show={true} position={[0.22 * xf, config.liquidTop + 0.02, 0.14]}>
              <FruitPiece flavor="strawberry" scale={0.58} />
            </PopIn>

            <PopIn show={true} position={[-0.15 * xf, config.liquidTop + 0.02, -0.14]}>
              <CocoaPuff scale={0.6} />
            </PopIn>
          </group>

          {HERO_INGREDIENTS.map((ing, index) => (
            <HeroIngredient
              key={index}
              type={ing.type}
              position={ing.position}
              rotation={ing.rotation}
              scale={ing.scale}
              speed={ing.speed}
              dropTrigger={ing.dropTrigger}
              scrollProgress={scrollProgress}
            />
          ))}
        </group>
      </>
    );
  }

  return (
    <>
      <Studio />
      <group ref={root}>
        {!isCustom && <Slab />}
        <ContactShadows key={shapeKey}
          position={[0, BASE_Y + 0.004, 0]}
          opacity={0.34}
          scale={7.5}
          blur={2.5}
          far={3.6}
          resolution={256}
          frames={2}
          color="#3a2416"
        />

        <group position={[0, BASE_Y, 0]}>
          <Cup config={config} shapeKey={shapeKey} labelTexture={labelTexture} />
          <LiquidFill
            config={config}
            palette={palette}
            active={liquidOn}
            base={base}
            pour={pour}
            category={category || 'milkshake'}
          />
          <Bubbles
            pour={pour}
            active={liquidOn && (category === 'mojito' || category === 'cola' || category === 'iced-tea' || category === 'coffee')}
            innerBase={config.innerBase}
            liquidTop={config.liquidTop}
            topRadius={config.topRadius}
            category={category}
          />
          <Straw config={config} show={strawOn} pour={pour} />

          {isCustom && <Assembly plan={plan} pour={pour} config={config} recipe={recipe} base={base} palette={palette}/>}
        </group>
        {!hideUnselected && <>
          <FloatingGroup floatPos={[-.85, 2.1, .05]} phase={.2}><MatchaMound /></FloatingGroup>
          <FloatingGroup floatPos={[.92, 1.86, .15]} phase={1.7}><FruitPiece flavor="strawberry" /></FloatingGroup>
          <FloatingGroup floatPos={[1.08, 1.06, 0]} phase={2.6}><PureeRibbon /></FloatingGroup>
          <FloatingGroup floatPos={[.14, 1.55, .36]} phase={.9}><MilkSplash /></FloatingGroup>
          <FloatingGroup floatPos={[-.92, 1.24, .3]} phase={3.4}><CreamFoam /></FloatingGroup>
          <FloatingGroup floatPos={[.7, 2, -.4]} phase={4.1}><CoffeeBeanCluster /></FloatingGroup>
          <FloatingGroup floatPos={[-.5, 1.8, .8]} phase={4.8}><MintSprig /></FloatingGroup>
          <FloatingGroup floatPos={[.8, 1.4, -.6]} phase={5.2}><CocoaPuff /></FloatingGroup>
          {FLOATING_ICE.slice(0, 3).map((pos, i) =>
            <FloatingGroup key={i} floatPos={pos} phase={i * 1.3}><IceCube /></FloatingGroup>
          )}
        </>}
      </group>
    </>
  );
}

export default function DrinkScene({
  variant = 'landing',
  shape = 'tumbler',
  recipe,
  layered = false,
  replay = 0,
  className = '',
  scrollY = 0,
  scrollProgress = 0,
}) {
  return (
    <div className={`h-full w-full ${className}`}>
      <ErrorBoundary
        fallback={
          <div className="flex h-full w-full items-center justify-center bg-[#07070A]/60 text-center">
            <span className="font-serif text-lg italic text-[#F4EFE6]/50">
              3D preview unavailable
            </span>
          </div>
        }
      >
        <Canvas
          dpr={[1, 1.35]}
          camera={{ position: variant === 'customizer' ? [0, 1.65, 8.6] : [0, .5, 8.6], fov: 35, near: 0.1, far: 60 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          style={{ background: 'transparent' }}
        >
          <Suspense fallback={null}>
            <Scene
              variant={variant}
              shape={shape}
              recipe={recipe}
              replay={replay}
              layered={layered}
              scrollY={scrollY}
              scrollProgress={scrollProgress}
            />
          </Suspense>
        </Canvas>
      </ErrorBoundary>
    </div>
  );
}
