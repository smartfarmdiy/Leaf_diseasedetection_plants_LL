import confetti from 'canvas-confetti';

/**
 * Triggers a subtle, elegant celebratory confetti animation 
 * when a user completes a farm operation or task.
 */
export const triggerTaskConfetti = () => {
  try {
    // Subtle side/center burst
    confetti({
      particleCount: 45,
      spread: 60,
      startVelocity: 28,
      origin: { y: 0.7 },
      colors: ['#10b981', '#059669', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'],
      disableForReducedMotion: true,
      scalar: 0.9,
      ticks: 200,
    });
  } catch (err) {
    // Gracefully handle if canvas is not supported or reduced motion
    console.warn('Confetti animation skipped:', err);
  }
};
