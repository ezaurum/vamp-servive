import { OrbWeapon, KnifeWeapon, GarlicWeapon, AxeWeapon } from './Weapon.js'

const STAT_UPGRADES = [
  {
    id: 'hp', name: 'Max Health', icon: '💗', type: 'stat',
    description: 'Max HP +20%, restore 30 HP',
    apply(g) { g.player.maxHp = Math.floor(g.player.maxHp * 1.2); g.player.hp = Math.min(g.player.hp + 30, g.player.maxHp) },
  },
  {
    id: 'speed', name: 'Move Speed', icon: '👟', type: 'stat',
    description: 'Movement speed +10%',
    apply(g) { g.player.speed *= 1.10 },
  },
  {
    id: 'might', name: 'Might', icon: '⚔️', type: 'stat',
    description: 'All damage +15%',
    apply(g) { g.player.might *= 1.15 },
  },
  {
    id: 'recovery', name: 'Recovery', icon: '💚', type: 'stat',
    description: 'Regen +2 HP per second',
    apply(g) { g.player.recovery += 2 },
  },
  {
    id: 'armor', name: 'Armor', icon: '🛡️', type: 'stat',
    description: 'Reduces damage taken',
    apply(g) { g.player.armor += 5 },
  },
  {
    id: 'area', name: 'Area', icon: '🔵', type: 'stat',
    description: 'Weapon area +15%',
    apply(g) { g.player.area *= 1.15 },
  },
]

const WEAPON_DEFS = [
  {
    id: 'orb', name: 'Magic Orb', icon: '🔮', maxLevel: 5,
    WeaponClass: OrbWeapon,
    descriptions: [
      'Orbiting magic orb damages enemies',
      '+1 orb, bigger and more damage',
      '+1 orb, spins faster',
      '+1 orb, larger orbit',
      'MAX: Orb storm!',
    ],
  },
  {
    id: 'knife', name: 'Knife', icon: '🗡️', maxLevel: 5,
    WeaponClass: KnifeWeapon,
    descriptions: [
      'Throw a knife in movement direction',
      'Faster throw, more damage',
      '+1 knife, pierces enemies',
      'Wider blades, more pierce',
      'MAX: Blade storm!',
    ],
  },
  {
    id: 'garlic', name: 'Garlic', icon: '🧄', maxLevel: 5,
    WeaponClass: GarlicWeapon,
    descriptions: [
      'Aura that damages nearby enemies',
      'Larger aura radius',
      '+Damage, hits more often',
      'Even larger, repels foes',
      'MAX: Garlic fortress!',
    ],
  },
  {
    id: 'axe', name: 'Holy Axe', icon: '🪓', maxLevel: 5,
    WeaponClass: AxeWeapon,
    descriptions: [
      'Throws an axe in an arc',
      '+1 axe, more damage',
      'Bigger axes',
      '+1 axe, wider arc',
      'MAX: Axe hurricane!',
    ],
  },
]

export function getUpgradePool(game) {
  const player = game.player
  const pool = []

  for (const def of WEAPON_DEFS) {
    const existing = player.getWeapon(def.id)
    const curLevel = existing ? existing.level : 0
    if (curLevel < def.maxLevel) {
      const nextLevel = curLevel + 1
      pool.push({
        id: `${def.id}_${nextLevel}`,
        name: def.name,
        icon: def.icon,
        description: def.descriptions[curLevel],
        level: nextLevel,
        type: 'weapon',
        apply(g) {
          const w = g.player.getWeapon(def.id)
          if (!w) g.player.addWeapon(new def.WeaponClass(g.scene, g.player))
          else w.levelUp()
        },
      })
    }
  }

  pool.push(...STAT_UPGRADES)

  // Shuffle then pick ensuring at least 1 weapon + 1 stat when possible
  pool.sort(() => Math.random() - 0.5)
  const weapons = pool.filter(u => u.type === 'weapon')
  const stats = pool.filter(u => u.type === 'stat')
  const result = []
  if (weapons.length) result.push(weapons[0])
  if (stats.length) result.push(stats[0])
  for (const u of pool) {
    if (result.length >= 3) break
    if (!result.includes(u)) result.push(u)
  }
  return result.slice(0, 3)
}
