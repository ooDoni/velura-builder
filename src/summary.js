import { attributes, breakdown } from './model.js'
import { statGroups } from './data/statInfo.js'
import { baseLabel, sheetValue, startingValue, vitals } from './vitals.js'

export const summaryGroups = [
  ['Max stats', vitals],
  ['Combat', ['damage', 'postureDamage', 'reduction', 'postureReduction', 'postureRecovery', 'lifesteal']],
  ['Resistances', statGroups.Resistances],
  ['Other bonuses', ['speed', 'restHealing', 'pulseGain', 'heatAffinity', 'stormAffinity']],
]

// Keep the inventory's bonus values unchanged. Only the four pools have
// starting values. The others show their individual fixed modifiers.
export function summaryStats(build) {
  const { total, sources, bonuses } = breakdown(build)
  const groups = summaryGroups.map(([title, keys]) => ({
    title,
    stats: keys.map(key => {
      const pool = vitals.includes(key)
      const base = pool ? startingValue(build, key) : null
      const bonus = total[key]
      const maximum = pool ? sheetValue(build, key, bonus) : null
      return { key, pool, base, bonus, maximum, label: pool && baseLabel(build, key), sources: sources[key] }
    }),
  }))
  return { groups, bonuses }
}

// Innate points don't spend Codex or raise the allocation cap.
export function summaryAttributes(build) {
  return attributes.map(name => {
    const extra = build.race === 'Auren' ||
      (name === 'Breath' && ['Enkari', 'Wukari'].includes(build.race)) ? 5 : 0
    const assigned = build.points[name]
    return { name, assigned, extra, effective: assigned + extra }
  })
}
