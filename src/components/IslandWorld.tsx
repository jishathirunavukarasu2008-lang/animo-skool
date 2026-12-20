import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Html, OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { useApp } from '../context/AppContext';
import { ModuleType } from '../types';

export type DestinationId = 'math' | 'coding' | 'logic' | 'abacus' | 'stories';

interface IslandWorldProps {
  onSelectDestination: (destination: DestinationId) => void;
  heightClass?: string;
  guidedDestination?: DestinationId | null;
}

function Tree({
  position,
  scale = 1,
  color = '#239B65',
}: {
  position: [number, number, number];
  scale?: number;
  color?: string;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.65, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.2, 1.3, 10]} />
        <meshStandardMaterial color="#795548" />
      </mesh>
      <mesh position={[0, 1.45, 0]} castShadow>
        <coneGeometry args={[0.85, 1.5, 9]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
      <mesh position={[0.35, 1.55, 0.05]} castShadow>
        <sphereGeometry args={[0.48, 12, 12]} />
        <meshStandardMaterial color="#58BD78" />
      </mesh>
      <mesh position={[-0.3, 1.8, 0.1]} castShadow>
        <sphereGeometry args={[0.4, 12, 12]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

function Flower({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.25, 6]} />
        <meshStandardMaterial color="#388E3C" />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <sphereGeometry args={[0.12, 10, 10]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

function Mushroom({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.05, 0.07, 0.2, 8]} />
        <meshStandardMaterial color="#FFF7ED" />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <coneGeometry args={[0.16, 0.14, 10]} />
        <meshStandardMaterial color="#F43F5E" />
      </mesh>
    </group>
  );
}

function Rock({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <mesh position={position} scale={scale} rotation={[0.3, 0.5, 0.2]} castShadow>
      <dodecahedronGeometry args={[0.45, 0]} />
      <meshStandardMaterial color="#8B929A" flatShading />
    </mesh>
  );
}

function Mountain({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.2, 0]} castShadow>
        <coneGeometry args={[1.5, 3.5, 7]} />
        <meshStandardMaterial color="#7799AD" flatShading />
      </mesh>
      <mesh position={[0, 2.45, 0]}>
        <coneGeometry args={[0.7, 1.15, 7]} />
        <meshStandardMaterial color="#F7FCFF" flatShading />
      </mesh>
      <mesh position={[0.8, 0.8, 0.15]}>
        <coneGeometry args={[0.55, 2.2, 7]} />
        <meshStandardMaterial color="#8BAEBF" flatShading />
      </mesh>
    </group>
  );
}

function WoodenBridge({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[-0.36, -0.18, 0, 0.18, 0.36].map((z, i) => (
        <mesh key={i} position={[0, 0.28 + (i === 2 ? 0.04 : 0.02), z]} castShadow>
          <boxGeometry args={[1.15, 0.08, 0.14]} />
          <meshStandardMaterial color="#A16207" />
        </mesh>
      ))}
      <mesh position={[-0.5, 0.55, -0.35]}><cylinderGeometry args={[0.04, 0.04, 0.55]} /><meshStandardMaterial color="#78350F" /></mesh>
      <mesh position={[0.5, 0.55, -0.35]}><cylinderGeometry args={[0.04, 0.04, 0.55]} /><meshStandardMaterial color="#78350F" /></mesh>
      <mesh position={[-0.5, 0.55, 0.35]}><cylinderGeometry args={[0.04, 0.04, 0.55]} /><meshStandardMaterial color="#78350F" /></mesh>
      <mesh position={[0.5, 0.55, 0.35]}><cylinderGeometry args={[0.04, 0.04, 0.55]} /><meshStandardMaterial color="#78350F" /></mesh>
      <mesh position={[0, 0.72, -0.35]}><boxGeometry args={[1.1, 0.06, 0.06]} /><meshStandardMaterial color="#92400E" /></mesh>
      <mesh position={[0, 0.72, 0.35]}><boxGeometry args={[1.1, 0.06, 0.06]} /><meshStandardMaterial color="#92400E" /></mesh>
    </group>
  );
}

function WindingPath() {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.12, 6.2),
      new THREE.Vector3(-1.2, 0.12, 4.2),
      new THREE.Vector3(0.4, 0.12, 2.2),
      new THREE.Vector3(-0.3, 0.12, 0.0),
      new THREE.Vector3(1.1, 0.12, -1.8),
      new THREE.Vector3(-1.5, 0.12, -2.1),
    ]);
    return new THREE.TubeGeometry(curve, 90, 0.36, 10, false);
  }, []);

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial color="#E6C99C" roughness={1} />
    </mesh>
  );
}

function IslandWaterfallAndStream({ animated }: { animated: boolean }) {
  const foamRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (animated && foamRef.current) {
      foamRef.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 3) * 0.1);
    }
  });

  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.8, 0.16, -3.5),
      new THREE.Vector3(-2.8, 0.16, -1.6),
      new THREE.Vector3(-4.1, 0.16, 0.4),
      new THREE.Vector3(-5.1, 0.16, 2.3),
      new THREE.Vector3(-5.7, 0.16, 3.3),
    ]);
    return new THREE.TubeGeometry(curve, 48, 0.22, 8, false);
  }, []);

  return (
    <>
      <mesh geometry={geometry}>
        <meshStandardMaterial color="#38BDF8" roughness={0.18} metalness={0.12} />
      </mesh>
      {/* Waterfall cascade off island rim */}
      <mesh position={[-5.95, -0.95, 3.55]} rotation={[0.1, 0.4, -0.15]}>
        <boxGeometry args={[0.55, 2.3, 0.28]} />
        <meshStandardMaterial color="#38BDF8" transparent opacity={0.85} />
      </mesh>
      <mesh ref={foamRef} position={[-6.05, -2.02, 3.65]}>
        <sphereGeometry args={[0.45, 16, 16]} />
        <meshStandardMaterial color="#E0F2FE" transparent opacity={0.85} />
      </mesh>
    </>
  );
}

// Low-poly 3D Animal Mascots on the Island
function AnimalMascot3D({
  type,
  position,
  animated,
}: {
  type: 'panda' | 'rabbit' | 'fox' | 'owl' | 'elephant';
  position: [number, number, number];
  animated: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (animated && ref.current) {
      ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * 2.2 + position[0]) * 0.08;
      ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.9 + position[2]) * 0.25;
    }
  });

  if (type === 'rabbit') {
    return (
      <group ref={ref} position={position}>
        <mesh position={[0, 0.28, 0]} castShadow><sphereGeometry args={[0.25, 16, 16]} /><meshStandardMaterial color="#FBCFE8" /></mesh>
        <mesh position={[0, 0.58, 0]} castShadow><sphereGeometry args={[0.2, 16, 16]} /><meshStandardMaterial color="#FDF2F8" /></mesh>
        <mesh position={[-0.08, 0.85, 0]} rotation={[0, 0, 0.15]}><capsuleGeometry args={[0.05, 0.22, 6, 8]} /><meshStandardMaterial color="#F472B6" /></mesh>
        <mesh position={[0.08, 0.85, 0]} rotation={[0, 0, -0.15]}><capsuleGeometry args={[0.05, 0.22, 6, 8]} /><meshStandardMaterial color="#F472B6" /></mesh>
      </group>
    );
  }
  if (type === 'fox') {
    return (
      <group ref={ref} position={position}>
        <mesh position={[0, 0.26, 0]} castShadow><sphereGeometry args={[0.24, 16, 16]} /><meshStandardMaterial color="#F97316" /></mesh>
        <mesh position={[0, 0.55, 0]} castShadow><sphereGeometry args={[0.21, 16, 16]} /><meshStandardMaterial color="#FB923C" /></mesh>
        <mesh position={[-0.12, 0.76, 0]}><coneGeometry args={[0.08, 0.2, 6]} /><meshStandardMaterial color="#EA580C" /></mesh>
        <mesh position={[0.12, 0.76, 0]}><coneGeometry args={[0.08, 0.2, 6]} /><meshStandardMaterial color="#EA580C" /></mesh>
      </group>
    );
  }
  if (type === 'owl') {
    return (
      <group ref={ref} position={position}>
        <mesh position={[0, 0.35, 0]} castShadow><sphereGeometry args={[0.24, 16, 16]} /><meshStandardMaterial color="#A855F7" /></mesh>
        <mesh position={[-0.08, 0.42, 0.2]}><sphereGeometry args={[0.06, 10, 10]} /><meshStandardMaterial color="#FEF08A" /></mesh>
        <mesh position={[0.08, 0.42, 0.2]}><sphereGeometry args={[0.06, 10, 10]} /><meshStandardMaterial color="#FEF08A" /></mesh>
        <mesh position={[0, 0.34, 0.24]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.05, 0.1, 6]} /><meshStandardMaterial color="#F59E0B" /></mesh>
      </group>
    );
  }
  if (type === 'elephant') {
    return (
      <group ref={ref} position={position}>
        <mesh position={[0, 0.3, 0]} castShadow><sphereGeometry args={[0.3, 16, 16]} /><meshStandardMaterial color="#38BDF8" /></mesh>
        <mesh position={[-0.28, 0.48, 0]}><sphereGeometry args={[0.16, 12, 12]} /><meshStandardMaterial color="#7DD3FC" /></mesh>
        <mesh position={[0.28, 0.48, 0]}><sphereGeometry args={[0.16, 12, 12]} /><meshStandardMaterial color="#7DD3FC" /></mesh>
        <mesh position={[0, 0.45, 0.26]} rotation={[0.5, 0, 0]}><cylinderGeometry args={[0.06, 0.04, 0.3, 10]} /><meshStandardMaterial color="#0284C7" /></mesh>
      </group>
    );
  }
  // Panda in center plaza
  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 0.32, 0]} castShadow><sphereGeometry args={[0.3, 16, 16]} /><meshStandardMaterial color="#FFFFFF" /></mesh>
      <mesh position={[0, 0.68, 0]} castShadow><sphereGeometry args={[0.24, 16, 16]} /><meshStandardMaterial color="#FFFFFF" /></mesh>
      <mesh position={[-0.18, 0.88, 0]}><sphereGeometry args={[0.09, 10, 10]} /><meshStandardMaterial color="#1E293B" /></mesh>
      <mesh position={[0.18, 0.88, 0]}><sphereGeometry args={[0.09, 10, 10]} /><meshStandardMaterial color="#1E293B" /></mesh>
      <mesh position={[-0.08, 0.7, 0.2]}><sphereGeometry args={[0.05, 10, 10]} /><meshStandardMaterial color="#1E293B" /></mesh>
      <mesh position={[0.08, 0.7, 0.2]}><sphereGeometry args={[0.05, 10, 10]} /><meshStandardMaterial color="#1E293B" /></mesh>
    </group>
  );
}

function DestinationNode({
  id,
  position,
  emoji,
  title,
  subtitle,
  color,
  locked,
  hasMission,
  isGuided,
  completedCount,
  onClick,
  animated,
}: {
  id: DestinationId;
  position: [number, number, number];
  emoji: string;
  title: string;
  subtitle: string;
  color: string;
  locked: boolean;
  hasMission: boolean;
  isGuided: boolean;
  completedCount: number;
  onClick: () => void;
  animated: boolean;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <group
      position={position}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      onClick={e => {
        e.stopPropagation();
        if (!locked) onClick();
      }}
    >
      {/* Platform */}
      <mesh position={[0, 0.18, 0]} castShadow>
        <cylinderGeometry args={[1.05, 1.15, 0.36, 32]} />
        <meshStandardMaterial color={locked ? '#94A3B8' : color} />
      </mesh>

      {/* Distinct landmark details per zone */}
      {id === 'math' && (
        <mesh position={[0, 1.1, -0.55]} castShadow>
          <coneGeometry args={[0.9, 1.9, 7]} />
          <meshStandardMaterial color="#F59E0B" flatShading />
        </mesh>
      )}
      {id === 'coding' && (
        <group position={[0.55, 0.55, -0.3]}>
          <mesh castShadow><boxGeometry args={[0.4, 0.5, 0.35]} /><meshStandardMaterial color="#38BDF8" /></mesh>
          <mesh position={[0, 0.4, 0]}><boxGeometry args={[0.3, 0.28, 0.28]} /><meshStandardMaterial color="#E0F2FE" /></mesh>
        </group>
      )}
      {id === 'logic' && (
        <mesh position={[0, 0.8, -0.35]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.68, 0.22, 10, 18, Math.PI]} />
          <meshStandardMaterial color="#7E22CE" flatShading />
        </mesh>
      )}
      {id === 'abacus' && (
        <group position={[-0.55, 0.65, -0.25]}>
          <mesh><boxGeometry args={[0.7, 0.55, 0.08]} /><meshStandardMaterial color="#D97706" /></mesh>
          <mesh position={[-0.15, 0, 0.06]}><sphereGeometry args={[0.09, 10, 10]} /><meshStandardMaterial color="#EF4444" /></mesh>
          <mesh position={[0.15, 0, 0.06]}><sphereGeometry args={[0.09, 10, 10]} /><meshStandardMaterial color="#22C55E" /></mesh>
        </group>
      )}

      {/* Gateway Arch */}
      <mesh position={[-0.72, 1.0, 0]} castShadow>
        <boxGeometry args={[0.18, 1.5, 0.18]} />
        <meshStandardMaterial color={locked ? '#64748B' : color} />
      </mesh>
      <mesh position={[0.72, 1.0, 0]} castShadow>
        <boxGeometry args={[0.18, 1.5, 0.18]} />
        <meshStandardMaterial color={locked ? '#64748B' : color} />
      </mesh>
      <mesh position={[0, 1.8, 0]} castShadow>
        <boxGeometry args={[1.65, 0.22, 0.24]} />
        <meshStandardMaterial color={locked ? '#64748B' : color} />
      </mesh>

      {/* Beacon Orb */}
      <Float speed={animated ? 2 : 0} floatIntensity={animated ? 0.25 : 0}>
        <mesh position={[0, 2.35, 0]}>
          <sphereGeometry args={[0.34, 20, 20]} />
          <meshStandardMaterial
            color={isGuided ? '#FACC15' : color}
            emissive={hovered || isGuided ? '#FACC15' : color}
            emissiveIntensity={hovered || isGuided ? 0.7 : 0.25}
          />
        </mesh>
      </Float>

      {/* Interactive HTML Marker */}
      <Html position={[0, 3.15, 0]} center distanceFactor={11}>
        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            if (!locked) onClick();
          }}
          disabled={locked}
          style={{
            background: locked ? '#f1f5f9' : 'white',
            border: `3px solid ${isGuided ? '#eab308' : locked ? '#94a3b8' : color}`,
            borderRadius: '18px',
            padding: '10px 14px',
            minWidth: '148px',
            cursor: locked ? 'not-allowed' : 'pointer',
            boxShadow: isGuided
              ? '0 0 0 4px rgba(250, 204, 21, 0.45), 0 8px 20px rgba(0,0,0,0.2)'
              : '0 6px 18px rgba(0,0,0,0.18)',
            fontWeight: 800,
            color: '#1e293b',
            whiteSpace: 'nowrap',
            fontSize: '12px',
            textAlign: 'center',
            opacity: locked ? 0.8 : 1,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: '20px' }}>{locked ? '🔒' : emoji}</span>
            {hasMission && !locked && (
              <span
                style={{
                  background: '#ef4444',
                  color: 'white',
                  borderRadius: '999px',
                  fontSize: '9px',
                  padding: '2px 6px',
                }}
              >
                MISSION
              </span>
            )}
          </div>
          <div style={{ marginTop: '2px', fontSize: '13px' }}>{title}</div>
          <div style={{ fontSize: '10px', color: '#64748b', fontWeight: 700 }}>{subtitle}</div>
          <div style={{ fontSize: '10px', color: locked ? '#94a3b8' : color, marginTop: '3px' }}>
            {locked ? 'Locked by Parent' : `${completedCount} completed · ENTER →`}
          </div>
        </button>
      </Html>
    </group>
  );
}

function IslandScene({
  onSelectDestination,
  guidedDestination,
}: {
  onSelectDestination: (destination: DestinationId) => void;
  guidedDestination?: DestinationId | null;
}) {
  const { childProfile, activityRecords, dailyMissions, parentSettings, reducedMotion } = useApp();
  const animated = !reducedMotion;

  const isAllowed = (mod: ModuleType) =>
    !parentSettings.allowedModules || parentSettings.allowedModules.includes(mod);

  const countFor = (mod: ModuleType) => activityRecords.filter(a => a.module === mod).length;
  const hasMissionFor = (mod: ModuleType) =>
    dailyMissions.some(m => m.module === mod && !m.completed);

  const hasRainbow = childProfile.islandDecorations?.includes('island_rainbow_arch');
  const hasLanterns = childProfile.islandDecorations?.includes('island_lanterns');
  const hasBalloon = childProfile.islandDecorations?.includes('island_balloon');

  const trees: [number, number, number][] = [
    [-5.5, 0.1, -2.2],
    [-5.8, 0.1, 0.5],
    [-4.9, 0.1, 2.7],
    [-3.5, 0.1, 4.4],
    [5.5, 0.1, -2.5],
    [5.8, 0.1, 0.3],
    [5.0, 0.1, 2.8],
    [3.8, 0.1, 4.4],
    [-2.4, 0.1, 5.2],
    [2.5, 0.1, 5.1],
  ];

  const flowers: [number, number, number][] = [
    [-2, 0.1, 2.5],
    [-2.5, 0.1, 3.1],
    [2.1, 0.1, 2.5],
    [2.6, 0.1, 3.1],
    [-4, 0.1, -3],
    [4, 0.1, -3],
    [0, 0.1, 5.3],
    [0.8, 0.1, 5.4],
  ];

  return (
    <>
      <color attach="background" args={['#9DDCFA']} />
      <fog attach="fog" args={['#9DDCFA', 20, 40]} />

      <ambientLight intensity={1.15} />
      <hemisphereLight args={['#E0F7FF', '#527A4D', 1.1]} />
      <directionalLight position={[9, 16, 9]} intensity={2.1} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <Stars radius={45} depth={20} count={180} factor={2.5} fade />

      {/* Ocean Base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.1, 0]}>
        <circleGeometry args={[18, 72]} />
        <meshStandardMaterial color="#38BDF8" roughness={0.25} metalness={0.15} />
      </mesh>

      {/* Floating Island Underside & Grass Top */}
      <mesh position={[0, -1.0, 0]} scale={[7.8, 1.7, 6.2]} castShadow receiveShadow>
        <sphereGeometry args={[1, 40, 28]} />
        <meshStandardMaterial color="#785B4B" flatShading />
      </mesh>
      <mesh position={[0, -0.24, 0]} scale={[8.0, 0.55, 6.3]} castShadow>
        <sphereGeometry args={[1, 40, 20]} />
        <meshStandardMaterial color="#8D765C" flatShading />
      </mesh>
      <mesh position={[0, 0.0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[7.6, 72]} />
        <meshStandardMaterial color="#70C96C" roughness={1} />
      </mesh>
      <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[5.5, 72]} />
        <meshStandardMaterial color="#A5DC82" roughness={1} />
      </mesh>

      <WindingPath />
      <IslandWaterfallAndStream animated={animated} />
      <WoodenBridge position={[-3.3, 0.04, -0.6]} rotationY={0.7} />

      {/* Background Mountains */}
      <Mountain position={[-3.7, 0.1, -4.0]} scale={1.0} />
      <Mountain position={[-1.3, 0.1, -4.6]} scale={1.3} />
      <Mountain position={[2.0, 0.1, -4.3]} scale={1.05} />
      <Mountain position={[4.0, 0.1, -3.7]} scale={0.75} />

      {/* Trees, Flowers, Mushrooms & Rocks */}
      {trees.map((pos, idx) => (
        <Tree key={idx} position={pos} scale={0.75 + (idx % 3) * 0.12} color={idx % 2 === 0 ? '#239B65' : '#168A59'} />
      ))}
      {flowers.map((pos, idx) => (
        <Flower key={idx} position={pos} color={['#FF7DAA', '#FFD45E', '#A98AFF', '#FFFFFF'][idx % 4]} />
      ))}
      <Mushroom position={[1.4, 0.05, 0.8]} />
      <Mushroom position={[-1.3, 0.05, 1.5]} />
      <Rock position={[-6.2, 0.1, -3.8]} scale={0.8} />
      <Rock position={[6.2, 0.1, -3.7]} scale={0.9} />
      <Rock position={[-6.2, 0.1, 3.4]} scale={0.7} />
      <Rock position={[6.1, 0.1, 3.5]} scale={0.8} />

      {/* 3D Animal Mascots across the Island */}
      <AnimalMascot3D type="panda" position={[0, 0.08, 0.4]} animated={animated} />
      <AnimalMascot3D type="rabbit" position={[-2.4, 0.15, -1.6]} animated={animated} />
      <AnimalMascot3D type="fox" position={[2.4, 0.15, -1.5]} animated={animated} />
      <AnimalMascot3D type="owl" position={[-2.0, 0.15, 2.3]} animated={animated} />
      <AnimalMascot3D type="elephant" position={[2.0, 0.15, 2.3]} animated={animated} />

      {/* Optional Unlocked Island Decorations from Rewards Shop */}
      {hasRainbow && (
        <group position={[0, 1.2, -3.2]}>
          <mesh><torusGeometry args={[3.5, 0.12, 10, 40, Math.PI]} /><meshStandardMaterial color="#F43F5E" /></mesh>
          <mesh><torusGeometry args={[3.28, 0.12, 10, 40, Math.PI]} /><meshStandardMaterial color="#FACC15" /></mesh>
          <mesh><torusGeometry args={[3.06, 0.12, 10, 40, Math.PI]} /><meshStandardMaterial color="#38BDF8" /></mesh>
        </group>
      )}
      {hasLanterns && (
        <>
          <mesh position={[4.5, 1.9, -1.0]}><sphereGeometry args={[0.18, 12, 12]} /><meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={1} /></mesh>
          <mesh position={[-4.5, 1.9, 1.0]}><sphereGeometry args={[0.18, 12, 12]} /><meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={1} /></mesh>
        </>
      )}
      {hasBalloon && (
        <Float speed={animated ? 1.5 : 0} floatIntensity={animated ? 0.5 : 0}>
          <group position={[6.2, 4.2, -2.5]}>
            <mesh><sphereGeometry args={[0.75, 20, 20]} /><meshStandardMaterial color="#EC4899" /></mesh>
            <mesh position={[0, -1.0, 0]}><boxGeometry args={[0.35, 0.3, 0.35]} /><meshStandardMaterial color="#92400E" /></mesh>
          </group>
        </Float>
      )}

      {/* Main Destinations */}
      <DestinationNode
        id="math"
        position={[-3.7, 0.15, -1.3]}
        emoji="🔢"
        title="Number Mountain"
        subtitle="Barnaby Bunny · Maths"
        color="#F59E0B"
        locked={!isAllowed('math')}
        hasMission={hasMissionFor('math')}
        isGuided={guidedDestination === 'math'}
        completedCount={countFor('math')}
        onClick={() => onSelectDestination('math')}
        animated={animated}
      />

      <DestinationNode
        id="coding"
        position={[3.7, 0.15, -1.3]}
        emoji="🌳"
        title="Coding Forest"
        subtitle="Felix Fox · Block Code"
        color="#22A06B"
        locked={!isAllowed('coding')}
        hasMission={hasMissionFor('coding')}
        isGuided={guidedDestination === 'coding'}
        completedCount={countFor('coding')}
        onClick={() => onSelectDestination('coding')}
        animated={animated}
      />

      <DestinationNode
        id="logic"
        position={[-3.1, 0.15, 3.0]}
        emoji="🧩"
        title="Puzzle Cave"
        subtitle="Ollie Owl · Logic"
        color="#A855F7"
        locked={!isAllowed('logic')}
        hasMission={hasMissionFor('logic')}
        isGuided={guidedDestination === 'logic'}
        completedCount={countFor('logic')}
        onClick={() => onSelectDestination('logic')}
        animated={animated}
      />

      <DestinationNode
        id="abacus"
        position={[3.1, 0.15, 3.0]}
        emoji="🧮"
        title="Abacus Garden"
        subtitle="Ellie Elephant · Beads"
        color="#14B8A6"
        locked={!isAllowed('abacus')}
        hasMission={hasMissionFor('abacus')}
        isGuided={guidedDestination === 'abacus'}
        completedCount={countFor('abacus')}
        onClick={() => onSelectDestination('abacus')}
        animated={animated}
      />

      <DestinationNode
        id="stories"
        position={[0, 0.15, 4.9]}
        emoji="📖"
        title="Story & Song Bay"
        subtitle="Monkey & Parrot"
        color="#EC4899"
        locked={!isAllowed('stories') && !isAllowed('songs')}
        hasMission={hasMissionFor('stories')}
        isGuided={guidedDestination === 'stories'}
        completedCount={countFor('stories') + countFor('songs')}
        onClick={() => onSelectDestination('stories')}
        animated={animated}
      />

      {/* Fluffy Clouds */}
      <group position={[-7, 6, -5]}>
        <mesh><sphereGeometry args={[0.8, 16, 16]} /><meshStandardMaterial color="white" /></mesh>
        <mesh position={[0.8, 0.05, 0]}><sphereGeometry args={[0.6, 16, 16]} /><meshStandardMaterial color="white" /></mesh>
        <mesh position={[-0.7, 0.05, 0]}><sphereGeometry args={[0.55, 16, 16]} /><meshStandardMaterial color="white" /></mesh>
      </group>
      <group position={[6.8, 5.5, -4]}>
        <mesh><sphereGeometry args={[0.7, 16, 16]} /><meshStandardMaterial color="white" /></mesh>
        <mesh position={[0.7, 0.05, 0]}><sphereGeometry args={[0.5, 16, 16]} /><meshStandardMaterial color="white" /></mesh>
      </group>
    </>
  );
}

export const IslandWorld: React.FC<IslandWorldProps> = ({
  onSelectDestination,
  heightClass = 'h-[520px] sm:h-[640px]',
  guidedDestination = null,
}) => {
  return (
    <div className={`relative w-full overflow-hidden rounded-[28px] bg-sky-200 shadow-xl ${heightClass}`}>
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 11.5, 17.5], fov: 42 }}
        gl={{ antialias: true }}
      >
        <IslandScene
          onSelectDestination={onSelectDestination}
          guidedDestination={guidedDestination}
        />
        <OrbitControls
          makeDefault
          enablePan={false}
          minDistance={10}
          maxDistance={22}
          minPolarAngle={0.35}
          maxPolarAngle={1.35}
          target={[0, 0.4, 0]}
        />
      </Canvas>

      <div className="pointer-events-none absolute left-4 top-4 rounded-2xl bg-white/90 px-4 py-2.5 shadow-lg border border-sky-200">
        <p className="text-sm font-extrabold text-slate-800">🌍 3D ANIMO ISLAND</p>
        <p className="text-xs text-slate-600">Drag to rotate • Scroll to zoom • Click a glowing gate</p>
      </div>
    </div>
  );
};
