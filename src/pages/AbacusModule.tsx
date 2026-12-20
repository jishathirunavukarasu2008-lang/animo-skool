import React, { useRef, useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { AnimalTeacher, TeacherAnimationState } from '../components/AnimalTeacher';
import { abacusElephantDialogue } from '../data/dialogueData';
import { ArrowLeft, Camera, Hand, RotateCcw, Sparkles, CheckCircle2, Lightbulb } from 'lucide-react';
import { audioService } from '../services/audioService';

interface RodState {
  heaven: boolean; // 1 bead worth 5
  earth: number; // 0..4 beads worth 1 each
}

interface AbacusLesson {
  id: string;
  title: string;
  prompt: string;
  targetValue: number;
  hint: string;
  ageGroups: ('3-5' | '6-8' | '9-12')[];
}

const ABACUS_LESSONS: AbacusLesson[] = [
  { id: 'ab1', title: 'Make 3', prompt: 'Slide 3 lower (earth) beads UP on the Units rod!', targetValue: 3, hint: 'Click the 3rd lower bead from the bar on the Units rod.', ageGroups: ['3-5', '6-8'] },
  { id: 'ab2', title: 'Heaven Bead = 5', prompt: 'Slide the top Heaven bead DOWN to make 5!', targetValue: 5, hint: 'The single top bead on each rod equals 5!', ageGroups: ['3-5', '6-8', '9-12'] },
  { id: 'ab3', title: 'Add: 5 + 2', prompt: 'Make 5 + 2 = 7 on the Units rod!', targetValue: 7, hint: 'Use 1 Heaven bead (5) + 2 Earth beads (2).', ageGroups: ['3-5', '6-8', '9-12'] },
  { id: 'ab4', title: 'Tens & Units: 14', prompt: 'Build the number 14 (1 Ten + 4 Units)!', targetValue: 14, hint: 'Lift 1 bead on the Tens rod and 4 beads on the Units rod.', ageGroups: ['6-8', '9-12'] },
  { id: 'ab5', title: 'Add: 12 + 15', prompt: 'Calculate 12 + 15 and show 27 on the abacus!', targetValue: 27, hint: 'Tens = 2, Units = 7 (Heaven 5 + Earth 2).', ageGroups: ['6-8', '9-12'] },
  { id: 'ab6', title: 'Hundreds Challenge: 126', prompt: 'Show 126 across Hundreds, Tens, and Units!', targetValue: 126, hint: 'Hundreds = 1, Tens = 2, Units = 6 (5 + 1).', ageGroups: ['9-12'] },
];

export const AbacusModule: React.FC = () => {
  const navigate = useNavigate();
  const { childProfile, addReward, triggerConfetti } = useApp();

  const rodCount = childProfile.ageGroup === '3-5' ? 1 : childProfile.ageGroup === '6-8' ? 2 : 3;
  const rodLabels = rodCount === 1 ? ['Units'] : rodCount === 2 ? ['Tens', 'Units'] : ['Hundreds', 'Tens', 'Units'];

  const [mode, setMode] = useState<'abacus' | 'gesture'>('abacus');
  const [rods, setRods] = useState<RodState[]>(() =>
    Array.from({ length: rodCount }, () => ({ heaven: false, earth: 0 }))
  );

  const lessons = useMemo(
    () => ABACUS_LESSONS.filter(l => l.ageGroups.includes(childProfile.ageGroup)),
    [childProfile.ageGroup]
  );
  const [lessonIdx, setLessonIdx] = useState(0);
  const currentLesson = lessons[lessonIdx] || ABACUS_LESSONS[0];
  const [showHint, setShowHint] = useState(false);

  // Gesture mode states
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [gestureTarget, setGestureTarget] = useState<number>(3);
  const [detectedFingers, setDetectedFingers] = useState<number>(0);

  const [teacherDialogue, setTeacherDialogue] = useState<string>(abacusElephantDialogue.welcome);
  const [teacherAnimation, setTeacherAnimation] = useState<TeacherAnimationState>('enter');
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    setRods(Array.from({ length: rodCount }, () => ({ heaven: false, earth: 0 })));
    setLessonIdx(0);
    startTimeRef.current = Date.now();
  }, [rodCount]);

  // Calculate total abacus value from rods
  const abacusValue = useMemo(() => {
    return rods.reduce((total, rod, idx) => {
      const placeValue = Math.pow(10, rods.length - 1 - idx);
      const rodVal = (rod.heaven ? 5 : 0) + rod.earth;
      return total + rodVal * placeValue;
    }, 0);
  }, [rods]);

  const toggleHeaven = (rodIdx: number) => {
    audioService.playXylophoneNote(523.25 + rodIdx * 65);
    setRods(prev => prev.map((r, i) => (i === rodIdx ? { ...r, heaven: !r.heaven } : r)));
  };

  const setEarthCount = (rodIdx: number, beadPosition: number) => {
    audioService.playXylophoneNote(392 + beadPosition * 45);
    setRods(prev =>
      prev.map((r, i) => {
        if (i !== rodIdx) return r;
        // Clicking the topmost active earth bead lowers it; clicking a lower one raises up to it
        const nextEarth = r.earth === beadPosition ? beadPosition - 1 : beadPosition;
        return { ...r, earth: nextEarth };
      })
    );
  };

  const resetAbacus = () => {
    audioService.playPop();
    setRods(Array.from({ length: rodCount }, () => ({ heaven: false, earth: 0 })));
  };

  const checkAbacusAnswer = () => {
    if (abacusValue === currentLesson.targetValue) {
      audioService.playSuccess();
      triggerConfetti();
      setTeacherAnimation('celebrating');
      setTeacherDialogue(`Trumpet hooray! You built ${abacusValue} perfectly!`);

      const elapsedMin = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 60000));
      addReward(30, 15, 'abacus', `Abacus: ${currentLesson.title}`, 100, elapsedMin, 'place-value', 'medium');

      setTimeout(() => {
        setShowHint(false);
        resetAbacus();
        setLessonIdx(prev => (prev + 1) % lessons.length);
        setTeacherAnimation('idle');
        setTeacherDialogue('Great bead work! Try the next abacus challenge!');
      }, 2000);
    } else {
      setShowHint(true);
      audioService.playTryAgain();
      setTeacherAnimation('encouraging');
      setTeacherDialogue(`Your abacus currently shows ${abacusValue}. Target is ${currentLesson.targetValue}. Check the hint!`);
    }
  };

  // Optional MediaPipe Hands webcam integration
  useEffect(() => {
    let camera: any = null;
    let streamRef: MediaStream | null = null;

    if (!isCameraActive || mode !== 'gesture') return;

    const HandsCtor = (window as any).Hands;
    const CameraCtor = (window as any).Camera;

    if (HandsCtor && CameraCtor && videoRef.current) {
      try {
        const hands = new HandsCtor({
          locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
        });
        hands.setOptions({ maxNumHands: 1, modelComplexity: 0, minDetectionConfidence: 0.65, minTrackingConfidence: 0.6 });
        hands.onResults((results: any) => {
          const canvas = canvasRef.current;
          if (!canvas) return;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          const lm = results.multiHandLandmarks?.[0];
          if (lm) {
            // Count extended fingers (index, middle, ring, pinky + thumb heuristic)
            let count = 0;
            if (Math.abs(lm[4].x - lm[2].x) > 0.06) count++;
            if (lm[8].y < lm[6].y) count++;
            if (lm[12].y < lm[10].y) count++;
            if (lm[16].y < lm[14].y) count++;
            if (lm[20].y < lm[18].y) count++;
            setDetectedFingers(count);

            ctx.fillStyle = '#22c55e';
            lm.forEach((pt: any) => {
              ctx.beginPath();
              ctx.arc(pt.x * canvas.width, pt.y * canvas.height, 4, 0, Math.PI * 2);
              ctx.fill();
            });
          }
        });

        camera = new CameraCtor(videoRef.current, {
          onFrame: async () => {
            if (videoRef.current) await hands.send({ image: videoRef.current });
          },
          width: 480,
          height: 360,
        });
        camera.start();
      } catch {
        setTeacherDialogue('Gesture tracker unavailable; use the finger buttons below!');
      }
    }

    return () => {
      if (camera && camera.stop) camera.stop();
      if (streamRef) streamRef.getTracks().forEach(t => t.stop());
    };
  }, [isCameraActive, mode]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 480, height: 360 } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsCameraActive(true);
        setTeacherDialogue('Camera active! Hold up 1 to 5 fingers or tap the finger buttons!');
      }
    } catch {
      setTeacherDialogue('Camera permission unavailable. Tap the finger buttons below to practice!');
    }
  };

  const handleGestureSubmit = (count: number) => {
    setDetectedFingers(count);
    if (count === gestureTarget) {
      audioService.playSuccess();
      triggerConfetti();
      setTeacherAnimation('celebrating');
      setTeacherDialogue(`Amazing! ${count} fingers matches the target!`);
      addReward(25, 15, 'abacus', 'Abacus Gesture Match', 100, 2, 'counting', 'easy');
      setTimeout(() => {
        const next = Math.floor(Math.random() * 5) + 1;
        setGestureTarget(next);
        setTeacherAnimation('idle');
        setTeacherDialogue(`Next gesture: Show ${next} fingers!`);
      }, 1800);
    } else {
      audioService.playTryAgain();
      setTeacherAnimation('encouraging');
      setTeacherDialogue(`That is ${count}. Let's try showing ${gestureTarget}!`);
    }
  };

  return (
    <div className="min-h-[calc(100vh-110px)] bg-gradient-to-b from-teal-100 via-cyan-100 to-emerald-100 p-4 sm:p-6 flex flex-col items-center">
      <div className="w-full max-w-5xl flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="btn-cartoon bg-white hover:bg-sky-50 text-slate-800 font-bold px-4 py-2.5 rounded-2xl border-2 border-slate-300 flex items-center gap-2 text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Dashboard
        </button>

        <div className="flex gap-2 bg-white/85 p-1.5 rounded-2xl border-2 border-teal-300">
          <button
            type="button"
            onClick={() => setMode('abacus')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer ${
              mode === 'abacus' ? 'bg-teal-600 text-white' : 'text-slate-700'
            }`}
          >
            🧮 Interactive Soroban Abacus
          </button>
          <button
            type="button"
            onClick={() => setMode('gesture')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer ${
              mode === 'gesture' ? 'bg-teal-600 text-white' : 'text-slate-700'
            }`}
          >
            <Hand className="w-3.5 h-3.5" /> Finger Gestures
          </button>
        </div>
      </div>

      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-5 flex flex-col items-center">
          <AnimalTeacher character="elephant" dialogue={teacherDialogue} animation={teacherAnimation} size="lg" />
        </div>

        <div className="md:col-span-7 bg-white rounded-3xl p-5 sm:p-7 border-4 border-teal-400 shadow-2xl space-y-5">
          {mode === 'abacus' ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-black uppercase text-teal-700 bg-teal-100 px-3 py-1 rounded-full">
                    Guided Lesson {lessonIdx + 1}/{lessons.length}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-800 mt-2">{currentLesson.prompt}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowHint(p => !p)}
                  className="bg-yellow-100 text-yellow-900 px-3 py-1.5 rounded-full text-xs font-black flex items-center gap-1 cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" /> Hint
                </button>
              </div>

              {showHint && (
                <div className="bg-yellow-50 border border-yellow-300 rounded-2xl p-3 text-xs font-bold text-yellow-900">
                  🐘 {currentLesson.hint}
                </div>
              )}

              {/* Realistic Wooden Soroban Frame */}
              <div className="bg-amber-900 p-4 rounded-3xl border-4 border-amber-950 shadow-inner">
                <div className="bg-amber-50 rounded-2xl p-4 grid gap-4" style={{ gridTemplateColumns: `repeat(${rodCount}, minmax(0, 1fr))` }}>
                  {rods.map((rod, rIdx) => (
                    <div key={rIdx} className="flex flex-col items-center">
                      <span className="text-xs font-black text-amber-900 mb-2">{rodLabels[rIdx]}</span>

                      {/* Rod Container */}
                      <div className="relative w-20 bg-amber-100/70 rounded-2xl border-2 border-amber-300 py-2 flex flex-col items-center">
                        {/* Vertical wooden rod line */}
                        <div className="absolute inset-y-2 w-1.5 bg-amber-700 rounded-full z-0" />

                        {/* Heaven Bead Section (value 5) */}
                        <div className="h-20 w-full flex flex-col justify-start items-center z-10 relative">
                          <button
                            type="button"
                            onClick={() => toggleHeaven(rIdx)}
                            aria-label={`${rodLabels[rIdx]} heaven bead worth 5`}
                            className={`w-14 h-8 rounded-full border-2 border-rose-800 bg-gradient-to-b from-rose-400 to-rose-600 shadow-md cursor-pointer transition-transform duration-200 ${
                              rod.heaven ? 'translate-y-10' : 'translate-y-1'
                            }`}
                          />
                        </div>

                        {/* Reckoning Divider Bar */}
                        <div className="w-full h-3 bg-amber-900 z-20 my-1 rounded-sm" />

                        {/* Earth Beads Section (4 beads, 1 each) */}
                        <div className="h-36 w-full flex flex-col justify-end items-center gap-1.5 z-10 py-1">
                          {[1, 2, 3, 4].map(pos => {
                            const isUp = pos <= rod.earth;
                            return (
                              <button
                                key={pos}
                                type="button"
                                onClick={() => setEarthCount(rIdx, pos)}
                                aria-label={`${rodLabels[rIdx]} earth bead ${pos}`}
                                className={`w-14 h-7 rounded-full border-2 border-teal-900 bg-gradient-to-b from-teal-400 to-teal-600 shadow-md cursor-pointer transition-transform duration-200 ${
                                  isUp ? '-translate-y-3' : 'translate-y-1'
                                }`}
                              />
                            );
                          })}
                        </div>
                      </div>

                      <span className="mt-2 text-sm font-black text-slate-700 bg-white px-3 py-0.5 rounded-full border border-amber-300">
                        {(rod.heaven ? 5 : 0) + rod.earth}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Value + Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-teal-50 p-4 rounded-2xl border-2 border-teal-200">
                <div>
                  <span className="text-xs font-bold text-teal-800 uppercase block">Current Abacus Value</span>
                  <span className="text-3xl font-black text-slate-900">{abacusValue}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={resetAbacus}
                    className="btn-cartoon bg-white text-slate-700 font-black px-4 py-2.5 rounded-2xl border-2 border-slate-300 flex items-center gap-1.5 text-sm cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" /> Clear
                  </button>
                  <button
                    type="button"
                    onClick={checkAbacusAnswer}
                    className="btn-cartoon bg-emerald-400 hover:bg-emerald-500 text-slate-900 font-black px-5 py-2.5 rounded-2xl border-2 border-emerald-700 flex items-center gap-1.5 text-sm cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Check ({currentLesson.targetValue})
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-slate-800">
                  Show {gestureTarget} Fingers! ✋
                </h2>
                {!isCameraActive && (
                  <button
                    type="button"
                    onClick={startCamera}
                    className="btn-cartoon bg-sky-500 text-white font-black px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Camera className="w-4 h-4" /> Enable Camera
                  </button>
                )}
              </div>

              <div className="relative bg-slate-900 rounded-2xl overflow-hidden h-56 flex items-center justify-center">
                <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
                <canvas ref={canvasRef} width={480} height={360} className="absolute inset-0 w-full h-full pointer-events-none" />
                {!isCameraActive && (
                  <p className="absolute text-xs font-bold text-slate-300 px-4 text-center">
                    Camera optional — tap a number button below or enable webcam for hand tracking.
                  </p>
                )}
              </div>

              {isCameraActive && (
                <div className="flex items-center justify-between bg-sky-50 p-3 rounded-xl border border-sky-200 text-xs font-black">
                  <span>Detected fingers: {detectedFingers}</span>
                  <button
                    type="button"
                    onClick={() => handleGestureSubmit(detectedFingers)}
                    className="bg-emerald-400 px-3 py-1.5 rounded-lg text-slate-900 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 inline mr-1" /> Submit Gesture
                  </button>
                </div>
              )}

              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map(num => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handleGestureSubmit(num)}
                    className="btn-cartoon bg-teal-50 hover:bg-yellow-300 border-2 border-teal-400 rounded-2xl py-3 font-black text-lg text-slate-800 cursor-pointer"
                  >
                    {num} ✋
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
