import { AnimalType } from '../types';

export interface VoiceOptions {
  pitch?: number;
  rate?: number;
  volume?: number;
  voiceName?: string;
  animal?: AnimalType;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: unknown) => void;
}

export const ANIMAL_PERSONALITIES: Record<
  AnimalType,
  { name: string; title: string; pitch: number; rate: number; catchphrase: string }
> = {
  panda: {
    name: 'Pao Panda',
    title: 'Primary Learning Companion',
    pitch: 1.15,
    rate: 0.95,
    catchphrase: 'Take a deep breath and explore one step at a time!',
  },
  rabbit: {
    name: 'Barnaby Bunny',
    title: 'Number Mountain Teacher',
    pitch: 1.32,
    rate: 1.02,
    catchphrase: 'Hop, skip, and count! Numbers are full of surprises!',
  },
  elephant: {
    name: 'Ellie Elephant',
    title: 'Abacus Garden Teacher',
    pitch: 0.88,
    rate: 0.9,
    catchphrase: 'Steady as an elephant! Slide each bead with care.',
  },
  fox: {
    name: 'Felix Fox',
    title: 'Coding Forest Guide',
    pitch: 1.18,
    rate: 1.0,
    catchphrase: 'Clever coders test, debug, and try again!',
  },
  owl: {
    name: 'Ollie Owl',
    title: 'Puzzle Cave Mentor',
    pitch: 0.96,
    rate: 0.92,
    catchphrase: 'Hoo-hoo! Look closely for hidden clues and patterns.',
  },
  monkey: {
    name: 'Milo Monkey',
    title: 'Story Kingdom Guide',
    pitch: 1.28,
    rate: 1.02,
    catchphrase: 'Ooh-ooh! Every page holds a wonderful adventure!',
  },
  parrot: {
    name: 'Pip Parrot',
    title: 'Music Valley Maestro',
    pitch: 1.38,
    rate: 1.04,
    catchphrase: 'Squawk-and-sing! Rhythm helps our brains remember!',
  },
};

class VoiceService {
  private isMutedState: boolean = false;
  private preferredVoiceName: string | null = null;
  private defaultPitch: number = 1.15;
  private defaultRate: number = 0.95;
  private defaultVolume: number = 1.0;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = () => {
          window.speechSynthesis.getVoices();
        };
      }
    }
  }

  public setMuted(muted: boolean) {
    this.isMutedState = muted;
    if (muted) {
      this.stopSpeaking();
    }
  }

  public isMuted(): boolean {
    return this.isMutedState;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.isMutedState);
    return this.isMutedState;
  }

  public setVoice(voiceName: string) {
    this.preferredVoiceName = voiceName;
  }

  public setRate(rate: number) {
    this.defaultRate = rate;
  }

  public setPitch(pitch: number) {
    this.defaultPitch = pitch;
  }

  public setVolume(volume: number) {
    this.defaultVolume = volume;
  }

  public stopSpeaking() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public speak(text: string, options: VoiceOptions = {}) {
    if (this.isMutedState || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      options.onStart?.();
      setTimeout(() => options.onEnd?.(), 600);
      return;
    }

    this.stopSpeaking();

    const personality = options.animal ? ANIMAL_PERSONALITIES[options.animal] : undefined;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = options.pitch ?? personality?.pitch ?? this.defaultPitch;
    utterance.rate = options.rate ?? personality?.rate ?? this.defaultRate;
    utterance.volume = options.volume ?? this.defaultVolume;

    const voices = window.speechSynthesis.getVoices();
    let selectedVoice: SpeechSynthesisVoice | undefined;

    if (options.voiceName || this.preferredVoiceName) {
      const nameToMatch = options.voiceName || this.preferredVoiceName;
      selectedVoice = voices.find(v => v.name.toLowerCase().includes(nameToMatch!.toLowerCase()));
    }

    if (!selectedVoice) {
      selectedVoice = voices.find(
        v =>
          v.lang.startsWith('en') &&
          (v.name.includes('Google') ||
            v.name.includes('Natural') ||
            v.name.includes('Samantha') ||
            v.name.includes('Karen') ||
            v.name.includes('Victoria'))
      );
    }

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.onstart = () => options.onStart?.();
    utterance.onend = () => options.onEnd?.();
    utterance.onerror = e => {
      options.onError?.(e);
      options.onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  }

  public isSpeechRecognitionSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
  }

  public listenOnce(onTranscript: (text: string) => void, onError?: (msg: string) => void): () => void {
    if (typeof window === 'undefined') return () => {};
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      onError?.('Speech recognition is not supported in this browser.');
      return () => {};
    }

    const recognition = new SpeechRec();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) onTranscript(transcript);
    };
    recognition.onerror = (event: any) => {
      onError?.(event.error || 'Could not hear clearly.');
    };

    recognition.start();
    return () => {
      try {
        recognition.stop();
      } catch {
        // ignore stop errors
      }
    };
  }
}

export const voiceService = new VoiceService();
