import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { AnimalTeacher } from '../components/AnimalTeacher';
import { AnimalType, AgeGroup } from '../types';
import { audioService } from '../services/audioService';
import { voiceService } from '../services/voiceService';
import {
  ArrowLeft,
  BookOpen,
  Music,
  Volume2,
  Square,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Play,
  Sparkles,
} from 'lucide-react';

interface RichStory {
  id: string;
  ageGroup: AgeGroup;
  title: string;
  guide: AnimalType;
  themeGradient: string;
  pages: { text: string; sceneEmoji: string; caption: string }[];
  quiz: { question: string; options: string[]; answer: string };
}

const RICH_STORIES: RichStory[] = [
  {
    id: 'st_panda_stars',
    ageGroup: '3-5',
    title: 'Panda and the Three Bright Stars',
    guide: 'panda',
    themeGradient: 'from-sky-200 via-indigo-100 to-purple-200',
    pages: [
      {
        text: 'One calm evening, Pao Panda looked up at the twilight sky. "Look!" he whispered softly. One shiny golden star blinked hello.',
        sceneEmoji: '🐼✨🌟',
        caption: 'Page 1: The First Star',
      },
      {
        text: 'Soon, a second star sparkled beside it, and a third star joined in a triangle! Pao counted slowly: "One, two, three bright stars!"',
        sceneEmoji: '🌟🌟🌟',
        caption: 'Page 2: Counting Three Stars',
      },
      {
        text: 'Pao drew three stars in his notebook so he could remember them tomorrow. Counting carefully made him feel proud and happy!',
        sceneEmoji: '📓⭐😊',
        caption: 'Page 3: A Proud Explorer',
      },
    ],
    quiz: {
      question: 'How many bright stars did Pao Panda count in the sky?',
      options: ['2 stars', '3 stars', '5 stars'],
      answer: '3 stars',
    },
  },
  {
    id: 'st_rabbit_garden',
    ageGroup: '6-8',
    title: "Rabbit's Number Pattern Garden",
    guide: 'rabbit',
    themeGradient: 'from-amber-100 via-rose-100 to-pink-200',
    pages: [
      {
        text: 'Barnaby Bunny planted carrots in neat rows. Row one had 2 carrots, row two had 4 carrots, and row three had 6 carrots!',
        sceneEmoji: '🐰🥕🥕',
        caption: 'Page 1: Rows of Carrots',
      },
      {
        text: '"Aha!" smiled Barnaby. "Each row adds two more carrots! That means row four should have 8 carrots."',
        sceneEmoji: '🔢🌱🥕',
        caption: 'Page 2: Discovering the Pattern',
      },
      {
        text: 'When Barnaby watered the garden, every flower bloomed right on time. Patterns help us predict what comes next!',
        sceneEmoji: '🌸🌷✨',
        caption: 'Page 3: Pattern Power',
      },
    ],
    quiz: {
      question: 'If each row adds 2 carrots (2, 4, 6), how many carrots go in row four?',
      options: ['7 carrots', '8 carrots', '10 carrots'],
      answer: '8 carrots',
    },
  },
  {
    id: 'st_fox_robot',
    ageGroup: '9-12',
    title: 'Felix Fox and the Forest Robot',
    guide: 'fox',
    themeGradient: 'from-emerald-100 via-teal-100 to-sky-200',
    pages: [
      {
        text: 'Felix Fox found a sleepy little robot stuck by a stream. Its screen blinked: "Need clear step-by-step instructions!"',
        sceneEmoji: '🦊🤖💧',
        caption: 'Page 1: Meeting the Robot',
      },
      {
        text: 'Felix noticed that repeating "Step Forward" three times was shorter with a Loop block, and adding "If Bridge Clear" kept the robot safe.',
        sceneEmoji: '🔁🧭🌉',
        caption: 'Page 2: Loops & Conditions',
      },
      {
        text: 'Beep-boop! The robot crossed the wooden bridge smoothly and cheered. Clear algorithms turn big puzzles into small, easy steps!',
        sceneEmoji: '🎉🤖💎',
        caption: 'Page 3: Mission Accomplished',
      },
    ],
    quiz: {
      question: 'What did Felix use to keep the robot safe before crossing the bridge?',
      options: ['A conditional check (If Clear)', 'Random guessing', 'A magic wand'],
      answer: 'A conditional check (If Clear)',
    },
  },
];

interface RichSong {
  id: string;
  title: string;
  category: 'Alphabet' | 'Numbers' | 'Phonics' | 'Rhymes';
  ageGroup: AgeGroup;
  color: string;
  lyrics: string[];
  notes: number[]; // Frequencies in Hz for Web Audio Xylophone
}

const NOTE_FREQS: Record<string, number> = {
  C: 261.63,
  D: 293.66,
  E: 329.63,
  F: 349.23,
  G: 392.0,
  A: 440.0,
  B: 493.88,
  C5: 523.25,
};

const RICH_SONGS: RichSong[] = [
  {
    id: 'sg_abc',
    title: 'A-B-C Phonics Hop',
    category: 'Alphabet',
    ageGroup: '3-5',
    color: 'from-pink-300 to-rose-400',
    lyrics: [
      'A is for Apple, crisp and sweet!',
      'B is for Bounce on happy feet!',
      'C is for Cat with a gentle purr,',
      'D is for Drum — tap-tap, yes sir!',
    ],
    notes: [261.63, 293.66, 329.63, 392.0, 440.0, 392.0, 329.63, 261.63],
  },
  {
    id: 'sg_count',
    title: 'Count With Panda 1 to 10',
    category: 'Numbers',
    ageGroup: '3-5',
    color: 'from-amber-300 to-orange-400',
    lyrics: [
      'One, two, three — climb up the tree!',
      'Four, five, six — count bamboo sticks!',
      'Seven, eight, nine — everything is fine!',
      'Ten shiny stars — let us shout hooray!',
    ],
    notes: [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 261.63],
  },
  {
    id: 'sg_phonics',
    title: 'Vowel Sounds Rhyme',
    category: 'Phonics',
    ageGroup: '6-8',
    ageGroupLabel: undefined as never,
    color: 'from-sky-300 to-indigo-400',
    lyrics: [
      'A-E-I-O-U, vowels sing with me and you!',
      'Short A in cat, long A in cake,',
      'Short E in bed, long E in lake!',
      'Sound them out and read away!',
    ],
    notes: [329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 440.0, 392.0],
  } as RichSong,
  {
    id: 'sg_rhythm',
    title: 'Skip-Counting Beat',
    category: 'Rhymes',
    ageGroup: '9-12',
    color: 'from-emerald-300 to-teal-500',
    lyrics: [
      'Two, four, six, eight — skip-counting feels so great!',
      'Five, ten, fifteen, twenty — patterns give us plenty!',
      'Multiply with rhythm, clap along in time,',
      'Maths and music sparkle in a single rhyme!',
    ],
    notes: [261.63, 392.0, 329.63, 523.25, 440.0, 392.0, 349.23, 261.63],
  },
];

const XYLOPHONE_KEYS = [
  { label: 'C', freq: NOTE_FREQS.C, color: 'bg-rose-400 border-rose-700' },
  { label: 'D', freq: NOTE_FREQS.D, color: 'bg-orange-400 border-orange-700' },
  { label: 'E', freq: NOTE_FREQS.E, color: 'bg-yellow-400 border-yellow-700' },
  { label: 'F', freq: NOTE_FREQS.F, color: 'bg-emerald-400 border-emerald-700' },
  { label: 'G', freq: NOTE_FREQS.G, color: 'bg-sky-400 border-sky-700' },
  { label: 'A', freq: NOTE_FREQS.A, color: 'bg-indigo-400 border-indigo-700' },
  { label: 'B', freq: NOTE_FREQS.B, color: 'bg-purple-400 border-purple-700' },
  { label: 'C5', freq: NOTE_FREQS.C5, color: 'bg-pink-400 border-pink-700' },
];

export const StoriesSongsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { addReward, triggerConfetti, childProfile } = useApp();

  const [tab, setTab] = useState<'stories' | 'songs'>(
    location.pathname.includes('song') ? 'songs' : 'stories'
  );

  // Story state
  const [selectedStoryIdx, setSelectedStoryIdx] = useState(() => {
    const idx = RICH_STORIES.findIndex(s => s.ageGroup === childProfile.ageGroup);
    return idx >= 0 ? idx : 0;
  });
  const [pageIdx, setPageIdx] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);
  const [isReadingAloud, setIsReadingAloud] = useState(false);

  // Song state
  const [selectedSongIdx, setSelectedSongIdx] = useState(0);
  const [isPlayingSong, setIsPlayingSong] = useState(false);
  const [activeLyricLine, setActiveLyricLine] = useState<number>(-1);
  const songTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const story = RICH_STORIES[selectedStoryIdx];
  const song = RICH_SONGS[selectedSongIdx];

  useEffect(() => {
    return () => {
      voiceService.stopSpeaking();
      if (songTimerRef.current) clearInterval(songTimerRef.current);
    };
  }, []);

  const handleReadPage = (text: string) => {
    if (isReadingAloud) {
      voiceService.stopSpeaking();
      setIsReadingAloud(false);
      return;
    }
    voiceService.speak(text, {
      animal: story.guide,
      onStart: () => setIsReadingAloud(true),
      onEnd: () => setIsReadingAloud(false),
    });
  };

  const handleStoryQuizAnswer = (opt: string) => {
    if (opt === story.quiz.answer) {
      audioService.playSuccess();
      triggerConfetti();
      setQuizFeedback('Hooray! You remembered the story perfectly! +30 Stars & +15 Coins!');
      addReward(30, 15, 'stories', `Story: ${story.title}`, 100, 4, 'comprehension', 'easy');
    } else {
      audioService.playTryAgain();
      setQuizFeedback('Almost! Peek back at the pages or try another answer!');
    }
  };

  const stopSongPlayback = () => {
    if (songTimerRef.current) {
      clearInterval(songTimerRef.current);
      songTimerRef.current = null;
    }
    setIsPlayingSong(false);
    setActiveLyricLine(-1);
  };

  const handlePlaySong = () => {
    if (isPlayingSong) {
      stopSongPlayback();
      return;
    }
    setIsPlayingSong(true);
    let step = 0;

    songTimerRef.current = setInterval(() => {
      const freq = song.notes[step % song.notes.length];
      audioService.playXylophoneNote(freq);
      setActiveLyricLine(Math.floor(step / 2) % song.lyrics.length);
      step++;

      if (step >= song.notes.length) {
        stopSongPlayback();
        audioService.playSuccess();
        triggerConfetti();
        addReward(20, 10, 'songs', `Song: ${song.title}`, 100, 2, song.category.toLowerCase(), 'easy');
      }
    }, 520);
  };

  return (
    <div className="min-h-[calc(100vh-110px)] bg-gradient-to-b from-pink-100 via-amber-50 to-sky-100 p-4 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white/90 p-4 rounded-3xl border-2 border-white shadow-md">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn-cartoon bg-sky-50 text-slate-800 font-bold px-4 py-2 rounded-2xl border-2 border-slate-300 flex items-center gap-2 text-sm cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Dashboard
          </button>

          <div className="flex gap-2 bg-slate-100 p-1.5 rounded-2xl">
            <button
              type="button"
              onClick={() => {
                stopSongPlayback();
                setTab('stories');
              }}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer ${
                tab === 'stories' ? 'bg-pink-500 text-white shadow' : 'text-slate-700'
              }`}
            >
              <BookOpen className="w-4 h-4" /> Illustrated Stories
            </button>
            <button
              type="button"
              onClick={() => {
                voiceService.stopSpeaking();
                setTab('songs');
              }}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer ${
                tab === 'songs' ? 'bg-amber-500 text-slate-900 shadow' : 'text-slate-700'
              }`}
            >
              <Music className="w-4 h-4" /> Educational Songs
            </button>
          </div>
        </div>

        {tab === 'stories' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Story Picker Sidebar */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white rounded-3xl p-4 border-2 border-pink-200 shadow-md space-y-2.5">
                <h2 className="text-base font-black text-slate-800">Choose a Story</h2>
                {RICH_STORIES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      voiceService.stopSpeaking();
                      setSelectedStoryIdx(idx);
                      setPageIdx(0);
                      setShowQuiz(false);
                      setQuizFeedback(null);
                    }}
                    className={`w-full text-left p-3 rounded-2xl border-2 cursor-pointer transition ${
                      selectedStoryIdx === idx
                        ? 'bg-pink-50 border-pink-400 shadow-xs'
                        : 'bg-slate-50 border-slate-100 hover:bg-pink-50/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-pink-700 bg-pink-100 px-2 py-0.5 rounded-full">
                        Ages {s.ageGroup}
                      </span>
                      <span className="text-xs font-bold text-slate-400">{s.pages.length} pages</span>
                    </div>
                    <p className="font-black text-slate-800 text-sm mt-1.5">{s.title}</p>
                  </button>
                ))}
              </div>

              <div className="flex justify-center">
                <AnimalTeacher
                  character={story.guide}
                  dialogue={showQuiz ? 'Quiz time! What do you remember?' : story.pages[pageIdx].caption}
                  autoSpeak={false}
                  size="md"
                />
              </div>
            </div>

            {/* Storybook Reader */}
            <div className="lg:col-span-8 bg-white rounded-[32px] p-5 sm:p-8 border-4 border-pink-300 shadow-xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-slate-800">{story.title}</h1>
                {!showQuiz && (
                  <button
                    type="button"
                    onClick={() => handleReadPage(story.pages[pageIdx].text)}
                    className="btn-cartoon bg-sky-500 hover:bg-sky-600 text-white px-4 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 cursor-pointer"
                  >
                    {isReadingAloud ? <Square className="w-3.5 h-3.5 fill-white" /> : <Volume2 className="w-4 h-4" />}
                    {isReadingAloud ? 'Stop Narration' : 'Read Aloud'}
                  </button>
                )}
              </div>

              {!showQuiz ? (
                <>
                  <div
                    className={`rounded-3xl bg-gradient-to-br ${story.themeGradient} p-8 text-center border-2 border-white shadow-inner min-h-[220px] flex flex-col items-center justify-center gap-4`}
                  >
                    <div className="text-6xl sm:text-7xl">{story.pages[pageIdx].sceneEmoji}</div>
                    <p className="text-base sm:text-xl font-bold text-slate-800 leading-relaxed max-w-xl">
                      {story.pages[pageIdx].text}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      disabled={pageIdx === 0}
                      onClick={() => setPageIdx(p => Math.max(0, p - 1))}
                      className="btn-cartoon bg-slate-100 disabled:opacity-40 text-slate-800 font-black px-4 py-2.5 rounded-2xl border-2 border-slate-300 flex items-center gap-1 text-sm cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" /> Previous
                    </button>

                    <div className="flex gap-1.5">
                      {story.pages.map((_, i) => (
                        <span
                          key={i}
                          className={`w-3 h-3 rounded-full ${i === pageIdx ? 'bg-pink-500' : 'bg-slate-200'}`}
                        />
                      ))}
                    </div>

                    {pageIdx < story.pages.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => setPageIdx(p => p + 1)}
                        className="btn-cartoon bg-pink-500 hover:bg-pink-600 text-white font-black px-5 py-2.5 rounded-2xl border-2 border-pink-700 flex items-center gap-1 text-sm cursor-pointer"
                      >
                        Next Page <ChevronRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowQuiz(true)}
                        className="btn-cartoon bg-emerald-400 hover:bg-emerald-500 text-slate-900 font-black px-5 py-2.5 rounded-2xl border-2 border-emerald-700 flex items-center gap-1 text-sm cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" /> Take Story Quiz!
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div className="space-y-4 py-2">
                  <h2 className="text-xl font-black text-slate-800">{story.quiz.question}</h2>
                  <div className="grid gap-3">
                    {story.quiz.options.map(opt => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleStoryQuizAnswer(opt)}
                        className="btn-cartoon p-4 rounded-2xl bg-pink-50 hover:bg-yellow-200 border-2 border-pink-300 text-left font-black text-slate-800 cursor-pointer"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  {quizFeedback && (
                    <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-sm font-bold text-emerald-900 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      <span>{quizFeedback}</span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setShowQuiz(false);
                      setPageIdx(0);
                      setQuizFeedback(null);
                    }}
                    className="text-xs font-black text-pink-700 hover:underline cursor-pointer"
                  >
                    ← Re-read Story
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white rounded-3xl p-4 border-2 border-amber-200 shadow-md space-y-2.5">
                <h2 className="text-base font-black text-slate-800">Music Valley Playlist</h2>
                {RICH_SONGS.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      stopSongPlayback();
                      setSelectedSongIdx(idx);
                    }}
                    className={`w-full text-left p-3 rounded-2xl border-2 cursor-pointer transition ${
                      selectedSongIdx === idx ? 'bg-amber-50 border-amber-400' : 'bg-slate-50 border-slate-100'
                    }`}
                  >
                    <span className="text-[11px] font-black text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                      {s.category} · Ages {s.ageGroup}
                    </span>
                    <p className="font-black text-slate-800 text-sm mt-1">{s.title}</p>
                  </button>
                ))}
              </div>
              <div className="flex justify-center">
                <AnimalTeacher
                  character="parrot"
                  dialogue="Tap Play Song or jam on the colorful xylophone keys!"
                  autoSpeak={false}
                  size="md"
                />
              </div>
            </div>

            <div className="lg:col-span-8 bg-white rounded-[32px] p-5 sm:p-8 border-4 border-amber-300 shadow-xl space-y-6">
              <div className={`rounded-3xl bg-gradient-to-r ${song.color} p-6 text-slate-900 flex flex-wrap items-center justify-between gap-4`}>
                <div>
                  <span className="text-xs font-black uppercase bg-white/70 px-3 py-1 rounded-full">
                    {song.category} Song
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-black mt-2">{song.title}</h1>
                </div>
                <button
                  type="button"
                  onClick={handlePlaySong}
                  className="btn-cartoon bg-white text-slate-900 font-black px-5 py-3 rounded-2xl border-2 border-slate-800 flex items-center gap-2 cursor-pointer"
                >
                  {isPlayingSong ? <Square className="w-4 h-4 fill-slate-900" /> : <Play className="w-4 h-4 fill-slate-900" />}
                  {isPlayingSong ? 'Stop Melody' : 'Play & Sing Along'}
                </button>
              </div>

              {/* Lyrics Display */}
              <div className="space-y-2.5 bg-amber-50/70 p-4 rounded-2xl border border-amber-200">
                {song.lyrics.map((line, i) => (
                  <p
                    key={i}
                    className={`px-3 py-2 rounded-xl font-extrabold text-sm sm:text-base transition ${
                      activeLyricLine === i ? 'bg-yellow-300 text-slate-900 scale-[1.01]' : 'text-slate-700'
                    }`}
                  >
                    🎵 {line}
                  </p>
                ))}
              </div>

              {/* Interactive Rainbow Xylophone */}
              <div>
                <h2 className="text-sm font-black text-slate-700 mb-3">Interactive Xylophone Pad</h2>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {XYLOPHONE_KEYS.map(key => (
                    <button
                      key={key.label}
                      type="button"
                      onClick={() => audioService.playXylophoneNote(key.freq)}
                      className={`btn-cartoon ${key.color} text-white font-black py-6 rounded-2xl border-b-4 text-base cursor-pointer shadow`}
                    >
                      {key.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
