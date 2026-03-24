export type Settings = {
  thresholds: {
    co2:         { warning: number; alert: number }
    temperature: { warning: number; alert: number }
    humidity:    { warning: number; alert: number }
    tvoc:        { warning: number; alert: number }
  }
  offlineMinutes: number
}

export const DEFAULT_SETTINGS: Settings = {
  thresholds: {
    co2:         { warning: 800,  alert: 1000 },
    temperature: { warning: 28,   alert: 30   },
    humidity:    { warning: 70,   alert: 80   },
    tvoc:        { warning: 0.3,  alert: 0.5  },
  },
  offlineMinutes: 60,
}
