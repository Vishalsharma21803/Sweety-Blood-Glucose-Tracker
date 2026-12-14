/** Seconds. Small feedback is quick, and only the day scene takes its time. */
export const DURATION = { fast: 0.12, base: 0.22, slow: 0.4, scene: 0.8, story: 1.2 } as const;

/** Starts at once and settles gently, without bouncing. */
export const EASE_ARRIVE = [0.16, 1, 0.3, 1] as const;

/** For long ways, such as the sun crossing the sky. Starts softly, so the eye can follow. */
export const EASE_TRAVEL = [0.45, 0.05, 0.15, 1] as const;
