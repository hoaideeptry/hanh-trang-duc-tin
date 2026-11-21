import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Howl } from 'howler';

interface SoundContextType {
  isMuted: boolean;
  toggleMute: () => void;
  playClick: () => void;
  playCorrect: () => void;
  playWrong: () => void;
  playVictory: () => void;
}

const SoundContext = createContext<SoundContextType | undefined>(undefined);

// Web Audio API Synthesizer để tạo âm thanh tức thì nếu file .mp3 chưa có
class SynthAudioFallback {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  playTone(freq: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.1) {
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(gainVal, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Bỏ qua lỗi audio context trên một số trình duyệt
    }
  }

  playClick() {
    this.playTone(600, 0.08, 'triangle', 0.08);
  }

  playCorrect() {
    this.playTone(523.25, 0.1, 'sine', 0.12); // C5
    setTimeout(() => this.playTone(659.25, 0.12, 'sine', 0.12), 100); // E5
    setTimeout(() => this.playTone(783.99, 0.25, 'sine', 0.15), 200); // G5
  }

  playWrong() {
    this.playTone(330, 0.15, 'sawtooth', 0.08);
    setTimeout(() => this.playTone(280, 0.25, 'sawtooth', 0.08), 120);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C E G C
    notes.forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 0.3, 'triangle', 0.15), idx * 120);
    });
  }
}

const synth = new SynthAudioFallback();

export function SoundProvider({ children }: { children: ReactNode }) {
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    return localStorage.getItem('sound_muted') === 'true';
  });

  const [sounds, setSounds] = useState<{ [key: string]: Howl | null }>({});

  useEffect(() => {
    // Khởi tạo Howler với try-catch an toàn
    const createSafeHowl = (src: string) => {
      try {
        return new Howl({
          src: [src],
          volume: 0.5,
          onloaderror: () => {
            // Không làm crash ứng dụng khi chưa có file mp3
          },
        });
      } catch {
        return null;
      }
    };

    setSounds({
      click: createSafeHowl('/assets/audio/click.mp3'),
      correct: createSafeHowl('/assets/audio/correct.mp3'),
      wrong: createSafeHowl('/assets/audio/wrong.mp3'),
      victory: createSafeHowl('/assets/audio/victory.mp3'),
    });
  }, []);

  const toggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      localStorage.setItem('sound_muted', String(next));
      return next;
    });
  };

  const playClick = () => {
    if (isMuted) return;
    if (sounds.click && sounds.click.state() === 'loaded') {
      sounds.click.play();
    } else {
      synth.playClick();
    }
  };

  const playCorrect = () => {
    if (isMuted) return;
    if (sounds.correct && sounds.correct.state() === 'loaded') {
      sounds.correct.play();
    } else {
      synth.playCorrect();
    }
  };

  const playWrong = () => {
    if (isMuted) return;
    if (sounds.wrong && sounds.wrong.state() === 'loaded') {
      sounds.wrong.play();
    } else {
      synth.playWrong();
    }
  };

  const playVictory = () => {
    if (isMuted) return;
    if (sounds.victory && sounds.victory.state() === 'loaded') {
      sounds.victory.play();
    } else {
      synth.playVictory();
    }
  };

  return (
    <SoundContext.Provider
      value={{
        isMuted,
        toggleMute,
        playClick,
        playCorrect,
        playWrong,
        playVictory,
      }}
    >
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  const context = useContext(SoundContext);
  if (!context) {
    throw new Error('useSound must be used within a SoundProvider');
  }
  return context;
}
