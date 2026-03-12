// Web Audio API 기반 절차적 효과음

let ctx = null

function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  return ctx
}

function beep({ freq = 440, freq2 = null, type = 'square', vol = 0.15, dur = 0.08, attack = 0.005, decay = 0.05 } = {}) {
  try {
    const c = getCtx()
    const osc = c.createOscillator()
    const gain = c.createGain()
    osc.connect(gain)
    gain.connect(c.destination)

    osc.type = type
    osc.frequency.setValueAtTime(freq, c.currentTime)
    if (freq2) osc.frequency.linearRampToValueAtTime(freq2, c.currentTime + dur)

    gain.gain.setValueAtTime(0, c.currentTime)
    gain.gain.linearRampToValueAtTime(vol, c.currentTime + attack)
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur)

    osc.start(c.currentTime)
    osc.stop(c.currentTime + dur)
  } catch (_) {}
}

// 적 피격 (짧은 틱)
export function sfxEnemyHit() {
  beep({ freq: 180, freq2: 90, type: 'square', vol: 0.07, dur: 0.04 })
}

// 플레이어 피격 (둔탁한 저음)
let _lastPlayerHit = 0
export function sfxPlayerHit() {
  const now = Date.now()
  if (now - _lastPlayerHit < 150) return // 너무 자주 재생 방지
  _lastPlayerHit = now
  beep({ freq: 120, freq2: 60, type: 'sawtooth', vol: 0.18, dur: 0.18 })
}

// XP 젬 획득 (맑은 고음)
export function sfxPickup() {
  beep({ freq: 880, freq2: 1200, type: 'sine', vol: 0.1, dur: 0.07, attack: 0.003 })
}

// 레벨업 (상승 화음)
export function sfxLevelUp() {
  try {
    const c = getCtx()
    const notes = [523, 659, 784, 1047]
    notes.forEach((f, i) => {
      setTimeout(() => {
        beep({ freq: f, type: 'sine', vol: 0.2, dur: 0.25, attack: 0.01 })
      }, i * 80)
    })
  } catch (_) {}
}

// 게임오버 (하강)
export function sfxGameOver() {
  try {
    const c = getCtx()
    const notes = [400, 300, 220, 160]
    notes.forEach((f, i) => {
      setTimeout(() => {
        beep({ freq: f, type: 'sawtooth', vol: 0.2, dur: 0.3 })
      }, i * 100)
    })
  } catch (_) {}
}
