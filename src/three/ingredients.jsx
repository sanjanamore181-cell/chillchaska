import { useLayoutEffect, useRef } from 'react';
import { CatmullRomCurve3, Vector2, Vector3, Object3D } from 'three';
import { RoundedBox } from '@react-three/drei';

const leafMaterial = { color: '#4E6647', roughness: 0.55 };

export function MatchaMound(props) {
  return (
    <group {...props}>
      <mesh scale={[1, 0.55, 1]} position={[0, -0.04, 0]}>
        <sphereGeometry args={[0.3, 32, 24]} />
        <meshPhysicalMaterial color="#6f8a5b" roughness={0.9} clearcoat={0.3} clearcoatRoughness={0.4} />
      </mesh>
      <mesh scale={[0.72, 0.44, 0.72]} position={[0.13, 0.09, 0.06]}>
        <sphereGeometry args={[0.24, 24, 18]} />
        <meshPhysicalMaterial color="#8aa674" roughness={0.92} clearcoat={0.3} clearcoatRoughness={0.4} />
      </mesh>
      <mesh scale={[0.55, 0.36, 0.55]} position={[-0.15, 0.04, -0.04]}>
        <sphereGeometry args={[0.22, 24, 18]} />
        <meshPhysicalMaterial color="#7b9765" roughness={0.92} clearcoat={0.3} clearcoatRoughness={0.4} />
      </mesh>
      {[
        [-0.34, 0.1, 0.12],
        [0.3, 0.04, -0.14],
        [0.04, 0.22, 0.18],
        [-0.12, 0.16, -0.22],
      ].map(([x, y, z], index) => (
        <mesh key={index} position={[x, y, z]}>
          <sphereGeometry args={[0.045, 12, 10]} />
          <meshPhysicalMaterial color="#b7c79f" roughness={0.95} clearcoat={0.2} clearcoatRoughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

const berryProfile = Array.from({ length: 37 }, (_, i) => {
  const t = i / 36;
  return new Vector2(.246 * Math.sin(Math.PI * t) * (.62 + .64 * t), -.32 + .57 * (.5 - .5 * Math.cos(Math.PI * t)));
});

export function Strawberry(props) {
  const seeds = useRef();
  useLayoutEffect(() => {
    const point = new Object3D();
    for (let i = 0; i < seeds.current.count; i++) {
      const y = -.29 + .51 * i / seeds.current.count;
      const section = berryProfile.findIndex(p => p.y >= y);
      const a = berryProfile[section - 1], b = berryProfile[section];
      const r = a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y);
      point.position.set(r * Math.sin(i * 2.4), y, r * Math.cos(i * 2.4));
      point.scale.set(.007, .014, .007);
      point.rotation.set(.1, i * 2.4, .24 * Math.sin(i));
      point.updateMatrix();
      seeds.current.setMatrixAt(i, point.matrix);
    }
    seeds.current.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <group {...props}>
      <mesh>
        <latheGeometry args={[berryProfile, 48]} />
        <meshStandardMaterial color="#bc0a1a" roughness={.37} envMapIntensity={.11} />
      </mesh>
      <instancedMesh ref={seeds} args={[null, null, 90]}>
        <sphereGeometry args={[1, 7, 6]} />
        <meshStandardMaterial color="#efb360" roughness={.67} envMapIntensity={.1} />
      </instancedMesh>
      {Array.from({ length: 7 }, (_, i) => (
        <group key={i} rotation-y={i * Math.PI * 2 / 7}>
          <mesh position={[0, .226, .086]} rotation-x={.31 + .24 * Math.sin(i)} scale={[.054, .013, .13]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color="#366122" envMapIntensity={.16} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Banana(props) {
  const slices = [
    [-0.13, 0.04, 0, 0.1],
    [0.15, -0.03, 0.04, -0.2],
    [0.0, 0.17, -0.04, 0.05],
  ];
  return (
    <group {...props}>
      {slices.map(([x, y, z, rz], index) => (
        <group key={index} position={[x, y, z]} rotation={[Math.PI / 2, 0, rz]}>
          <mesh>
            <cylinderGeometry args={[0.19, 0.19, 0.07, 28]} />
            <meshPhysicalMaterial color="#f7e4a6" roughness={0.5} clearcoat={0.4} clearcoatRoughness={0.3} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.11, 0.11, 0.076, 24]} />
            <meshPhysicalMaterial color="#e5c169" roughness={0.55} clearcoat={0.2} clearcoatRoughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Blueberry(props) {
  const berries = [
    [0, 0, 0, 0.15],
    [0.22, -0.09, 0.05, 0.13],
    [-0.18, -0.13, 0.06, 0.135],
    [0.05, 0.18, -0.05, 0.12],
    [-0.12, 0.12, 0.12, 0.1],
  ];
  return (
    <group {...props}>
      {berries.map(([x, y, z, r], index) => (
        <group key={index} position={[x, y, z]}>
          <mesh>
            <sphereGeometry args={[r, 24, 18]} />
            <meshPhysicalMaterial color="#3f3684" roughness={0.32} clearcoat={0.9} clearcoatRoughness={0.1} transmission={0.2} thickness={0.3} ior={1.4} />
          </mesh>
          <mesh position={[0, r * 0.92, 0]}>
            <cylinderGeometry args={[0.03, 0.045, 0.03, 6]} />
            <meshPhysicalMaterial color="#282058" roughness={0.6} clearcoat={0.3} clearcoatRoughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Mango(props) {
  const cubes = [
    [0, 0.02, 0, 0.3, 0.4, 0.1],
    [0.21, -0.12, 0.05, -0.2, 0.6, 0.2],
    [-0.17, -0.13, -0.03, 0.5, -0.3, -0.2],
    [0.03, 0.2, -0.08, -0.35, 0.2, 0.45],
  ];
  return (
    <group {...props}>
      {cubes.map(([x, y, z, rx, ry, rz], index) => (
        <RoundedBox key={index} args={[0.2, 0.19, 0.2]} radius={0.045} smoothness={4} position={[x, y, z]} rotation={[rx, ry, rz]}>
          <meshPhysicalMaterial color="#f4a52a" roughness={0.34} clearcoat={0.75} clearcoatRoughness={0.2} sheen={0.3} sheenColor="#ffe0a0" />
        </RoundedBox>
      ))}
    </group>
  );
}

function Chocolate(props) {
  const chunks = [
    [0, 0, 0, 0.2, 0.4, 0.1],
    [0.18, -0.1, 0.05, -0.3, 0.2, 0.25],
    [-0.16, -0.08, -0.02, 0.4, -0.4, -0.15],
  ];
  return (
    <group {...props}>
      {chunks.map(([x, y, z, rx, ry, rz], index) => (
        <RoundedBox key={index} args={[0.25, 0.14, 0.2]} radius={0.035} smoothness={4} position={[x, y, z]} rotation={[rx, ry, rz]}>
          <meshPhysicalMaterial color="#4a2a1a" roughness={0.32} clearcoat={0.65} clearcoatRoughness={0.25} />
        </RoundedBox>
      ))}
    </group>
  );
}

function Lemon(props) {
  return (
    <group {...props}>
      {[
        [0, 0, 0, 0.3, 0],
        [0.17, -0.15, 0.03, -0.5, 0.7],
      ].map(([x, y, z, rz, s], index) => (
        <group key={index} position={[x, y, z]} rotation={[Math.PI / 2, 0, rz]} scale={[s || 1, s || 1, s || 1]}>
          <mesh>
            <cylinderGeometry args={[0.23, 0.23, 0.05, 32]} />
            <meshPhysicalMaterial color="#e6cb45" roughness={0.45} clearcoat={0.5} clearcoatRoughness={0.25} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.185, 0.185, 0.056, 32]} />
            <meshPhysicalMaterial color="#fbf2b8" roughness={0.5} clearcoat={0.3} clearcoatRoughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Peach(props) {
  return (
    <group {...props}>
      <mesh position={[-0.08, 0, 0]} scale={[0.92, 1, 0.92]}>
        <sphereGeometry args={[0.25, 32, 24]} />
        <meshPhysicalMaterial color="#f39a78" roughness={0.4} clearcoat={0.6} clearcoatRoughness={0.2} sheen={0.5} sheenColor="#ffd6c2" />
      </mesh>
      <mesh position={[0.1, 0.01, 0.02]} scale={[0.9, 0.98, 0.9]}>
        <sphereGeometry args={[0.24, 32, 24]} />
        <meshPhysicalMaterial color="#f8ad8c" roughness={0.42} clearcoat={0.55} clearcoatRoughness={0.25} />
      </mesh>
      <mesh position={[0.02, -0.02, 0.23]} scale={[0.3, 1.1, 0.2]}>
        <sphereGeometry args={[0.1, 16, 12]} />
        <meshPhysicalMaterial color="#de6f55" roughness={0.55} clearcoat={0.3} clearcoatRoughness={0.4} />
      </mesh>
      <mesh position={[0.05, 0.25, 0]} rotation={[0.2, 0, -0.5]}>
        <coneGeometry args={[0.06, 0.2, 8]} />
        <meshPhysicalMaterial color="#4E6647" roughness={0.6} clearcoat={0.2} clearcoatRoughness={0.5} />
      </mesh>
    </group>
  );
}

// Coffee Bean - premium procedural
export function CoffeeBean(props) {
  const beans = [
    [0, 0, 0, 0, 0, 0, 1],
    [0.15, 0.05, 0.02, 0.3, 0.5, 0.1, 0.85],
    [-0.12, -0.04, -0.03, -0.2, 0.7, -0.3, 0.9],
    [0.08, -0.1, 0.1, 0.6, -0.2, 0.4, 0.78],
    [-0.09, 0.12, -0.08, -0.5, 0.3, -0.6, 0.82],
  ];
  return (
    <group {...props}>
      {beans.map(([x, y, z, rx, ry, rz, s], index) => (
        <group key={index} position={[x, y, z]} rotation={[rx, ry, rz]} scale={s}>
          <mesh>
            <sphereGeometry args={[0.14, 28, 20]} />
            <meshPhysicalMaterial color="#1F1510" roughness={0.45} clearcoat={0.5} clearcoatRoughness={0.25} />
          </mesh>
          <mesh position={[0, 0, 0.12]} rotation={[0, Math.PI, 0]}>
            <sphereGeometry args={[0.14, 28, 20]} />
            <meshPhysicalMaterial color="#1F1510" roughness={0.45} clearcoat={0.5} clearcoatRoughness={0.25} />
          </mesh>
          <mesh position={[0, 0, 0]} scale={[1, 1, 0.5]}>
            <cylinderGeometry args={[0.04, 0.04, 0.28, 12]} />
            <meshPhysicalMaterial color="#16100C" roughness={0.5} clearcoat={0.3} clearcoatRoughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function CoffeeBeanCluster(props) {
  return (
    <group {...props}>
      <CoffeeBean position={[-0.3, 0.1, 0]} scale={0.6} rotation={[0.2, 0.5, 0.1]} />
      <CoffeeBean position={[0.25, -0.05, 0.15]} scale={0.5} rotation={[-0.3, 1.2, 0.4]} />
      <CoffeeBean position={[-0.1, 0.2, -0.1]} scale={0.45} rotation={[0.8, 0.1, -0.5]} />
      <CoffeeBean position={[0.35, 0.15, -0.05]} scale={0.55} rotation={[-0.2, 0.8, 0.3]} />
      <CoffeeBean position={[-0.2, -0.15, 0.2]} scale={0.4} rotation={[0.6, -0.4, 0.9]} />
    </group>
  );
}

export function MintLeaf(props) {
  return (
    <group {...props}>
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

export function MintSprig(props) {
  const leaves = [
    [0, 0.15, 0, 0.2, 0.5, 0.1],
    [0.2, 0.05, 0.1, -0.3, 0.8, -0.2],
    [-0.18, 0.0, -0.08, 0.4, -0.6, 0.3],
    [0.1, -0.1, 0.15, -0.2, 1.1, -0.4],
    [-0.1, -0.15, -0.1, 0.5, -0.3, 0.6],
    [0, 0.28, 0, 0.1, 0.3, 0, 0.7],
  ];
  return (
    <group {...props}>
      {leaves.map(([x, y, z, rx, ry, rz, s = 1], index) => (
        <MintLeaf key={index} position={[x, y, z]} rotation={[rx, ry, rz]} scale={s} />
      ))}
      <mesh position={[0, -0.25, 0]}>
        <cylinderGeometry args={[0.015, 0.02, 0.4, 8]} />
        <meshPhysicalMaterial color="#3f5a3a" roughness={0.6} clearcoat={0.2} clearcoatRoughness={0.5} />
      </mesh>
    </group>
  );
}

export function CocoaPuff(props) {
  return (
    <group {...props}>
      {[
        [0, 0, 0, 0.18],
        [0.12, 0.08, 0.05, 0.12],
        [-0.1, 0.06, -0.04, 0.11],
        [0.02, 0.16, 0.03, 0.1],
        [-0.05, 0.22, 0.02, 0.07],
      ].map(([x, y, z, r], index) => (
        <mesh key={index} position={[x, y, z]} scale={[1, 0.85, 1]}>
          <sphereGeometry args={[r, 20, 16]} />
          <meshPhysicalMaterial color="#3D2D1F" roughness={0.6} clearcoat={0.25} clearcoatRoughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

// Ice Cube - premium with transmission
export function IceCube(props) {
  return (
    <RoundedBox {...props} args={[.34,.34,.34]} radius={.045} smoothness={2}>
      <meshPhysicalMaterial
        color="#a2c3cd"
        roughness={0.05}
        metalness={0.01}
        clearcoat={1}
        clearcoatRoughness={0.03}
        transparent opacity={0.48} depthWrite={false}
        thickness={1.2}
        ior={1.31}
        envMapIntensity={.15}
        side={2}
      />
    </RoundedBox>
  );
}

export function FruitPiece({ flavor = 'strawberry', ...props }) {
  switch (flavor) {
    case 'banana':
      return <Banana {...props} />;
    case 'blueberry':
      return <Blueberry {...props} />;
    case 'mango':
      return <Mango {...props} />;
    case 'chocolate':
      return <Chocolate {...props} />;
    case 'lemon':
      return <Lemon {...props} />;
    case 'peach':
      return <Peach {...props} />;
    case 'matcha':
      return <MatchaMound {...props} />;
    case 'cold-brew':
    case 'oat-mocha':
    case 'frappe':
      return <CoffeeBeanCluster {...props} />;
    case 'strawberry':
    default:
      return <Strawberry {...props} />;
  }
}

export function MilkSplash(props) {
  return (
    <group {...props}>
      <mesh scale={[1, 0.82, 1]}>
        <sphereGeometry args={[0.28, 32, 24]} />
        <meshPhysicalMaterial color="#fbf4e8" roughness={0.16} clearcoat={1} clearcoatRoughness={0.05} transmission={0.1} thickness={0.5} ior={1.33} />
      </mesh>
      <mesh position={[0.22, 0.17, 0]} scale={[1, 0.86, 1]}>
        <sphereGeometry args={[0.16, 24, 18]} />
        <meshPhysicalMaterial color="#fff8ee" roughness={0.18} clearcoat={1} clearcoatRoughness={0.05} transmission={0.1} thickness={0.5} ior={1.33} />
      </mesh>
      <mesh position={[-0.23, 0.12, 0.05]} scale={[1, 0.9, 1]}>
        <sphereGeometry args={[0.13, 24, 18]} />
        <meshPhysicalMaterial color="#fff8ee" roughness={0.18} clearcoat={1} clearcoatRoughness={0.05} transmission={0.1} thickness={0.5} ior={1.33} />
      </mesh>
      <mesh position={[0.05, 0.27, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.25, 0.045, 16, 48]} />
        <meshPhysicalMaterial color="#fff8ee" roughness={0.2} clearcoat={1} clearcoatRoughness={0.05} />
      </mesh>
      {[
        [0.34, 0.34, 0.06, 0.05],
        [-0.3, 0.3, 0.1, 0.042],
        [0.02, 0.44, -0.04, 0.036],
        [-0.12, 0.38, -0.1, 0.03],
      ].map(([x, y, z, r], index) => (
        <mesh key={index} position={[x, y, z]}>
          <sphereGeometry args={[r, 12, 10]} />
          <meshPhysicalMaterial color="#fffaf2" roughness={0.18} clearcoat={1} clearcoatRoughness={0.05} />
        </mesh>
      ))}
    </group>
  );
}

export function PureeRibbon({ color = '#9E2A45', ...props }) {
  return (
    <group {...props}>
      <mesh rotation={[0.5, 0.2, 0.3]}>
        <torusGeometry args={[0.24, 0.075, 18, 48, Math.PI * 1.55]} />
        <meshPhysicalMaterial color={color} roughness={0.22} clearcoat={0.95} clearcoatRoughness={0.08} />
      </mesh>
      <mesh position={[0.22, -0.12, 0.1]} scale={[1, 0.9, 1]}>
        <sphereGeometry args={[0.11, 20, 16]} />
        <meshPhysicalMaterial color={color} roughness={0.24} clearcoat={0.9} clearcoatRoughness={0.1} />
      </mesh>
      <mesh position={[-0.26, 0.14, -0.06]} scale={[1, 0.9, 1]}>
        <sphereGeometry args={[0.075, 18, 14]} />
        <meshPhysicalMaterial color={color} roughness={0.24} clearcoat={0.9} clearcoatRoughness={0.1} />
      </mesh>
    </group>
  );
}

export const creamSpiral = new CatmullRomCurve3(Array.from({ length: 96 }, (_, i) => {
  const t = i / 95;
  const angle = t * 5.7 * Math.PI;
  const radius = .355 * (1 - t);
  return new Vector3(radius * Math.sin(angle), .39 * t + .06 * t ** 12, -radius * Math.cos(angle));
}));

export function CreamFoam(props) {
  return (
    <group {...props}>
      <mesh>
        <tubeGeometry args={[creamSpiral, 128, .104, 14, false]} />
        <meshStandardMaterial color="#f7dfb8" roughness={.72} envMapIntensity={.08} />
      </mesh>
      <mesh position={[0, .45, 0]}>
        <sphereGeometry args={[.104, 20, 14]} />
        <meshStandardMaterial color="#f7dfb8" roughness={.72} envMapIntensity={.08} />
      </mesh>
    </group>
  );
}
