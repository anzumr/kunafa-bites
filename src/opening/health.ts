export type Verdict = 'ok' | 'slow';
/** Watches real frame times and says when the device cannot keep up. */
export class FrameMonitor {
  static readonly WINDOW = 14;
  static readonly SLOW_MS = 34;
  /** Longer than this is a hidden tab or a sleeping phone, not a slow frame. */
  static readonly GAP_MS = 1000;
  private frames: number[] = [];
  get median(): number { const s = [...this.frames].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0; }
  reset() { this.frames = []; }
  sample(dt: number): Verdict {
    if (dt > 0 && dt < FrameMonitor.GAP_MS) { this.frames.push(dt); if (this.frames.length > FrameMonitor.WINDOW) this.frames.shift(); }
    return this.frames.length === FrameMonitor.WINDOW && this.median > FrameMonitor.SLOW_MS ? 'slow' : 'ok';
  }
}
