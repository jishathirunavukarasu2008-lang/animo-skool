
import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';

interface PandaModelProps {
  speaking: boolean;
}

const PandaModel: React.FC<PandaModelProps> = ({ speaking }) => {
  const head = useRef<THREE.Group>(null);
  const mouth = useRef<THREE.Mesh>(null);
  const leftEye = useRef<THREE.Mesh>(null);
  const rightEye = useRef<THREE.Mesh>(null);

  const blinkTimer = useRef(0);
  const blinkDuration = useRef(0);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    if (head.current) {
      head.current.rotation.y = Math.sin(t * 0.7) * 0.12;
      head.current.rotation.z = Math.sin(t * 0.9) * 0.035;
    }

    if (mouth.current) {
      const target = speaking
        ? 0.15 + Math.abs(Math.sin(t * 13)) * 0.55
        : 0.12;

      mouth.current.scale.y = THREE.MathUtils.lerp(
        mouth.current.scale.y,
        target,
        delta * 12
      );
    }

    blinkTimer.current += delta;

    if (blinkTimer.current > 3.5 && blinkDuration.current === 0) {
      blinkDuration.current = 0.18;
      blinkTimer.current = 0;
    }

    if (blinkDuration.current > 0) {
      blinkDuration.current -= delta;
    }

    const eyeScale = blinkDuration.current > 0 ? 0.12 : 1;

    if (leftEye.current) {
      leftEye.current.scale.y = THREE.MathUtils.lerp(
        leftEye.current.scale.y,
        eyeScale,
        delta * 25
      );
    }

    if (rightEye.current) {
      rightEye.current.scale.y = THREE.MathUtils.lerp(
        rightEye.current.scale.y,
        eyeScale,
        delta * 25
      );
    }
  });

  return (
    <group ref={head} position={[0, -0.05, 0]}>

      {/* Panda body */}
      <mesh position={[0, -1.05, 0]}>
        <sphereGeometry args={[0.78, 40, 40]} />
        <meshStandardMaterial color="#f5f5f5" roughness={0.8} />
      </mesh>

      {/* Arms */}
      <mesh position={[-0.78, -0.85, 0.05]} rotation={[0, 0, -0.45]}>
        <capsuleGeometry args={[0.22, 0.45, 8, 16]} />
        <meshStandardMaterial color="#202020" />
      </mesh>

      <mesh position={[0.78, -0.85, 0.05]} rotation={[0, 0, 0.45]}>
        <capsuleGeometry args={[0.22, 0.45, 8, 16]} />
        <meshStandardMaterial color="#202020" />
      </mesh>

      {/* Ears */}
      <mesh position={[-0.72, 1.05, 0]} rotation={[0, 0, -0.35]}>
        <sphereGeometry args={[0.36, 32, 32]} />
        <meshStandardMaterial color="#171717" />
      </mesh>

      <mesh position={[0.72, 1.05, 0]} rotation={[0, 0, 0.35]}>
        <sphereGeometry args={[0.36, 32, 32]} />
        <meshStandardMaterial color="#171717" />
      </mesh>

      {/* Head */}
      <mesh position={[0, 0.35, 0]}>
        <sphereGeometry args={[1, 48, 48]} />
        <meshStandardMaterial color="#ffffff" roughness={0.75} />
      </mesh>

      {/* Eye patches */}
      <mesh position={[-0.42, 0.48, 0.83]} rotation={[0, 0, 0.3]}>
        <sphereGeometry args={[0.29, 32, 32]} />
        <meshStandardMaterial color="#202020" />
      </mesh>

      <mesh position={[0.42, 0.48, 0.83]} rotation={[0, 0, -0.3]}>
        <sphereGeometry args={[0.29, 32, 32]} />
        <meshStandardMaterial color="#202020" />
      </mesh>

      {/* Eyes */}
      <mesh ref={leftEye} position={[-0.42, 0.49, 1.075]}>
        <sphereGeometry args={[0.105, 24, 24]} />
        <meshBasicMaterial color="white" />
      </mesh>

      <mesh ref={rightEye} position={[0.42, 0.49, 1.075]}>
        <sphereGeometry args={[0.105, 24, 24]} />
        <meshBasicMaterial color="white" />
      </mesh>

      {/* Nose */}
      <mesh position={[0, 0.16, 1.02]} scale={[1, 0.72, 0.7]}>
        <sphereGeometry args={[0.13, 24, 24]} />
        <meshStandardMaterial color="#171717" />
      </mesh>

      {/* Mouth */}
      <mesh ref={mouth} position={[0, -0.08, 1.02]} scale={[1, 0.12, 0.5]}>
        <sphereGeometry args={[0.16, 24, 24]} />
        <meshStandardMaterial color="#591d2b" />
      </mesh>

      {/* Cheeks */}
      <mesh position={[-0.7, 0.03, 0.78]}>
        <sphereGeometry args={[0.13, 24, 24]} />
        <meshBasicMaterial color="#ffb6c8" />
      </mesh>

      <mesh position={[0.7, 0.03, 0.78]}>
        <sphereGeometry args={[0.13, 24, 24]} />
        <meshBasicMaterial color="#ffb6c8" />
      </mesh>

    </group>
  );
};

export const PandaCompanion: React.FC = () => {
  const [speaking, setSpeaking] = useState(false);
  const [muted, setMuted] = useState(false);

  const greeting =
    "Hello little explorer! I am Alex, your learning buddy. Are you ready for an amazing adventure today? Let's learn, play and grow together!";

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speak = () => {
    if (!('speechSynthesis' in window)) {
      alert('Sorry! Speech is not supported in this browser.');
      return;
    }

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(greeting);

    utterance.rate = 0.88;
    utterance.pitch = 1.35;
    utterance.volume = 1;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const toggleMute = () => {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }

    setMuted(!muted);
  };

  return (
    <div className="w-full max-w-sm mx-auto">

      <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-b from-sky-100 via-purple-100 to-pink-100 shadow-xl">

        <div className="absolute left-5 top-5 text-purple-400">
          <Sparkles size={25} />
        </div>

        <div className="absolute right-5 top-8 text-yellow-500">
          <Sparkles size={22} />
        </div>

        <div className="h-[300px] w-full">
          <Canvas
            camera={{ position: [0, 0, 6], fov: 42 }}
            dpr={[1, 1.5]}
          >
            <ambientLight intensity={1.8} />
            <directionalLight position={[3, 5, 5]} intensity={2.2} />

            <Float
              speed={2}
              rotationIntensity={0.15}
              floatIntensity={0.35}
            >
              <PandaModel speaking={speaking && !muted} />
            </Float>
          </Canvas>
        </div>

        <div className="px-5 pb-6 text-center">

          <h2 className="text-2xl font-extrabold text-purple-800">
            Alex the Panda 🐼
          </h2>

          <p className="mt-2 text-sm text-purple-700">
            {speaking
              ? 'Alex is talking to you... 💬'
              : 'Your friendly learning companion!'}
          </p>

          <div className="mt-5 flex justify-center gap-3">

            <button
              onClick={speak}
              disabled={muted}
              className="flex items-center gap-2 rounded-2xl bg-purple-600 px-6 py-3 font-bold text-white shadow-lg transition hover:bg-purple-700 hover:scale-105 disabled:opacity-50"
            >
              <Volume2 size={19} />
              {speaking ? 'Stop Talking' : 'Talk to Alex'}
            </button>

            <button
              onClick={toggleMute}
              aria-label="Toggle sound"
              className="rounded-2xl bg-white p-3 text-purple-700 shadow-md transition hover:scale-105"
            >
              {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>

          </div>
        </div>
      </div>
    </div>
  );
};
