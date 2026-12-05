import { Howl, Howler } from 'howler';

export type SfxName =
  | 'step'
  | 'jump'
  | 'pickup'
  | 'excuse'
  | 'tieup'
  | 'scribble'
  | 'powerup'
  | 'complete'
  | 'win'
  | 'lose'
  | 'button'
  | 'fire'
  | 'buy';

class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxName, Howl>> = {};
  private unlocked = false;
  private muted = false;
  private scribbleCooldown = 0;

  public init(): void {
    if (this.bgm) return;
    this.bgm = new Howl({
      src: ['assets/audio/bgm_office.mp3'],
      loop: true,
      volume: 0.34,
      preload: true,
    });

    const names: SfxName[] = [
      'step',
      'jump',
      'pickup',
      'excuse',
      'tieup',
      'scribble',
      'powerup',
      'complete',
      'win',
      'lose',
      'button',
      'fire',
      'buy',
    ];
    for (const name of names) {
      this.sfx[name] = new Howl({
        src: [`assets/audio/sfx_${name}.wav`],
        volume: name === 'step' ? 0.25 : name === 'fire' ? 0.8 : 0.65,
        preload: true,
      });
    }
  }

  public unlockAndStartBgm(): void {
    this.init();
    if (this.unlocked) {
      if (this.bgm && !this.bgm.playing() && !this.muted) {
        this.bgm.play();
      }
      return;
    }
    this.unlocked = true;
    try {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        void Howler.ctx.resume();
      }
    } catch {
      // Ignore in headless environments
    }
    if (this.bgm && !this.bgm.playing() && !this.muted) {
      this.bgm.play();
    }
  }

  public play(name: SfxName): void {
    if (!this.unlocked || this.muted) return;
    const h = this.sfx[name];
    if (!h) return;
    if (name === 'scribble') {
      const now = performance.now();
      if (now - this.scribbleCooldown < 280) return;
      this.scribbleCooldown = now;
    }
    h.play();
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    Howler.mute(this.muted);
    if (!this.muted && this.unlocked && this.bgm && !this.bgm.playing()) {
      this.bgm.play();
    }
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }
}

export const audio = new AudioManager();
