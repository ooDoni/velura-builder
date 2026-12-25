// All three Canto 0 captures have 135 Health, 32.4% Cold and 10% Fall.
// That pair matches Crag Furs (+10 Health), so 125 is an estimate before
// equipping it. Posture is the inventory value, not the combat guard bar.
export const startingStats = { health: 125, posture: 0, blood: 100, pulse: 80 }
export const vitals = Object.keys(startingStats)

export function sanitizeBases(values) {
  return Object.fromEntries(vitals.flatMap(key => {
    const value = values?.[key]
    return Number.isFinite(value) && value >= 0 && value <= 1000000
      ? [[key, Number(value.toFixed(3))]] : []
  }))
}

export function startingValue(build, key) {
  return build.baseStats?.[key] ?? startingStats[key]
}

export function sheetValue(build, key, bonus) {
  return Number((startingValue(build, key) + bonus).toPrecision(14))
}

export function baseLabel(build, key) {
  if (build.baseStats?.[key] != null) return 'Custom base'
  if (key === 'health') return 'Base · estimated'
  if (key === 'posture') return 'Base · inventory'
  return 'Base'
}
