
export const HomeFlowMotion = {
  duration: {
    instant: 80,
    fast: 120,
    normal: 250,
    entrance: 450,
    slow: 600,
    counter: 800,
  },

  stagger: {
    fast: 40,
    normal: 70,
    relaxed: 100,
  },

  distance: {
    subtle: 4,
    small: 8,
    medium: 16,
    large: 24,
  },

  scale: {
    pressed: 0.97,
    cardPressed: 0.985,
    normal: 1,
  },

  spring: {
    gentle: {
      damping: 22,
      stiffness: 180,
      mass: 1,
    },

    responsive: {
      damping: 18,
      stiffness: 280,
      mass: 0.8,
    },

    celebratory: {
      damping: 14,
      stiffness: 180,
      mass: 0.8,
    },
  },
} as const;
