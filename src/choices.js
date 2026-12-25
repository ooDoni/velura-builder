export const classLevel = (item) => ({ Base: 1, Super: 10, Ultra: 15 })[item?.tier] || 0

export function lineageTotals(items) {
  const totals = {}
  for (const { lineageRarity, chance } of items) {
    if (lineageRarity && chance != null) {
      totals[lineageRarity] = Math.round(((totals[lineageRarity] || 0) + chance) * 10) / 10
    }
  }
  return totals
}

export function match(term, ...strings) {
  if (!term) return true
  const normalize = (value) =>
    value.replace(/(\p{L})-(?=\p{L})/gu, '$1 ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  return normalize(strings.join(' ')).includes(normalize(term.trim()))
}

// Keep the saved key independent of labels, odds and other display metadata.
export function choiceGroups(items, group) {
  const groups = new Map()
  const odds = group === 'lineageRarity' ? lineageTotals(items) : {}
  for (const item of items) {
    const key = item.name ?? item
    const tone = item.lineageRarity || item.tier || item.rarity || item.item?.rarity
    const name = group ? item[group] ?? 'Unlisted' : ''
    if (!groups.has(name)) {
      const rank = group === 'tier' || group === 'lineageRarity' || group === 'rarity'
      groups.set(name, {
        name,
        tone: rank ? tone : undefined,
        note: odds[name] != null ? odds[name] + '% recorded' :
          group === 'tier' && classLevel(item) ? 'Canto ' + classLevel(item) : '',
        options: [],
      })
    }
    groups.get(name).options.push({
      key,
      text: item.chance != null ? key : item.label || key,
      tone,
      odds: item.chance != null ? item.chance + '%' : '',
      badge: group === 'rarity' || key === tone ? '' : item.rarity || item.item?.rarity || '',
      stat: item.stat,
      weapon: group === 'type' ? item.type : item.weaponType,
      ...(item.family && { family: item.family }),
    })
  }
  return [...groups.values()]
}

export function filterGroups(groups, term) {
  if (!term.trim()) return groups
  return groups.flatMap((group) => {
    const options = group.options.filter((o) =>
      match(term, o.text, o.tone, o.odds, group.name, group.note, o.family))
    return options.length ? [{ ...group, options }] : []
  })
}

// Fixed coordinates keep the panel out of nested scrolling lists and dialogs.
export function menuPosition(rect, viewport, preferredWidth) {
  const pad = 10
  const gap = 5
  const { width, height, offsetLeft = 0, offsetTop = 0 } = viewport
  const roomBelow = height + offsetTop - rect.bottom - gap - pad
  const roomAbove = rect.top - offsetTop - gap - pad
  const up = roomBelow < Math.min(height * 0.55, 460) && roomAbove > roomBelow
  const menuWidth = Math.min(Math.max(rect.width, preferredWidth), width - 2 * pad)
  const left = Math.max(offsetLeft + pad, Math.min(rect.left, width + offsetLeft - menuWidth - pad))
  const available = up ? roomAbove : roomBelow
  // When the virtual keyboard leaves little room, use the remaining viewport.
  if (available < 165) {
    return { left, width: menuWidth, top: offsetTop + pad, maxHeight: height - pad * 2 }
  }
  return {
    left, width: menuWidth, maxHeight: Math.min(available, 492),
    top: up ? rect.top - gap : rect.bottom + gap,
    transform: up ? 'translateY(-100%)' : undefined,
  }
}
