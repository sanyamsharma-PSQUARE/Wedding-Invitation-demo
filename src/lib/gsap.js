import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

export { gsap, ScrollTrigger, SplitText };
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const root = document.documentElement;
export const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isTouch = matchMedia('(pointer: coarse)').matches;
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** A short haptic tick where the device supports it (Android Chrome). */
export function haptic(ms = 12) {
  try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { /* not supported */ }
}

/** Rough capability check so slower phones get the lighter path. */
export function canUseWebGL() {
  if (RM) return false;
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return false;
    const mem = navigator.deviceMemory || 4;
    const cores = navigator.hardwareConcurrency || 4;
    return mem >= 2 && cores >= 4;
  } catch (e) { return false; }
}
