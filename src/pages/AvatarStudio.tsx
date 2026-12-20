import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float } from '@react-three/drei';
import * as THREE from 'three';
import { useApp } from '../context/AppContext';
import { ChildAvatarPreview } from '../components/ChildAvatarPreview';
import {
  AvatarAccessory,
  AvatarBackground,
  AvatarConfig,
  AvatarFace,
  AvatarHairStyle,
  AvatarHat,
  AvatarOutfit,
  AvatarShoes,
} from '../types';
import { apiService } from '../services/apiService';
import { audioService } from '../services/audioService';
import {
  Palette,
  Save,
  Sparkles,
  Camera,
  ShieldAlert,
  Trash2,
  CheckCircle2,
  ArrowLeft,
  Lock,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function Avatar3DFigure({ config, animated }: { config: AvatarConfig; animated: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (animated && groupRef.current) {
      groupRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.7) * 0.28;
    }
  });

  const outfitHex =
    config.outfit === 'astronaut'
      ? '#F8FAFC'
      : config.outfit === 'wizard'
      ? '#7E22CE'
      : config.outfitColor;

  const shoeColor =
    config.shoes === 'boots' ? '#78350F' : config.shoes === 'magic_shoes' ? '#EC4899' : '#3B82F6';

  return (
    <Float speed={animated ? 1.5 : 0} floatIntensity={animated ? 0.18 : 0}>
      <group ref={groupRef} position={[0, -0.35, 0]}>
        {/* Cape accessory */}
        {config.accessory === 'cape' && (
          <mesh position={[0, 0.3, -0.34]} rotation={[0.15, 0, 0]}>
            <boxGeometry args={[0.92, 1.05, 0.08]} />
            <meshStandardMaterial color="#EF4444" />
          </mesh>
        )}

        {/* Shoes */}
        <mesh position={[-0.2, -0.78, 0.08]} castShadow>
          <boxGeometry args={[0.24, 0.16, 0.36]} />
          <meshStandardMaterial color={shoeColor} />
        </mesh>
        <mesh position={[0.2, -0.78, 0.08]} castShadow>
          <boxGeometry args={[0.24, 0.16, 0.36]} />
          <meshStandardMaterial color={shoeColor} />
        </mesh>

        {/* Legs */}
        <mesh position={[-0.2, -0.45, 0]} castShadow>
          <capsuleGeometry args={[0.12, 0.42, 6, 12]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[0.2, -0.45, 0]} castShadow>
          <capsuleGeometry args={[0.12, 0.42, 6, 12]} />
          <meshStandardMaterial color="#334155" />
        </mesh>

        {/* Torso / Outfit */}
        <mesh position={[0, 0.18, 0]} castShadow>
          <capsuleGeometry args={[0.36, 0.55, 8, 16]} />
          <meshStandardMaterial color={outfitHex} />
        </mesh>

        {/* Arms */}
        <mesh position={[-0.48, 0.22, 0]} rotation={[0, 0, 0.35]} castShadow>
          <capsuleGeometry args={[0.1, 0.42, 6, 12]} />
          <meshStandardMaterial color={outfitHex} />
        </mesh>
        <mesh position={[0.48, 0.22, 0]} rotation={[0, 0, -0.35]} castShadow>
          <capsuleGeometry args={[0.1, 0.42, 6, 12]} />
          <meshStandardMaterial color={outfitHex} />
        </mesh>

        {/* Hands */}
        <mesh position={[-0.64, -0.02, 0]}><sphereGeometry args={[0.11, 12, 12]} /><meshStandardMaterial color={config.skinTone} /></mesh>
        <mesh position={[0.64, -0.02, 0]}><sphereGeometry args={[0.11, 12, 12]} /><meshStandardMaterial color={config.skinTone} /></mesh>

        {/* Head */}
        <mesh position={[0, 0.98, 0]} castShadow>
          <sphereGeometry args={[0.42, 24, 24]} />
          <meshStandardMaterial color={config.skinTone} />
        </mesh>

        {/* Eyes */}
        <mesh position={[-0.14, 1.02, 0.37]}><sphereGeometry args={[0.048, 12, 12]} /><meshStandardMaterial color="#0F172A" /></mesh>
        <mesh position={[0.14, 1.02, 0.37]}><sphereGeometry args={[config.face === 'wink' ? 0.02 : 0.048, 12, 12]} /><meshStandardMaterial color="#0F172A" /></mesh>

        {/* Glasses */}
        {config.accessory === 'glasses' && (
          <group position={[0, 1.02, 0.41]}>
            <mesh position={[-0.14, 0, 0]}><torusGeometry args={[0.09, 0.018, 8, 20]} /><meshStandardMaterial color="#1E293B" /></mesh>
            <mesh position={[0.14, 0, 0]}><torusGeometry args={[0.09, 0.018, 8, 20]} /><meshStandardMaterial color="#1E293B" /></mesh>
            <mesh><boxGeometry args={[0.1, 0.02, 0.02]} /><meshStandardMaterial color="#1E293B" /></mesh>
          </group>
        )}

        {/* Headphones */}
        {config.accessory === 'headphones' && (
          <group position={[0, 1.04, 0]}>
            <mesh rotation={[0, 0, 0]}><torusGeometry args={[0.44, 0.04, 8, 24, Math.PI]} /><meshStandardMaterial color="#334155" /></mesh>
            <mesh position={[-0.44, -0.04, 0]}><cylinderGeometry args={[0.11, 0.11, 0.1, 14]} /><meshStandardMaterial color="#EC4899" /></mesh>
            <mesh position={[0.44, -0.04, 0]}><cylinderGeometry args={[0.11, 0.11, 0.1, 14]} /><meshStandardMaterial color="#EC4899" /></mesh>
          </group>
        )}

        {/* Hair Styles */}
        {config.hairStyle === 'curly' && (
          <group>
            {[
              [-0.22, 1.32, 0.05],
              [0, 1.38, 0.05],
              [0.22, 1.32, 0.05],
              [-0.32, 1.18, -0.08],
              [0.32, 1.18, -0.08],
              [0, 1.25, -0.25],
            ].map((p, i) => (
              <mesh key={i} position={p as [number, number, number]}>
                <sphereGeometry args={[0.17, 12, 12]} />
                <meshStandardMaterial color={config.hairColor} />
              </mesh>
            ))}
          </group>
        )}
        {config.hairStyle === 'spiky' && (
          <group>
            {[-0.2, 0, 0.2].map((x, i) => (
              <mesh key={i} position={[x, 1.42, 0]}>
                <coneGeometry args={[0.12, 0.3, 6]} />
                <meshStandardMaterial color={config.hairColor} />
              </mesh>
            ))}
          </group>
        )}
        {(config.hairStyle === 'short' || config.hairStyle === 'bob' || config.hairStyle === 'pigtails' || config.hairStyle === 'braids') && (
          <mesh position={[0, 1.15, -0.04]}>
            <sphereGeometry args={[0.43, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial color={config.hairColor} />
          </mesh>
        )}
        {config.hairStyle === 'pigtails' && (
          <>
            <mesh position={[-0.48, 1.05, -0.08]}><sphereGeometry args={[0.16, 12, 12]} /><meshStandardMaterial color={config.hairColor} /></mesh>
            <mesh position={[0.48, 1.05, -0.08]}><sphereGeometry args={[0.16, 12, 12]} /><meshStandardMaterial color={config.hairColor} /></mesh>
          </>
        )}
        {config.hairStyle === 'braids' && (
          <>
            <mesh position={[-0.42, 0.85, -0.05]}><capsuleGeometry args={[0.08, 0.4, 6, 8]} /><meshStandardMaterial color={config.hairColor} /></mesh>
            <mesh position={[0.42, 0.85, -0.05]}><capsuleGeometry args={[0.08, 0.4, 6, 8]} /><meshStandardMaterial color={config.hairColor} /></mesh>
          </>
        )}

        {/* Hats */}
        {config.hat === 'crown' && (
          <mesh position={[0, 1.46, 0]}>
            <cylinderGeometry args={[0.25, 0.2, 0.22, 6]} />
            <meshStandardMaterial color="#FACC15" metalness={0.3} roughness={0.3} />
          </mesh>
        )}
        {config.hat === 'wizard_hat' && (
          <group position={[0, 1.42, 0]}>
            <mesh><cylinderGeometry args={[0.46, 0.46, 0.04, 20]} /><meshStandardMaterial color="#4F46E5" /></mesh>
            <mesh position={[0, 0.34, 0]}><coneGeometry args={[0.28, 0.68, 16]} /><meshStandardMaterial color="#6366F1" /></mesh>
          </group>
        )}
        {config.hat === 'cap' && (
          <group position={[0, 1.32, 0]}>
            <mesh><sphereGeometry args={[0.42, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} /><meshStandardMaterial color="#EF4444" /></mesh>
            <mesh position={[0, 0.02, 0.34]}><boxGeometry args={[0.45, 0.05, 0.28]} /><meshStandardMaterial color="#B91C1C" /></mesh>
          </group>
        )}
        {config.hat === 'beanie' && (
          <group position={[0, 1.32, 0]}>
            <mesh><sphereGeometry args={[0.43, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} /><meshStandardMaterial color="#14B8A6" /></mesh>
            <mesh position={[0, 0.44, 0]}><sphereGeometry args={[0.1, 10, 10]} /><meshStandardMaterial color="#FDE047" /></mesh>
          </group>
        )}
      </group>
    </Float>
  );
}

const SKIN_TONES = ['#FDE2C8', '#F6C6A5', '#E0A370', '#B87449', '#7A4928'];
const HAIR_COLORS = ['#1E293B', '#4A2C2A', '#B45309', '#EAB308', '#EC4899', '#7C3AED'];
const OUTFIT_COLORS = ['#4A90E2', '#10B981', '#EC4899', '#F59E0B', '#8B5CF6'];

export const AvatarStudio: React.FC = () => {
  const navigate = useNavigate();
  const { childProfile, updateProfile, triggerConfetti, speakText, parentSettings, reducedMotion } = useApp();

  const [draft, setDraft] = useState<AvatarConfig>({ ...childProfile.avatarConfig });
  const [savedNotice, setSavedNotice] = useState(false);
  const [photoRequests, setPhotoRequests] = useState<any[]>([]);
  const [photoStatusMsg, setPhotoStatusMsg] = useState('');

  React.useEffect(() => {
    apiService.getPhotoRequests(childProfile.id).then(setPhotoRequests).catch(() => {});
  }, [childProfile.id]);

  const isOwned = (id: string, freeList: string[]) =>
    freeList.includes(id) || childProfile.unlockedItems?.includes(id);

  const handleSave = async () => {
    audioService.playSuccess();
    triggerConfetti();
    await updateProfile({ ...childProfile, avatarConfig: draft });
    setSavedNotice(true);
    speakText(`Looking super cool, ${childProfile.name}! Your new avatar is saved!`);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setPhotoStatusMsg('Please choose a photo smaller than 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      if (!dataUrl) return;
      const req = await apiService.submitPhotoRequest(childProfile.id, childProfile.name, dataUrl);
      setPhotoRequests(prev => [req, ...prev]);
      setPhotoStatusMsg('Photo saved privately for Parent Approval! Ask a parent to approve it in Parent Dashboard.');
      audioService.playPop();
    };
    reader.readAsDataURL(file);
  };

  const handleDeletePhoto = async (id: string) => {
    await apiService.deletePhotoRequest(id);
    setPhotoRequests(prev => prev.filter(p => p.id !== id));
    setPhotoStatusMsg('Photo permanently deleted.');
  };

  const bgColors: Record<AvatarBackground, string> = {
    sky: '#BAE6FD',
    meadow: '#BBF7D0',
    space: '#312E81',
    rainbow: '#FBCFE8',
    forest: '#99F6E4',
  };

  return (
    <div className="min-h-[calc(100vh-110px)] bg-gradient-to-b from-purple-100 via-sky-50 to-pink-50 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white/90 p-4 sm:p-5 rounded-3xl border-2 border-white shadow-md">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="p-2.5 rounded-2xl bg-purple-100 hover:bg-purple-200 text-purple-900 cursor-pointer"
              aria-label="Back to Dashboard"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
                <Palette className="w-6 h-6 text-purple-600" />
                3D Avatar Studio
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-semibold">
                Customize {childProfile.name}'s 3D explorer look and save it across ANIMO SKOOL!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSave}
            className="btn-cartoon bg-emerald-400 hover:bg-emerald-500 text-slate-900 font-black px-6 py-3 rounded-2xl border-2 border-emerald-700 flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-5 h-5" /> {savedNotice ? 'Saved! ✓' : 'Save My Avatar'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Live 3D Stage */}
          <div className="lg:col-span-5 bg-white rounded-[32px] p-4 border-4 border-yellow-300 shadow-xl flex flex-col gap-4">
            <div
              className="h-[360px] sm:h-[420px] rounded-3xl overflow-hidden relative border-2 border-white shadow-inner"
              style={{ backgroundColor: bgColors[draft.background] || '#BAE6FD' }}
            >
              <Canvas shadows camera={{ position: [0, 0.7, 3.3], fov: 42 }}>
                <ambientLight intensity={1.1} />
                <directionalLight position={[4, 6, 4]} intensity={1.8} castShadow />
                <Avatar3DFigure config={draft} animated={!reducedMotion} />
                <OrbitControls enablePan={false} minDistance={2.4} maxDistance={4.5} />
              </Canvas>

              <div className="absolute top-3 left-3 bg-white/90 px-3 py-1 rounded-full text-xs font-black text-slate-700 shadow">
                🔄 Drag to spin 3D Avatar
              </div>
            </div>

            <div className="flex items-center justify-between bg-sky-50 p-3.5 rounded-2xl border border-sky-200">
              <div className="flex items-center gap-3">
                <ChildAvatarPreview config={draft} size="md" />
                <div>
                  <p className="font-black text-slate-800">{childProfile.name}'s Badge</p>
                  <p className="text-xs text-slate-500 font-semibold">Shown on HUD & Explorer Cards</p>
                </div>
              </div>
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-full">
                  <CheckCircle2 className="w-4 h-4" /> Saved!
                </span>
              )}
            </div>
          </div>

          {/* Customization Controls */}
          <div className="lg:col-span-7 bg-white rounded-[32px] p-5 sm:p-6 border-2 border-white shadow-xl space-y-5">
            {/* Face & Skin Tone */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <h2 className="text-sm font-black text-slate-700 mb-2">Expression</h2>
                <div className="grid grid-cols-2 gap-2">
                  {(['happy', 'curious', 'cool', 'wink'] as AvatarFace[]).map(face => (
                    <button
                      key={face}
                      type="button"
                      onClick={() => setDraft(p => ({ ...p, face }))}
                      className={`py-2 px-3 rounded-xl text-xs font-black capitalize border-2 cursor-pointer ${
                        draft.face === face ? 'bg-purple-600 text-white border-purple-700' : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {face}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-sm font-black text-slate-700 mb-2">Skin Tone</h2>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {SKIN_TONES.map(tone => (
                    <button
                      key={tone}
                      type="button"
                      onClick={() => setDraft(p => ({ ...p, skinTone: tone }))}
                      className={`w-9 h-9 rounded-full border-3 cursor-pointer ${
                        draft.skinTone === tone ? 'border-slate-900 scale-110' : 'border-white shadow'
                      }`}
                      style={{ backgroundColor: tone }}
                      aria-label={`Skin tone ${tone}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Hairstyle & Hair Color */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <h2 className="text-sm font-black text-slate-700 mb-2">Hairstyle</h2>
                <div className="grid grid-cols-3 gap-2">
                  {(['curly', 'bob', 'spiky', 'pigtails', 'short', 'braids'] as AvatarHairStyle[]).map(hs => (
                    <button
                      key={hs}
                      type="button"
                      onClick={() => setDraft(p => ({ ...p, hairStyle: hs }))}
                      className={`py-2 px-2 rounded-xl text-xs font-black capitalize border-2 cursor-pointer ${
                        draft.hairStyle === hs ? 'bg-sky-500 text-white border-sky-700' : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {hs}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-sm font-black text-slate-700 mb-2">Hair Color</h2>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {HAIR_COLORS.map(col => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setDraft(p => ({ ...p, hairColor: col }))}
                      className={`w-9 h-9 rounded-full border-3 cursor-pointer ${
                        draft.hairColor === col ? 'border-slate-900 scale-110' : 'border-white shadow'
                      }`}
                      style={{ backgroundColor: col }}
                      aria-label={`Hair color ${col}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Outfit & Outfit Color */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <h2 className="text-sm font-black text-slate-700 mb-2">Clothing / Outfit</h2>
                <div className="grid grid-cols-3 gap-2">
                  {(['explorer', 'artist', 'coder', 'astronaut', 'wizard'] as AvatarOutfit[]).map(outfit => {
                    const owned = isOwned(outfit, ['explorer', 'artist', 'coder']);
                    return (
                      <button
                        key={outfit}
                        type="button"
                        disabled={!owned}
                        onClick={() => setDraft(p => ({ ...p, outfit }))}
                        className={`py-2 px-2 rounded-xl text-xs font-black capitalize border-2 flex items-center justify-center gap-1 ${
                          !owned
                            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                            : draft.outfit === outfit
                            ? 'bg-emerald-500 text-white border-emerald-700 cursor-pointer'
                            : 'bg-slate-50 text-slate-700 border-slate-200 cursor-pointer'
                        }`}
                      >
                        {!owned && <Lock className="w-3 h-3" />} {outfit}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 className="text-sm font-black text-slate-700 mb-2">Outfit Color</h2>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {OUTFIT_COLORS.map(col => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setDraft(p => ({ ...p, outfitColor: col }))}
                      className={`w-9 h-9 rounded-full border-3 cursor-pointer ${
                        draft.outfitColor === col ? 'border-slate-900 scale-110' : 'border-white shadow'
                      }`}
                      style={{ backgroundColor: col }}
                      aria-label={`Outfit color ${col}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Hats, Accessories & Shoes */}
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <h2 className="text-sm font-black text-slate-700 mb-2">Hats</h2>
                <div className="flex flex-wrap gap-1.5">
                  {(['none', 'cap', 'beanie', 'crown', 'wizard_hat'] as AvatarHat[]).map(hat => {
                    const owned = isOwned(hat, ['none', 'cap', 'beanie']);
                    return (
                      <button
                        key={hat}
                        type="button"
                        disabled={!owned}
                        onClick={() => setDraft(p => ({ ...p, hat }))}
                        className={`py-1.5 px-2.5 rounded-xl text-xs font-bold capitalize border-2 flex items-center gap-1 ${
                          !owned
                            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                            : draft.hat === hat
                            ? 'bg-amber-400 text-slate-900 border-amber-600 cursor-pointer'
                            : 'bg-slate-50 text-slate-700 border-slate-200 cursor-pointer'
                        }`}
                      >
                        {!owned && <Lock className="w-3 h-3" />} {hat.replace('_', ' ')}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 className="text-sm font-black text-slate-700 mb-2">Accessories</h2>
                <div className="flex flex-wrap gap-1.5">
                  {(['none', 'star_badge', 'glasses', 'headphones', 'cape'] as AvatarAccessory[]).map(acc => {
                    const owned = isOwned(acc, ['none', 'star_badge', 'glasses']);
                    return (
                      <button
                        key={acc}
                        type="button"
                        disabled={!owned}
                        onClick={() => setDraft(p => ({ ...p, accessory: acc }))}
                        className={`py-1.5 px-2.5 rounded-xl text-xs font-bold capitalize border-2 flex items-center gap-1 ${
                          !owned
                            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                            : draft.accessory === acc
                            ? 'bg-pink-500 text-white border-pink-700 cursor-pointer'
                            : 'bg-slate-50 text-slate-700 border-slate-200 cursor-pointer'
                        }`}
                      >
                        {!owned && <Lock className="w-3 h-3" />} {acc.replace('_', ' ')}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 className="text-sm font-black text-slate-700 mb-2">Shoes & Backdrop</h2>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {(['sneakers', 'boots', 'magic_shoes'] as AvatarShoes[]).map(sh => (
                    <button
                      key={sh}
                      type="button"
                      onClick={() => setDraft(p => ({ ...p, shoes: sh }))}
                      className={`py-1.5 px-2.5 rounded-xl text-xs font-bold capitalize border-2 cursor-pointer ${
                        draft.shoes === sh
                          ? 'bg-teal-500 text-white border-teal-700'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {sh.replace('_', ' ')}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(['sky', 'meadow', 'forest', 'space', 'rainbow'] as AvatarBackground[]).map(bg => {
                    const owned = isOwned(bg, ['sky', 'meadow', 'forest']);
                    return (
                      <button
                        key={bg}
                        type="button"
                        disabled={!owned}
                        onClick={() => setDraft(p => ({ ...p, background: bg }))}
                        className={`py-1 px-2 rounded-lg text-[11px] font-bold capitalize border flex items-center gap-1 ${
                          !owned
                            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                            : draft.background === bg
                            ? 'bg-indigo-600 text-white border-indigo-700 cursor-pointer'
                            : 'bg-slate-50 text-slate-700 border-slate-200 cursor-pointer'
                        }`}
                      >
                        {!owned && <Lock className="w-2.5 h-2.5" />} {bg}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-amber-900">
                <Sparkles className="w-4 h-4 inline mr-1" />
                Locked outfits, hats & backdrops can be unlocked with Coins in the Rewards Shop!
              </span>
              <button
                type="button"
                onClick={() => navigate('/rewards')}
                className="shrink-0 bg-amber-400 hover:bg-amber-500 text-slate-900 font-black px-3 py-1.5 rounded-xl cursor-pointer"
              >
                Open Shop
              </button>
            </div>
          </div>
        </div>

        {/* Child-Safe Photo-to-Avatar Section (Requires Parent Approval) */}
        <section className="bg-white rounded-[30px] p-5 sm:p-6 border-2 border-sky-200 shadow-md">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
                <Camera className="w-5 h-5 text-sky-600" />
                Photo-to-Avatar (Parent-Protected)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Child photos are never shared publicly and are never processed or uploaded without explicit parent approval in the Parent Dashboard. You can delete any uploaded photo immediately.
              </p>
            </div>

            <label
              className={`btn-cartoon px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black flex items-center gap-2 ${
                parentSettings.photoProcessingAllowed
                  ? 'bg-sky-500 hover:bg-sky-600 text-white cursor-pointer'
                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Camera className="w-4 h-4" />
              {parentSettings.photoProcessingAllowed ? 'Submit Photo for Parent Review' : 'Disabled by Parent Controls'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                disabled={!parentSettings.photoProcessingAllowed}
                onChange={handlePhotoUpload}
              />
            </label>
          </div>

          {!parentSettings.photoProcessingAllowed && (
            <div className="mt-3 flex items-center gap-2 text-xs font-bold text-amber-800 bg-amber-50 p-3 rounded-xl border border-amber-200">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>A parent must enable Photo-to-Avatar in Parent Dashboard Controls before submitting a photo.</span>
            </div>
          )}

          {photoStatusMsg && (
            <p className="mt-3 text-xs font-bold text-indigo-700 bg-indigo-50 p-3 rounded-xl">{photoStatusMsg}</p>
          )}

          {photoRequests.length > 0 && (
            <div className="mt-4 grid sm:grid-cols-3 gap-3">
              {photoRequests.map(req => (
                <div key={req.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                  <img
                    src={req.imageDataUrl}
                    alt="Private avatar preview"
                    className="w-14 h-14 rounded-xl object-cover border border-slate-300"
                  />
                  <div className="flex-1 min-w-0">
                    <span
                      className={`inline-block text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                        req.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : req.status === 'rejected'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {req.status}
                    </span>
                    <p className="text-[11px] text-slate-500 mt-1 truncate">Private family request</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeletePhoto(req.id)}
                    className="p-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 cursor-pointer"
                    title="Delete photo permanently"
                    aria-label="Delete photo permanently"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
