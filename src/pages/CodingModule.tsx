import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { AnimalTeacher, TeacherAnimationState } from '../components/AnimalTeacher';
import { codingFoxDialogue } from '../data/dialogueData';
import { ArrowLeft, Play, RotateCcw, Code, Trash2, Lightbulb, GripVertical } from 'lucide-react';
import { audioService } from '../services/audioService';

type CodeBlockType =
  | 'MOVE_FORWARD'
  | 'TURN_RIGHT'
  | 'TURN_LEFT'
  | 'REPEAT_2_MOVE'
  | 'REPEAT_3_MOVE'
  | 'IF_CLEAR_MOVE';

interface CodingLevel {
  id: number;
  title: string;
  ageGroup: '3-5' | '6-8' | '9-12';
  topic: 'sequence' | 'loops' | 'conditions';
  gridSize: number;
  startPos: { r: number; c: number };
  startDir: 'E' | 'S' | 'W' | 'N';
  targetPos: { r: number; c: number };
  obstacles: { r: number; c: number }[];
  allowedBlocks: CodeBlockType[];
  hint: string;
  description: string;
  rewardStars: number;
}

const CODING_LEVELS: CodingLevel[] = [
  {
    id: 1,
    title: 'Walk to the Carrot',
    ageGroup: '3-5',
    topic: 'sequence',
    gridSize: 4,
    startPos: { r: 1, c: 0 },
    startDir: 'E',
    targetPos: { r: 1, c: 2 },
    obstacles: [],
    allowedBlocks: ['MOVE_FORWARD'],
    hint: 'Add 2 "Move Forward" blocks so the robot walks two steps right!',
    description: 'Help the forest robot take 2 steps forward to reach the magic gem 💎.',
    rewardStars: 20,
  },
  {
    id: 2,
    title: 'Turn Around the Boulder',
    ageGroup: '6-8',
    topic: 'sequence',
    gridSize: 4,
    startPos: { r: 0, c: 0 },
    startDir: 'E',
    targetPos: { r: 2, c: 2 },
    obstacles: [{ r: 1, c: 1 }],
    allowedBlocks: ['MOVE_FORWARD', 'TURN_RIGHT', 'TURN_LEFT'],
    hint: 'Move Forward twice to column 2, Turn Right (face South), then Move Forward twice!',
    description: 'Go around the rock! Move East, turn right, and reach the gem 💎.',
    rewardStars: 25,
  },
  {
    id: 3,
    title: 'Loop Across the Bridge',
    ageGroup: '6-8',
    topic: 'loops',
    gridSize: 5,
    startPos: { r: 2, c: 0 },
    startDir: 'E',
    targetPos: { r: 2, c: 4 },
    obstacles: [{ r: 1, c: 2 }, { r: 3, c: 2 }],
    allowedBlocks: ['MOVE_FORWARD', 'REPEAT_2_MOVE', 'REPEAT_3_MOVE', 'TURN_RIGHT'],
    hint: 'Try "Repeat 3× Move" plus one more "Move Forward" (3 + 1 = 4 steps)!',
    description: 'Use a Loop block to cross 4 tiles efficiently!',
    rewardStars: 30,
  },
  {
    id: 4,
    title: 'Smart Sensor Path',
    ageGroup: '9-12',
    topic: 'conditions',
    gridSize: 5,
    startPos: { r: 0, c: 0 },
    startDir: 'E',
    targetPos: { r: 3, c: 3 },
    obstacles: [{ r: 0, c: 2 }, { r: 2, c: 1 }, { r: 3, c: 1 }],
    allowedBlocks: ['MOVE_FORWARD', 'TURN_RIGHT', 'TURN_LEFT', 'IF_CLEAR_MOVE', 'REPEAT_3_MOVE'],
    hint: 'Move forward 1, turn right, repeat 3× move down, turn left, then repeat 2× or move forward!',
    description: 'Combine conditions, turns, and loops to dodge boulders and claim the gem 💎!',
    rewardStars: 40,
  },
];

const BLOCK_META: Record<CodeBlockType, { label: string; color: string; emoji: string }> = {
  MOVE_FORWARD: { label: 'Move Forward', color: 'bg-sky-500 border-sky-700 text-white', emoji: '➡️' },
  TURN_RIGHT: { label: 'Turn Right', color: 'bg-amber-400 border-amber-600 text-slate-900', emoji: '↪️' },
  TURN_LEFT: { label: 'Turn Left', color: 'bg-orange-400 border-orange-600 text-slate-900', emoji: '↩️' },
  REPEAT_2_MOVE: { label: 'Repeat 2× Move', color: 'bg-purple-500 border-purple-700 text-white', emoji: '🔁' },
  REPEAT_3_MOVE: { label: 'Repeat 3× Move', color: 'bg-fuchsia-500 border-fuchsia-700 text-white', emoji: '🔁' },
  IF_CLEAR_MOVE: { label: 'If Path Clear → Move', color: 'bg-emerald-500 border-emerald-700 text-white', emoji: '🧭' },
};

export const CodingModule: React.FC = () => {
  const navigate = useNavigate();
  const { childProfile, addReward, triggerConfetti } = useApp();

  const startIdx = useMemo(() => {
    const match = CODING_LEVELS.findIndex(l => l.ageGroup === childProfile.ageGroup);
    return match >= 0 ? match : 0;
  }, [childProfile.ageGroup]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = CODING_LEVELS[levelIdx] || CODING_LEVELS[0];

  const [programBlocks, setProgramBlocks] = useState<CodeBlockType[]>([]);
  const [robotPos, setRobotPos] = useState(level.startPos);
  const [robotDir, setRobotDir] = useState(level.startDir);
  const [activeBlockIdx, setActiveBlockIdx] = useState<number | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [teacherDialogue, setTeacherDialogue] = useState<string>(codingFoxDialogue.welcome);
  const [teacherAnimation, setTeacherAnimation] = useState<TeacherAnimationState>('enter');
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    setRobotPos(level.startPos);
    setRobotDir(level.startDir);
    setProgramBlocks([]);
    setActiveBlockIdx(null);
    setShowHint(false);
    startTimeRef.current = Date.now();
    setTeacherDialogue(`${level.title}: ${level.description}`);
  }, [level]);

  const addBlock = (block: CodeBlockType) => {
    if (isRunning) return;
    audioService.playPop();
    setProgramBlocks(prev => [...prev, block]);
  };

  const removeBlock = (index: number) => {
    if (isRunning) return;
    audioService.playPop();
    setProgramBlocks(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleDropOnWorkspace = (e: React.DragEvent) => {
    e.preventDefault();
    if (isRunning) return;
    const blockType = e.dataTransfer.getData('blockType') as CodeBlockType;
    const moveIndex = e.dataTransfer.getData('moveIndex');
    if (blockType && BLOCK_META[blockType]) {
      addBlock(blockType);
    } else if (moveIndex !== '') {
      const idx = Number(moveIndex);
      if (!Number.isNaN(idx)) {
        setProgramBlocks(prev => {
          const copy = [...prev];
          const [moved] = copy.splice(idx, 1);
          if (moved) copy.push(moved);
          return copy;
        });
      }
    }
  };

  const resetLevel = () => {
    setRobotPos(level.startPos);
    setRobotDir(level.startDir);
    setIsRunning(false);
    setActiveBlockIdx(null);
    setTeacherAnimation('idle');
    setTeacherDialogue(level.description);
  };

  const runCode = async () => {
    if (programBlocks.length === 0 || isRunning) return;
    setIsRunning(true);
    setTeacherAnimation('talking');
    setTeacherDialogue('Running your program! Watch the robot!');
    audioService.playPop();

    let curR = level.startPos.r;
    let curC = level.startPos.c;
    let curD = level.startDir;
    setRobotPos({ r: curR, c: curC });
    setRobotDir(curD);

    const dirOffsets: Record<string, { dr: number; dc: number }> = {
      E: { dr: 0, dc: 1 },
      S: { dr: 1, dc: 0 },
      W: { dr: 0, dc: -1 },
      N: { dr: -1, dc: 0 },
    };
    const rightTurn: Record<string, 'E' | 'S' | 'W' | 'N'> = { E: 'S', S: 'W', W: 'N', N: 'E' };
    const leftTurn: Record<string, 'E' | 'S' | 'W' | 'N'> = { E: 'N', N: 'W', W: 'S', S: 'E' };

    const isBlocked = (r: number, c: number) =>
      r < 0 ||
      r >= level.gridSize ||
      c < 0 ||
      c >= level.gridSize ||
      level.obstacles.some(o => o.r === r && o.c === c);

    let bumped = false;

    for (let i = 0; i < programBlocks.length; i++) {
      setActiveBlockIdx(i);
      const block = programBlocks[i];
      const steps = block === 'REPEAT_3_MOVE' ? 3 : block === 'REPEAT_2_MOVE' ? 2 : 1;

      if (block === 'TURN_RIGHT') {
        await new Promise(res => setTimeout(res, 420));
        curD = rightTurn[curD];
        setRobotDir(curD);
        audioService.playPop();
      } else if (block === 'TURN_LEFT') {
        await new Promise(res => setTimeout(res, 420));
        curD = leftTurn[curD];
        setRobotDir(curD);
        audioService.playPop();
      } else {
        for (let s = 0; s < steps; s++) {
          await new Promise(res => setTimeout(res, 450));
          const off = dirOffsets[curD];
          const nr = curR + off.dr;
          const nc = curC + off.dc;
          if (!isBlocked(nr, nc)) {
            curR = nr;
            curC = nc;
            setRobotPos({ r: curR, c: curC });
            audioService.playPop();
          } else if (block === 'IF_CLEAR_MOVE') {
            setTeacherDialogue('Path was blocked, so the IF block safely skipped moving!');
          } else {
            bumped = true;
          }
        }
      }
    }

    setActiveBlockIdx(null);
    setIsRunning(false);

    if (curR === level.targetPos.r && curC === level.targetPos.c) {
      setTeacherAnimation('celebrating');
      setTeacherDialogue(`${codingFoxDialogue.correct} Awesome algorithm!`);
      audioService.playSuccess();
      triggerConfetti();

      const elapsedMin = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 60000));
      addReward(
        level.rewardStars,
        20,
        'coding',
        `Coding: ${level.title}`,
        bumped ? 90 : 100,
        elapsedMin,
        level.topic,
        level.ageGroup === '9-12' ? 'hard' : 'medium'
      );

      if (levelIdx < CODING_LEVELS.length - 1) {
        setTimeout(() => {
          setLevelIdx(prev => prev + 1);
        }, 2000);
      }
    } else {
      setTeacherAnimation('encouraging');
      setTeacherDialogue(
        bumped
          ? 'Oops! We bumped into a rock or wall. Try adjusting a turn block!'
          : codingFoxDialogue.incorrect
      );
      audioService.playTryAgain();
    }
  };

  const dirEmoji: Record<string, string> = { E: '🤖➡️', S: '🤖⬇️', W: '🤖⬅️', N: '🤖⬆️' };

  return (
    <div className="min-h-[calc(100vh-110px)] bg-gradient-to-b from-emerald-100 via-sky-100 to-indigo-100 p-4 sm:p-6 flex flex-col items-center">
      {/* Top Bar */}
      <div className="w-full max-w-6xl flex flex-wrap items-center justify-between gap-2 mb-5">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="btn-cartoon bg-white hover:bg-sky-50 text-slate-800 font-bold px-4 py-2.5 rounded-2xl border-2 border-slate-300 flex items-center gap-2 text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Dashboard
        </button>

        <div className="flex flex-wrap gap-1.5">
          {CODING_LEVELS.map((lvl, idx) => (
            <button
              key={lvl.id}
              type="button"
              disabled={isRunning}
              onClick={() => setLevelIdx(idx)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 cursor-pointer ${
                levelIdx === idx
                  ? 'bg-emerald-500 text-white border-emerald-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-emerald-50'
              }`}
            >
              Lv.{lvl.id} ({lvl.topic})
            </button>
          ))}
        </div>
      </div>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Fox Teacher + Visual Grid */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex justify-center">
            <AnimalTeacher character="fox" dialogue={teacherDialogue} animation={teacherAnimation} size="md" />
          </div>

          <div className="bg-white rounded-3xl p-5 border-4 border-emerald-400 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-black text-slate-800">{level.title}</span>
              <button
                type="button"
                onClick={() => setShowHint(p => !p)}
                className="text-xs font-black bg-yellow-100 hover:bg-yellow-200 text-yellow-900 px-3 py-1 rounded-full flex items-center gap-1 cursor-pointer"
              >
                <Lightbulb className="w-3.5 h-3.5" /> Hint
              </button>
            </div>

            {showHint && (
              <div className="mb-3 bg-yellow-50 border border-yellow-300 rounded-2xl p-2.5 text-xs font-bold text-yellow-900">
                💡 {level.hint}
              </div>
            )}

            <div
              className="grid gap-2 bg-emerald-50 p-3 rounded-2xl border-2 border-emerald-200"
              style={{ gridTemplateColumns: `repeat(${level.gridSize}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: level.gridSize * level.gridSize }).map((_, idx) => {
                const r = Math.floor(idx / level.gridSize);
                const c = idx % level.gridSize;
                const isRobot = robotPos.r === r && robotPos.c === c;
                const isTarget = level.targetPos.r === r && level.targetPos.c === c;
                const isObstacle = level.obstacles.some(o => o.r === r && o.c === c);

                return (
                  <div
                    key={idx}
                    className={`aspect-square rounded-2xl flex items-center justify-center text-xl sm:text-2xl border-2 transition-all ${
                      isRobot
                        ? 'bg-sky-200 border-sky-500 shadow-md scale-105'
                        : isObstacle
                        ? 'bg-slate-300 border-slate-500'
                        : isTarget
                        ? 'bg-amber-100 border-amber-400'
                        : 'bg-white border-emerald-100'
                    }`}
                  >
                    {isRobot ? dirEmoji[robotDir] : isObstacle ? '🪨' : isTarget ? '💎' : ''}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Drag-and-Drop Block Palette & Program Workspace */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-5 sm:p-6 border-4 border-sky-400 shadow-xl space-y-5">
          <div>
            <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
              <Code className="w-5 h-5 text-sky-600" /> Coding Blocks (Tap or Drag)
            </h2>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">
              Tap a block or drag it into your program sequence below.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {level.allowedBlocks.map(b => {
                const meta = BLOCK_META[b];
                return (
                  <button
                    key={b}
                    type="button"
                    draggable={!isRunning}
                    onDragStart={e => e.dataTransfer.setData('blockType', b)}
                    onClick={() => addBlock(b)}
                    className={`btn-cartoon px-3.5 py-2.5 rounded-2xl border-2 text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer ${meta.color}`}
                  >
                    <GripVertical className="w-3.5 h-3.5 opacity-75" />
                    <span>{meta.emoji}</span>
                    <span>{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Program Dropzone */}
          <div
            onDragOver={e => e.preventDefault()}
            onDrop={handleDropOnWorkspace}
            className="min-h-[190px] bg-slate-50 border-3 border-dashed border-sky-300 rounded-2xl p-4 space-y-2"
          >
            <div className="flex items-center justify-between text-xs font-black text-slate-500 mb-2">
              <span>YOUR PROGRAM ({programBlocks.length} blocks)</span>
              {programBlocks.length > 0 && (
                <button
                  type="button"
                  disabled={isRunning}
                  onClick={() => setProgramBlocks([])}
                  className="text-rose-600 hover:text-rose-800 cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>

            {programBlocks.length === 0 ? (
              <div className="text-center py-8 text-xs font-bold text-slate-400">
                Drag or tap blocks above to build your code sequence!
              </div>
            ) : (
              <div className="space-y-2">
                {programBlocks.map((b, i) => {
                  const meta = BLOCK_META[b];
                  const active = activeBlockIdx === i;
                  return (
                    <div
                      key={`${b}_${i}`}
                      draggable={!isRunning}
                      onDragStart={e => e.dataTransfer.setData('moveIndex', String(i))}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-black ${
                        meta.color
                      } ${active ? 'ring-4 ring-yellow-300 scale-[1.02]' : ''}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="bg-black/20 px-2 py-0.5 rounded-full text-[11px]">{i + 1}</span>
                        <span>{meta.emoji}</span>
                        <span>{meta.label}</span>
                      </div>
                      <button
                        type="button"
                        disabled={isRunning}
                        onClick={() => removeBlock(i)}
                        className="p-1 rounded-lg bg-black/20 hover:bg-black/35 cursor-pointer"
                        aria-label={`Remove block ${i + 1}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              disabled={isRunning || programBlocks.length === 0}
              onClick={runCode}
              className="flex-1 btn-cartoon bg-emerald-400 hover:bg-emerald-500 disabled:opacity-50 text-slate-900 font-black py-3.5 rounded-2xl border-2 border-emerald-700 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-slate-900" /> {isRunning ? 'Running...' : 'Run Code'}
            </button>

            <button
              type="button"
              onClick={resetLevel}
              className="btn-cartoon bg-slate-100 hover:bg-slate-200 text-slate-800 font-black px-5 py-3.5 rounded-2xl border-2 border-slate-300 flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" /> Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
