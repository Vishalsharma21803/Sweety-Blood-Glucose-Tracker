import { useInView, useReducedMotion } from 'motion/react';
import { useEffect, useState, type RefObject } from 'react';
import { SLOTS } from '../../constants/readings';

const LAST_SLOT = SLOTS.length - 1;
const FIGURES = SLOTS.length;
const MOONSET = SLOTS.length + 1;

/** Seconds for each step: one for every time of day, then the figures, then the moon sets. */
const STEPS = [1.9, 1.9, 1.9, 1.9, 3.8, 1.3];

/**
 * Plays the example day from sunrise to the finished figures, again and again.
 * Waits while nobody can see it, and never starts for people who reduced motion.
 */
export function useDayStory(ref: RefObject<HTMLElement | null>) {
  const canPlay = !useReducedMotion();
  const [wantsToPlay, setWantsToPlay] = useState(true);
  const [step, setStep] = useState(0);
  const isVisible = useInView(ref, { amount: 0.3 });
  const isPlaying = canPlay && wantsToPlay;

  useEffect(() => {
    if (!isPlaying || !isVisible) return;
    const timer = setTimeout(() => setStep((step + 1) % STEPS.length), STEPS[step]! * 1000);
    return () => clearTimeout(timer);
  }, [isPlaying, isVisible, step]);

  return {
    canPlay,
    isPlaying,
    /** The time of day the story has reached. */
    slotIndex: Math.min(step, LAST_SLOT),
    showsFigures: !isPlaying || step === FIGURES,
    isMoonset: isPlaying && step === MOONSET,
    pause: () => setWantsToPlay(false),
    /** Clears the picture first, then starts with the sunrise. */
    play: () => {
      setStep(MOONSET);
      setWantsToPlay(true);
    },
  };
}
