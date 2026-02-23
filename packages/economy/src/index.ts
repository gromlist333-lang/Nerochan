export const economyConfig = {
  coins: {
    dailyReadCap: 200,
    dailyActivityCap: 500,
    spendOrder: 'earned_first' as const,
  },
  reading: {
    minScroll: 85,
    secondsPerPage: 4,
    minSeconds: 30,
    baseReward: 2,
    perPageReward: 0,
  },
  market: {
    feeRate: 0.07,
  },
  packs: {
    guarantees: {
      minRPlus: 1,
    },
  },
};
