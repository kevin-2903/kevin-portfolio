// Tiny mutable stores shared between DOM effects and animation loops.
// Mutated every frame, so they are plain objects, not React state.

export const scrollState = {
  velocity: 0, // Lenis velocity, px per frame
  y: 0,
};

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const isCoarsePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
