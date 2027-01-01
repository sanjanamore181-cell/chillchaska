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
import { flavorColor, iceById, liquidPalette, categoryTheme, categoryLiquidLayers } from '../lib/drinks.js';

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

// Enhanced liquid shader with layered bands
const LIQUID_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const LIQUID_FRAGMENT = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uBottom;
  uniform vec3 uGlow;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uCategory;
  uniform vec3 uLayer1Color;
  uniform float uLayer1Height;
  uniform vec3 uLayer2Color;
  uniform float uLayer2Height;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldPos;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0/7.0;
    vec3  ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  void main() {
    float h = smoothstep(0.0, 0.85, vUv.y);

    // Layered liquid effect - distinct bands
    vec3 color;
    if (h < uLayer1Height) {
      color = mix(uBottom, uLayer1Color, smoothstep(0.0, uLayer1Height, h));
    } else if (h < uLayer2Height) {
      color = mix(uLayer1Color, uLayer2Color, smoothstep(uLayer1Height, uLayer2Height, h));
    } else {
      color = mix(uLayer2Color, uTop, smoothstep(uLayer2Height, 1.0, h));
    }

    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewDir);
    float fresnel = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.2);

    float waves = 0.0;
    float swirl = 0.0;
    float bubble = 0.0;

    if (uCategory < 0.5) {
      // Milkshake: creamy layered swirls
      swirl = snoise(vec3(vUv.x * 6.0, vUv.y * 3.0, uTime * 0.25)) * 0.5 + 0.5;
      color = mix(color, uTop, swirl * 0.1 * (1.0 - h));
    } else if (uCategory < 1.5) {
      // Mojito: rising bubbles
      bubble = sin(vUv.y * 25.0 - uTime * 2.5 + vUv.x * 12.566) * 0.5 + 0.5;
      waves = sin(vUv.y * 18.0 - uTime * 1.2 + vUv.x * 12.566) * 0.5 + 0.5;
      color += uGlow * bubble * 0.08 * (1.0 - h);
      color += uGlow * waves * 0.1;
    } else if (uCategory < 2.5) {
      // Cola: fizzy bubbles
      bubble = sin(vUv.y * 30.0 - uTime * 3.0 + vUv.x * 12.566) * 0.5 + 0.5;
      waves = sin(vUv.y * 15.0 - uTime * 1.5 + vUv.x * 12.566) * 0.5 + 0.5;
      color += uGlow * bubble * 0.1 * (1.0 - h);
      color += uGlow * waves * 0.08;
    } else if (uCategory < 3.5) {
      // Iced tea: gentle waves
      waves = sin(vUv.y * 12.0 - uTime * 0.8 + vUv.x * 12.566) * 0.5 + 0.5;
      color += uGlow * waves * 0.12;
    } else {
      // Coffee: rich crema swirls
      swirl = snoise(vec3(vUv.x * 6.0, vUv.y * 3.0, uTime * 0.25)) * 0.5 + 0.5;
      color = mix(color, uGlow, swirl * 0.08 * (1.0 - h));
      waves = sin(vUv.y * 10.0 - uTime * 0.6 + vUv.x * 12.566) * 0.5 + 0.5;
      color += uGlow * waves * 0.06;
    }

    color += uGlow * fresnel * 0.55;
    float sheen = smoothstep(0.45, 0.56, vUv.x) * (1.0 - smoothstep(0.62, 0.72, vUv.x));
    sheen *= smoothstep(0.08, 0.3, vUv.y) * (1.0 - smoothstep(0.75, 0.98, vUv.y));
    color += vec3(1.0) * sheen * 0.18;
    gl_FragColor = vec4(color, uOpacity);
    #include <tonemapping_fragment>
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

function FloatingGroup({
  floatPos,
  dropped = false,
  insidePos = [0, 0, 0],
  insideScale = 1,
  insideScaleVec = null,
  hide = false,
  phase = 0,
  speed = 1,
  children,
}) {
  const ref = useRef(null);

  useFrame((state, delta) => {
    const group = ref.current;
    if (!group) return;
    const t = state.clock.elapsedTime;
    const bob = dropped ? 0 : Math.sin(t * 1.05 * speed + phase) * 0.085;
    const tx = dropped ? insidePos[0] : floatPos[0];
    const ty = dropped ? insidePos[1] : floatPos[1] + bob;
    const tz = dropped ? insidePos[2] : floatPos[2];

    group.position.x = THREE.MathUtils.damp(group.position.x, tx, 3.6, delta);
    group.position.y = THREE.MathUtils.damp(group.position.y, ty, 3.6, delta);
    group.position.z = THREE.MathUtils.damp(group.position.z, tz, 3.6, delta);

    const zero = [0.0001, 0.0001, 0.0001];
    const one = [1, 1, 1];
    const vec = hide
      ? zero
      : dropped
        ? insideScaleVec ?? [insideScale, insideScale, insideScale]
        : one;

    group.scale.x = Math.max(0.0001, THREE.MathUtils.damp(group.scale.x, vec[0], 5, delta));
    group.scale.y = Math.max(0.0001, THREE.MathUtils.damp(group.scale.y, vec[1], 5, delta));
    group.scale.z = Math.max(0.0001, THREE.MathUtils.damp(group.scale.z, vec[2], 5, delta));
    group.rotation.y += delta * (dropped ? 0.18 : 0.34);
  });

  return (
    <group ref={ref} position={floatPos} scale={0.0001}>
      {children}
    </group>
  );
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

function Cup({ config, shapeKey, labelTexture }) {
  const glassProfile = useMemo(
    () => config.glass.map(([r, y]) => new THREE.Vector2(r, y)),
    [config],
  );
  const labelWidth = Math.min(1.26, config.label.radius * 1.46);
  const labelHeight = labelWidth * 0.3125;

  return (
    <group>
      <mesh renderOrder={3}>
        <latheGeometry args={[glassProfile, 96]} />
        <shaderMaterial
          transparent depthWrite={false}
          vertexShader={`
            varying vec3 n, eye;
            void main(){
              vec4 p = modelViewMatrix * vec4(position,1.);
              eye = -p.xyz;
              n = normalMatrix * normal;
              gl_Position = projectionMatrix * p;
            }`}
          fragmentShader={`
            varying vec3 n, eye;
            void main(){
              vec3 normal = normalize(n);
              float edge = pow(1. - abs(dot(normal,normalize(eye))), 2.);
              float strip = (1.-smoothstep(.0,.09,abs(normal.x+.65)))*.55
                          + (1.-smoothstep(.0,.035,abs(normal.x-.72)))*.4;
              float rim = smoothstep(.45,.95,abs(normal.y));
              vec3 tint = mix(vec3(.77,.88,.84),vec3(.19,.23,.23),edge);
              gl_FragColor = vec4(mix(tint,vec3(1.),min(1.,strip*2.+rim)),.09+edge*.76+strip+rim*.46);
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
        <mesh position={[0, config.label.y, config.label.radius + 0.014]}>
          <planeGeometry args={[labelWidth, labelHeight]} />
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

function LiquidFill({ config, palette, active, category = 'milkshake', layers }) {
  const group = useRef(null);
  const profile = useMemo(
    () => config.liquid.map(([r, y]) => new THREE.Vector2(r, y)),
    [config],
  );

  const targetTop = useMemo(() => new THREE.Color(palette.top), [palette.top]);
  const targetBottom = useMemo(() => new THREE.Color(palette.bottom), [palette.bottom]);
  const targetGlow = useMemo(() => new THREE.Color(palette.glow), [palette.glow]);

  const categoryMap = { 'milkshake': 0, 'mojito': 1, 'cola': 2, 'iced-tea': 3, 'coffee': 4 };
  const categoryUniform = categoryMap[category] ?? 0;

  const layer1Color = layers?.puree?.top ? new THREE.Color(layers.puree.top) : new THREE.Color(palette.top);
  const layer1Height = 0.45;
  const layer2Color = layers?.cream?.top ? new THREE.Color(layers.cream.top) : new THREE.Color(palette.glow);
  const layer2Height = 0.75;

  const uniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color(palette.top) },
      uBottom: { value: new THREE.Color(palette.bottom) },
      uGlow: { value: new THREE.Color(palette.glow) },
      uTime: { value: 0 },
      uOpacity: { value: palette.opacity || 0.9 },
      uCategory: { value: categoryUniform },
      uLayer1Color: { value: layer1Color },
      uLayer1Height: { value: layer1Height },
      uLayer2Color: { value: layer2Color },
      uLayer2Height: { value: layer2Height },
    }),
    [palette.top, palette.bottom, palette.glow, palette.opacity, categoryUniform, layer1Color, layer1Height, layer2Color, layer2Height],
  );

  useFrame((state, delta) => {
    if (group.current) {
      const target = active ? 1 : 0.0001;
      const next = THREE.MathUtils.damp(group.current.scale.y, target, 2.3, delta);
      group.current.scale.y = Math.max(0.0001, next);
    }
    uniforms.uTime.value = state.clock.elapsedTime;
    const k = 1 - Math.exp(-3 * delta);
    uniforms.uTop.value.lerp(targetTop, k);
    uniforms.uBottom.value.lerp(targetBottom, k);
    uniforms.uGlow.value.lerp(targetGlow, k);
    const opacityTarget = active ? palette.opacity || 0.9 : 0;
    uniforms.uOpacity.value = THREE.MathUtils.damp(uniforms.uOpacity.value, opacityTarget, 4, delta);
  });

  return (
    <group ref={group} scale={[1, 0.0001, 1]}>
      <mesh>
        {/* Put the UV seam at the rear of the glass. */}
        <latheGeometry args={[profile, 64, Math.PI]} />
        <shaderMaterial
          vertexShader={LIQUID_VERTEX}
          fragmentShader={LIQUID_FRAGMENT}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, config.liquidTop - 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[config.topRadius * 0.975, 48]} />
        <meshStandardMaterial
          color={palette.top}
          transparent
          opacity={Math.min(0.92, (palette.opacity || 0.9) * 0.95)}
          roughness={0.3}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function Bubbles({ active, innerBase, liquidTop, topRadius, category }) {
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
    scaleRef.current = THREE.MathUtils.damp(scaleRef.current, active && hasBubbles ? 1 : 0, 4, delta);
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

function Straw({ config, show }) {
  const ref = useRef(null);

  useFrame((_, delta) => {
    const group = ref.current;
    if (!group) return;
    const next = THREE.MathUtils.damp(group.scale.x, show ? 1 : 0.0001, 4, delta);
    group.scale.setScalar(Math.max(0.0001, next));
  });

  return (
    <group
      ref={ref}
      position={[0.4, config.height + 0.16, 0.06]}
      rotation={[0.05, 0, -0.32]}
      scale={0.0001}
    >
      <mesh position={[0, 0.52, 0]}>
        <capsuleGeometry args={[0.05, 1.32, 8, 20]} />
        <meshPhysicalMaterial color="#9E2A45" roughness={0.28} clearcoat={0.95} clearcoatRoughness={0.1} />
      </mesh>
      {[0.06, 0.38, 0.7, 1.02].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.052, 0.013, 8, 32]} />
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

function Scene({ variant, shape, recipe, layered, scrollY = 0, scrollProgress = 0 }) {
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

  const milkInside = Boolean(category);
  const flavorChosen = Boolean(flavor);
  const iceChosen = Boolean(ice);
  const liquidOn = Boolean(category);
  const allCore = Boolean(category && flavor && ice);
  const hideUnselected = isCustom && (layered || allCore);
  const iceCount = iceChosen ? Math.min(5, iceById[ice]?.count ?? 0) : 0;
  const palette = useMemo(() => liquidPalette(category, flavor), [category, flavor]);
  const layers = useMemo(() => categoryLiquidLayers(category), [category]);

  const creamOn = toppings.includes('cream');
  const chocoOn = toppings.includes('choco');
  const berryOn = toppings.includes('berry');
  const bobaOn = toppings.includes('boba');
  const mintOn = toppings.includes('mint');
  const fruitOn = toppings.includes('fruit');
  const cinnamonOn = toppings.includes('cinnamon');
  const cocoaOn = toppings.includes('cocoa');

  const xf = config.topRadius / 0.83;
  const cubeScale = shapeKey === 'flute' ? 0.72 : shapeKey === 'mason' ? 0.96 : 1;
  const iceInside = [
    [-0.26 * xf, config.liquidTop - 0.16, 0.22 * xf],
    [0.28 * xf, config.liquidTop - 0.24, 0.08 * xf],
    [-0.02 * xf, config.liquidTop - 0.38, -0.24 * xf],
    [0.26 * xf, config.liquidTop - 0.14, -0.18 * xf],
    [-0.3 * xf, config.liquidTop - 0.32, -0.1 * xf],
    [0.02 * xf, config.liquidTop - 0.1, 0.26 * xf],
  ];

  useFrame((state, delta) => {
    const group = root.current;
    if (!group) return;
    const t = state.clock.elapsedTime;
    if (isCustom) {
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
  const strawOn = isCustom && liquidOn;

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
              layers={layers}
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
        <Slab />
        <ContactShadows
          position={[0, BASE_Y + 0.004, 0]}
          opacity={0.5}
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
            category={category || 'milkshake'}
            layers={layers}
          />
          <Bubbles
            active={liquidOn && (category === 'mojito' || category === 'cola' || category === 'iced-tea' || category === 'coffee')}
            innerBase={config.innerBase}
            liquidTop={config.liquidTop}
            topRadius={config.topRadius}
            category={category}
          />
          <Straw config={config} show={strawOn} />

          <PopIn show={bobaOn} position={[0, config.innerBase + 0.08, 0]}>
            <Boba radius={config.topRadius} />
          </PopIn>

          <PopIn show={chocoOn} position={[0, drizzleY, 0]}>
            <Drizzle color="#3b2114" radius={config.topRadius} />
          </PopIn>

          <PopIn show={berryOn} position={[0, drizzleY + 0.015, 0]}>
            <Drizzle color="#9E2A45" radius={config.topRadius * 0.86} />
          </PopIn>

          <PopIn show={mintOn} position={[0.08 * xf, config.liquidTop + (creamOn ? 0.42 : 0.24), 0.1]}>
            <Mint />
          </PopIn>

          <PopIn show={fruitOn} position={[0.22 * xf, config.liquidTop + 0.02, 0.14]}>
            <FruitPiece flavor={flavor || 'strawberry'} scale={0.58} />
          </PopIn>

          <PopIn show={cinnamonOn || cocoaOn} position={[-0.15 * xf, config.liquidTop + (creamOn ? 0.48 : 0.18), -0.14]}>
            <CocoaPuff scale={0.6} />
          </PopIn>
        </group>

        <FloatingGroup
          floatPos={[-0.85, 2.1, 0.05]}
          dropped={flavorChosen && flavor === 'matcha'}
          insidePos={[0, BASE_Y + config.innerBase + 0.14, 0]}
          insideScale={0.82}
          hide={flavorChosen ? flavor !== 'matcha' : hideUnselected || Boolean(category)}
          phase={0.2}
          speed={0.9}
        >
          <MatchaMound />
        </FloatingGroup>

        <FloatingGroup
          floatPos={[0.92, 1.86, 0.15]}
          dropped={flavorChosen}
          insidePos={[-0.1 * xf, BASE_Y + config.liquidTop - 0.12, 0.16 * xf]}
          insideScale={0.6}
          hide={flavorChosen ? false : hideUnselected || Boolean(category)}
          phase={1.7}
          speed={1.05}
        >
          <FruitPiece flavor={flavorChosen ? flavor : 'strawberry'} />
        </FloatingGroup>

        <FloatingGroup
          floatPos={[1.08, 1.06, 0]}
          dropped={flavorChosen}
          insidePos={[0, BASE_Y + config.innerBase + 0.08, 0]}
          insideScaleVec={[1.9, 0.42, 1.9]}
          hide={flavorChosen ? false : hideUnselected || Boolean(category)}
          phase={2.6}
          speed={0.95}
        >
          <PureeRibbon color={flavorChosen ? flavorColor(flavor) : '#9E2A45'} />
        </FloatingGroup>

        <FloatingGroup
          floatPos={[0.14, 1.55, 0.36]}
          dropped={milkInside}
          insidePos={[0, BASE_Y + config.liquidTop * 0.55, 0]}
          insideScale={0.0001}
          hide={milkInside ? false : hideUnselected}
          phase={0.9}
          speed={1}
        >
          <MilkSplash />
        </FloatingGroup>

        <FloatingGroup
          floatPos={[-0.92, 1.24, 0.3]}
          dropped={creamOn}
          insidePos={[0, BASE_Y + config.liquidTop + 0.06, 0]}
          insideScale={1.02}
          hide={creamOn ? false : hideUnselected}
          phase={3.4}
          speed={1.1}
        >
          <CreamFoam />
        </FloatingGroup>

        <FloatingGroup
          floatPos={[0.7, 2.0, -0.4]}
          dropped={flavorChosen && (flavor === 'cold-brew' || flavor === 'oat-mocha' || flavor === 'frappe')}
          insidePos={[0, BASE_Y + config.liquidTop * 0.6, 0]}
          insideScale={0.7}
          hide={flavorChosen && (flavor === 'cold-brew' || flavor === 'oat-mocha' || flavor === 'frappe') ? false : hideUnselected}
          phase={4.1}
          speed={0.85}
        >
          <CoffeeBeanCluster />
        </FloatingGroup>

        <FloatingGroup
          floatPos={[-0.5, 1.8, 0.8]}
          dropped={mintOn}
          insidePos={[0.15 * xf, BASE_Y + config.liquidTop + (creamOn ? 0.5 : 0.3), 0.15 * xf]}
          insideScale={0.85}
          hide={mintOn ? false : hideUnselected}
          phase={4.8}
          speed={0.9}
        >
          <MintSprig />
        </FloatingGroup>

        <FloatingGroup
          floatPos={[0.8, 1.4, -0.6]}
          dropped={cinnamonOn || cocoaOn}
          insidePos={[-0.15 * xf, BASE_Y + config.liquidTop + (creamOn ? 0.55 : 0.2), -0.15 * xf]}
          insideScale={0.6}
          hide={cinnamonOn || cocoaOn ? false : hideUnselected}
          phase={5.2}
          speed={0.95}
        >
          <CocoaPuff />
        </FloatingGroup>

        {Array.from({ length: 6 }).map((_, index) => {
          const dropped = iceChosen && index < iceCount;
          const hide = iceChosen ? index >= iceCount : index >= 3 || hideUnselected;
          const inside = iceInside[index];
          return (
            <FloatingGroup
              key={index}
              floatPos={FLOATING_ICE[index]}
              dropped={dropped}
              insidePos={[inside[0], BASE_Y + inside[1], inside[2]]}
              insideScaleVec={[cubeScale * 0.95, cubeScale * 0.95, cubeScale * 0.95]}
              hide={hide}
              phase={index * 1.3}
              speed={0.8 + index * 0.08}
            >
              <IceCube />
            </FloatingGroup>
          );
        })}
      </group>
    </>
  );
}

export default function DrinkScene({
  variant = 'landing',
  shape = 'tumbler',
  recipe,
  layered = false,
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
          camera={{ position: [0, 0.5, 8.6], fov: 35, near: 0.1, far: 60 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          style={{ background: 'transparent' }}
        >
          <Suspense fallback={null}>
            <Scene
              variant={variant}
              shape={shape}
              recipe={recipe}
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
