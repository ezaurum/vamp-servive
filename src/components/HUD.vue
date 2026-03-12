<template>
  <div class="hud">
    <!-- HP -->
    <div class="hud-hp">
      <span class="icon">❤️</span>
      <div class="bar-wrap">
        <div class="bar-fill hp-fill" :style="{ width: hpPct + '%' }" />
        <span class="bar-text">{{ Math.ceil(gs.hp) }} / {{ gs.maxHp }}</span>
      </div>
    </div>

    <!-- Timer -->
    <div class="hud-timer">{{ fmtTime }}</div>

    <!-- Kills -->
    <div class="hud-kills">
      <span class="icon">💀</span>
      {{ gs.kills.toLocaleString() }}
    </div>

    <!-- Level -->
    <div class="hud-level">Lv.{{ gs.level }}</div>

    <!-- XP bar -->
    <div class="hud-xp">
      <div class="xp-fill" :style="{ width: xpPct + '%' }" />
      <span class="xp-text">{{ gs.xp }} / {{ gs.xpNeeded }} XP</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { gameState as gs } from '../gameState.js'

const hpPct = computed(() => Math.max(0, (gs.hp / gs.maxHp) * 100))
const xpPct = computed(() => Math.min(100, (gs.xp / gs.xpNeeded) * 100))
const fmtTime = computed(() => {
  const t = Math.floor(gs.time)
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
})
</script>

<style scoped>
.hud { position: absolute; inset: 0; pointer-events: none; }

.hud-hp {
  position: absolute; top: 14px; left: 14px;
  display: flex; align-items: center; gap: 8px;
}
.icon { font-size: 20px; }
.bar-wrap {
  position: relative; width: 200px; height: 22px;
  background: rgba(0,0,0,.65); border-radius: 11px;
  border: 1px solid rgba(255,255,255,.15); overflow: hidden;
}
.bar-fill { height: 100%; border-radius: 11px; transition: width .15s ease; }
.hp-fill { background: linear-gradient(90deg, #922b21, #e74c3c); }
.bar-text {
  position: absolute; inset: 0;
  display: flex; align-items: center; justify-content: center;
  font-size: 11px; font-weight: 700; color: #fff;
  text-shadow: 0 1px 3px #000;
}

.hud-timer {
  position: absolute; top: 10px; left: 50%; transform: translateX(-50%);
  font-size: 34px; font-weight: 900; color: #fff;
  text-shadow: 0 2px 10px rgba(0,0,0,.9); letter-spacing: 3px;
}

.hud-kills {
  position: absolute; top: 14px; right: 14px;
  display: flex; align-items: center; gap: 6px;
  font-size: 18px; font-weight: 700; color: #fff;
  text-shadow: 0 1px 5px #000;
}

.hud-level {
  position: absolute; bottom: 34px; left: 14px;
  background: linear-gradient(135deg, #6c3483, #9b59b6);
  border-radius: 8px; padding: 4px 14px;
  font-size: 14px; font-weight: 700; color: #fff;
  border: 1px solid rgba(255,255,255,.2);
}

.hud-xp {
  position: absolute; bottom: 0; left: 0; right: 0; height: 26px;
  background: rgba(0,0,0,.7); border-top: 1px solid rgba(255,255,255,.08);
  overflow: hidden;
}
.xp-fill {
  height: 100%;
  background: linear-gradient(90deg, #1a5276, #2980b9, #5dade2);
  transition: width .25s ease;
}
.xp-text {
  position: absolute; inset: 0;
  display: flex; align-items: center; justify-content: center;
  font-size: 11px; font-weight: 700; color: #fff;
  text-shadow: 0 1px 4px #000;
}
</style>
