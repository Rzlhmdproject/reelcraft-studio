import type { SfxType } from "@/types/storyboard";

const FREQ_HZ: Record<SfxType, number> = {
  pop: 880,
  click: 1400,
  whoosh: 220,
  chime: 1760,
};

export function playSfxPreview(type: SfxType): void {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type === "whoosh" ? "sawtooth" : "sine";
    osc.frequency.value = FREQ_HZ[type];
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.28);
    osc.onended = () => ctx.close();
  } catch {
    // audio preview gagal diam-diam — bukan fitur kritis
  }
}

export function speakPreview(text: string, rate: number = 1): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "id-ID";
    utter.rate = rate;
    window.speechSynthesis.speak(utter);
  } catch {
    // preview suara gagal diam-diam
  }
}
