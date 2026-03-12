import { reactive } from 'vue'

export const gameState = reactive({
  screen: 'menu', // 'menu' | 'playing' | 'levelup' | 'gameover'
  paused: false,
  hp: 100,
  maxHp: 100,
  xp: 0,
  xpNeeded: 100,
  level: 1,
  time: 0,
  kills: 0,
  upgrades: [],
  onUpgradeSelected: null,
})
