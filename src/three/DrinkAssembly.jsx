import { useLayoutEffect, useState, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FruitPiece, IceCube, MintSprig, creamSpiral } from './ingredients.jsx';
import { clamp, dropHeight, fallTime, fillFraction, fillTime, schedulePour } from './pourMotion.js';

export function usePour(recipe, replay, instant) {
  const pour = useRef({ time: 0, plan: null });
  const [plan, setPlan] = useState(null);
  useLayoutEffect(() => {
    if (!recipe) return;
    const p = pour.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    p.plan = schedulePour(p.replay === replay ? p.plan : null, recipe, p.time);
    p.replay = replay;
    setPlan(p.plan);
    if (instant || reduced) p.time += 20;
  }, [recipe, replay, instant]);
  useFrame((_, delta) => {
    // Avoid skipping the entire descent after tab suspension or shader compilation.
    pour.current.time += Math.min(delta, .075);
  }, -2);
  return { pour, plan };
}

function Stream({ pour, config, color }) {
  const ref = useRef();
  useFrame(() => {
    const { time, plan } = pour.current;
    const age = time - plan.start;
    const stream = ref.current;
    stream.visible = age < fillTime && age >= 0;
    if (!stream.visible) return;
    const top = config.height + 3;
    const surface = THREE.MathUtils.lerp(config.innerBase, config.liquidTop, fillFraction(age));
    const front = THREE.MathUtils.lerp(top, surface - .04, clamp(age / .24) ** 2);
    const tail = THREE.MathUtils.lerp(top, surface, clamp((age - .96) / .22) ** 2);
    stream.position.set(-.09, (front + tail) / 2, .04);
    const width = .085 + .007 * Math.sin(age * 22);
    stream.scale.set(width, tail - front, width);
  });
  return <mesh ref={ref} visible={false}>
    <cylinderGeometry args={[1.14, .85, 1, 24]} />
    <meshStandardMaterial color={color} roughness={.24} envMapIntensity={.18} />
  </mesh>;
}

function Impact({ pour, event, color, strength }) {
  const root = useRef();
  useFrame(() => {
    const age = pour.current.time - event.at - fallTime;
    const group = root.current;
    group.visible = age > 0 && age < .48;
    if (!group.visible) return;
    const ring = group.children[0];
    ring.scale.setScalar(.07 + age * .84);
    ring.material.opacity = .75 * clamp(1 - age / .48);
    for (let i = 1; i < group.children.length; i++) {
      const drop = group.children[i];
      const angle = i * 2.4;
      const lift = (1.75 + .5 * Math.sin(i * 7)) * strength;
      const y = age * (lift - 5.8 * age);
      const r = .065 + age * .61;
      drop.visible = y > 0;
      drop.position.set(r * Math.cos(angle), y, r * Math.sin(angle));
      drop.scale.y = 1 + Math.abs(lift - 11.6 * age) * .58;
    }
  });
  return <group ref={root} visible={false}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position-y={.008}>
      <torusGeometry args={[1, .044, 6, 48]} />
      <meshBasicMaterial color="#fff9ec" transparent depthWrite={false} />
    </mesh>
    {Array.from({ length: 7 }, (_, i) => <mesh key={i}>
      <sphereGeometry args={[strength * (.017 + .005 * (i % 3)), 8, 6]} />
      <meshStandardMaterial color={color} roughness={.15} envMapIntensity={.3} />
    </mesh>)}
  </group>;
}

function FallingPiece({ event, pour, config, flavor, color, cream, filled }) {
  const body = useRef();
  const { type, x, z, at } = event;
  const radius = config.topRadius;
  const scale = radius / .83;
  const pearl = type === 'boba';
  const dissolve = type === 'flavor';
  const mint = type === 'mint';
  const size = { ice: .93, mint: .8, fruit: .67, boba: 1, flavor: 1.06 }[type] * scale;
  const base = pearl ? .06 : type === 'ice' ? .17 : .14;
  const rest = (mint ? .18 : pearl || dissolve ? 0 : .04) * scale;
  useFrame(() => {
    const group = body.current;
    const { time, plan } = pour.current;
    const age = time - at;
    const elapsed = Math.max(0, age - fallTime);
    group.visible = age >= 0 && !(dissolve && elapsed > .47 && plan.category);
    if (!group.visible) return;
    const afloat = plan.category && !pearl && !dissolve;
    const impact = plan.category ? config.liquidTop + rest : config.innerBase + base * scale;
    const depth = Math.max(0, impact - config.innerBase - base * scale);
    const rise = mint && cream ? .32 * scale : 0;
    group.position.y = impact + dropHeight(age, 1.68, depth, afloat) + rise;
    group.position.x = x * radius + .09 * (1 - clamp(age / fallTime));
    group.position.z = z * radius;
    const turn = 1 - clamp(age / fallTime);
    group.rotation.set(.82 * turn, x * 5 + turn * 1.6, z * 2 * turn);
    const shrink = dissolve && plan.category ? clamp(1 - elapsed / .43) : 1;
    group.scale.setScalar(size * shrink * clamp(age / .1));
  });
  return <>
    <group ref={body} visible={false}>
      {type === 'ice' ? <IceCube rotation={[.16, 0, .16 * Math.sign(x)]} />
        : pearl ? <mesh><sphereGeometry args={[.063, 16, 12]}/><meshStandardMaterial color="#26120b" roughness={.17}/></mesh>
        : mint ? <MintSprig />
        : <FruitPiece flavor={type === 'fruit' && ['matcha','chocolate','cold-brew','oat-mocha','frappe'].includes(flavor) ? 'strawberry' : flavor || 'strawberry'} />}
    </group>
    {filled && !mint && <group position={[x * radius, config.liquidTop, z * radius]}>
      <Impact pour={pour} event={event} color={color} strength={pearl ? .43 : 1}/>
    </group>}
  </>;
}

// Trace the stream tip around the actual tube as it is dispensed.
function Dispense({ event, pour, config, cream }) {
  const root = useRef();
  const whipped = event.type === 'cream';
  const berry = event.type === 'berry';
  const color = whipped ? '#f7dfb8' : berry ? '#a11440' : '#411f13';
  const scale = config.topRadius / .83;
  const curve = useMemo(() => {
    if (whipped) return creamSpiral;
    return new THREE.CatmullRomCurve3(Array.from({ length: 80 }, (_, i) => {
      const t = i / 79;
      const a = t * 12 + (berry ? 2 : 0);
      const r = .56 - .44 * t;
      return new THREE.Vector3(r * Math.cos(a), cream ? .2 + .49 * t : .024 + (berry ? .02 : 0), r * Math.sin(a));
    }));
  }, [whipped, berry, cream]);
  useFrame(() => {
    const group = root.current;
    const age = pour.current.time - event.at;
    group.visible = age >= 0;
    if (!group.visible) return;
    const [tube, tip, stream] = group.children;
    const t = clamp((age - .15) / (whipped ? .82 : .52));
    tube.geometry.setDrawRange(0, Math.floor(128 * t) * 14 * 6);
    curve.getPointAt(t, tip.position);
    tip.visible = age >= .15;
    stream.visible = t < 1;
    const length = 3 * clamp(age / .15);
    stream.position.copy(tip.position);
    stream.position.y += 3 - length / 2;
    stream.scale.y = length;
  });
  const width = whipped ? .104 : .028;
  return <group ref={root} visible={false} scale={scale * (whipped ? 1.48 : 1)}
    position-y={config.liquidTop + (whipped ? .035 : 0)}>
    <mesh>
      <tubeGeometry args={[curve, 128, width, 14, false]} />
      <meshStandardMaterial color={color} roughness={whipped ? .72 : .28} envMapIntensity={.08} />
    </mesh>
    <mesh><sphereGeometry args={[width, 16, 12]} /><meshStandardMaterial color={color} envMapIntensity={.08}/></mesh>
    <mesh><cylinderGeometry args={[width * .66, width, 1, 16]} /><meshStandardMaterial color={color} envMapIntensity={.08}/></mesh>
  </group>;
}

function Dust({ event, pour, config, cream }) {
  const ref = useRef();
  const target = useMemo(() => new THREE.Object3D(), []);
  useFrame(() => {
    const age = pour.current.time - event.at;
    const mesh = ref.current;
    mesh.visible = age >= 0;
    if (!mesh.visible || mesh.userData.done) return;
    for (let i = 0; i < mesh.count; i++) {
      const r = Math.sqrt((i + .5) / mesh.count);
      const a = i * 2.4 + (event.type === 'cocoa' ? 1 : 0);
      const t = clamp((age - (i % 13) * .027) / .46);
      const h = cream ? (.78 - .55 * r) * config.topRadius / .83 : .019;
      target.position.set(Math.cos(a) * r * config.topRadius * .69, h + 1.45 * (1 - t * t), Math.sin(a) * r * config.topRadius * .69);
      target.scale.setScalar(t === 0 ? 0 : .008 + .005 * (i % 3));
      target.updateMatrix();
      mesh.setMatrixAt(i, target.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.userData.done = age > .84;
  });
  return <instancedMesh ref={ref} position-y={config.liquidTop} visible={false} args={[null, null, 90]} frustumCulled={false}>
    <sphereGeometry args={[1, 5, 4]} />
    <meshStandardMaterial color={event.type === 'cocoa' ? '#34160d' : '#9e5126'} />
  </instancedMesh>;
}

export function Assembly({ plan, pour, config, recipe, base, palette }) {
  if (!plan) return null;
  const cream = recipe.toppings.includes('cream');
  const surface = plan.category ? config : { ...config, liquidTop: config.innerBase };
  return <>
    {plan.category && <Stream pour={pour} config={config} color={base.top} />}
    {plan.events.map(event => {
      const props = { event, pour, config: surface, cream };
      if (['cream','choco','berry'].includes(event.type)) return <Dispense key={event.id} {...props}/>;
      if (['cocoa','cinnamon'].includes(event.type)) return <Dust key={event.id + cream + surface.liquidTop + event.at} {...props}/>;
      return <FallingPiece key={event.id} {...props} filled={!!plan.category} color={palette.top} flavor={recipe.flavor}/>;
    })}
  </>;
}
