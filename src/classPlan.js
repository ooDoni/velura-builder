import { classes } from './data/world.js'
import { classLevel } from './choices.js'

const heart = 'Heart Path'
const pinnacle = 'Martial Pinnacle'
const flowers = 'Three Flowers Gather At the Summit'
const index = new Map(classes.map(c => [c.name, c]))
const supers = classes.filter(c => c.tier === 'Super')
export const classKeys = ['className', 'secondClass', 'extraClass']
const shared = names => names.includes(heart) && names.includes(pinnacle)

// Keep the two existing save fields. Only a shared slot can have a third name.
export function normalizeClasses(source) {
  const first = index.get(source.className)
  const next = index.get(source.secondClass)
  const extra = index.get(source.extraClass)
  const single = name => ({ className: name || '', secondClass: '', extraClass: '' })
  if (!first) return single()
  if (first.name === heart && next?.tier === 'Ultra') return single(next.name)
  if (first.tier !== 'Super' || next?.tier !== 'Super' || first === next) return single(first.name)
  const names = [first.name, next.name]
  if (extra?.tier === 'Super' && !names.includes(extra.name)) {
    if (shared([...names, extra.name])) {
      // Keep both halves of the shared slot together, regardless of pick order.
      names.push(extra.name)
      names.sort((a, b) => Number(![heart, pinnacle].includes(a)) - Number(![heart, pinnacle].includes(b)))
    } else if (names.includes(heart)) {
      // An incompatible old loadout loses only Heart Path.
      names.splice(names.indexOf(heart), 1)
      names.push(extra.name)
    }
  }
  return { className: names[0], secondClass: names[1], extraClass: names[2] || '' }
}

export function classPlan(build) {
  const names = classKeys.map(k => build[k]).filter(Boolean)
  const primary = index.get(build.className)
  const paired = shared(names)
  const slots = primary?.tier === 'Super' ? names.length - Number(paired) : 0
  const double = slots === 2
  const ready = !!primary && build.canto >= classLevel(primary)
  const ultraGoal = ready && (primary.tier === 'Ultra' || double)
  let note = ''
  if (double) {
    note = 'Double Super · Both slots filled. Ultra classes are locked.'
    if (ultraGoal) note += ' Counts as Ultra for bloodline goals.'
  } else if (paired) {
    note = 'Heart Path and Martial Pinnacle share one slot. The path to Three Flowers is open.'
  }
  return { names, primary, paired, double, ultraGoal, note }
}

export function classBlock(build, name) {
  const { names, primary, double } = classPlan(build)
  if (names.includes(name)) return ''
  if (name === heart && (primary?.tier === 'Ultra' || double))
    return 'Remove your Ultra or free a Super slot before starting Heart Path.'
  if (index.get(name)?.tier === 'Ultra') {
    if (double) return 'Free a Super slot to choose an Ultra class.'
    if (names.includes(heart) && name !== flowers) return 'Remove Heart Path before choosing this Ultra.'
  }
  return ''
}

// The sheet and Skills & Traits use the same list of legal choices.
export function classFields(build) {
  const { names, primary, paired } = classPlan(build)
  const fields = [{ key: 'className', short: 'Class', label: 'Class', items: classes }]
  if (primary?.tier === 'Super') {
    fields.push({ key: 'secondClass', short: paired ? 'Shared' : 'Second', label: 'Second class', items: supers })
    if (paired) fields.push({ key: 'extraClass', short: 'Second', label: 'Second Super slot', items: supers })
    else if (names.length === 2 && names.includes(heart)) {
      fields.push({ key: 'extraClass', short: 'Shared', label: 'Shared class', items: [index.get(pinnacle)] })
    }
  }
  return fields.map(field => ({
    ...field,
    items: field.items.filter(c => c.name === build[field.key] ||
      (!(build.extraClass && field.key !== 'extraClass') &&
        !names.includes(c.name) && !classBlock(build, c.name))),
  }))
}

export function changeClass(build, key, value) {
  if (value && classBlock(build, value)) return null
  const names = classKeys.map(k => k === key ? value : build[k]).filter(Boolean)
  if (!shared(names) && names.length > 2) return null
  return normalizeClasses({ className: names[0], secondClass: names[1], extraClass: names[2] })
}

export function wikiClassAction(build, item) {
  const { names, primary, double, paired } = classPlan(build)
  if (names.includes(item.name))
    return { key: classKeys[names.indexOf(item.name)], value: '', label: 'Remove from Build' }
  let reason = classBlock(build, item.name)
  let key = 'className'
  if (item.tier === 'Super' && primary?.tier === 'Super') {
    const joinsHeart = item.name === pinnacle && names.includes(heart)
    if (double && !joinsHeart) reason ||= 'Free a Super slot in Stats before adding another class.'
    key = paired || (double && joinsHeart) ? 'extraClass' : 'secondClass'
  }
  const label = key !== 'className' ? 'Add to Build' : primary ? 'Replace class' : 'Add to Build'
  return { key, value: item.name, label, reason }
}
