<template>
  <div class="overlay">
    <div class="container">
      <div class="skull">💀</div>
      <h2 class="title">GAME OVER</h2>
      <div class="stats">
        <div class="stat">
          <div class="stat-val">{{ fmtTime }}</div>
          <div class="stat-lbl">Time Survived</div>
        </div>
        <div class="stat">
          <div class="stat-val">{{ gs.kills.toLocaleString() }}</div>
          <div class="stat-lbl">Enemies Killed</div>
        </div>
        <div class="stat">
          <div class="stat-val">{{ gs.level }}</div>
          <div class="stat-lbl">Level Reached</div>
        </div>
      </div>
      <button class="btn" @click="retry">🔄 TRY AGAIN</button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { gameState as gs } from '../gameState.js'

const fmtTime = computed(() => {
  const t = Math.floor(gs.time)
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
})

function retry() { window.location.reload() }
</script>

<style scoped>
.overlay {
  position: absolute; inset: 0;
  background: rgba(0,0,0,.85);
  display: flex; align-items: center; justify-content: center;
  backdrop-filter: blur(6px); z-index: 15;
}
.container { text-align: center; }
.skull { font-size: 72px; margin-bottom: 12px; filter: drop-shadow(0 0 16px #e74c3c); }
.title {
  font-size: 52px; font-weight: 900; color: #e74c3c;
  text-shadow: 0 0 24px rgba(231,76,60,.7); margin-bottom: 40px;
}
.stats { display: flex; gap: 28px; justify-content: center; margin-bottom: 48px; flex-wrap: wrap; }
.stat {
  background: rgba(255,255,255,.05);
  border: 1px solid rgba(255,255,255,.1);
  border-radius: 14px; padding: 22px 38px;
}
.stat-val { font-size: 38px; font-weight: 900; color: #f1c40f; }
.stat-lbl { font-size: 13px; color: rgba(255,255,255,.55); margin-top: 4px; }
.btn {
  background: linear-gradient(135deg, #1a5276, #2980b9);
  border: none; border-radius: 14px;
  padding: 16px 52px; font-size: 20px; font-weight: 700;
  color: white; cursor: pointer; letter-spacing: 1px;
  box-shadow: 0 4px 20px rgba(41,128,185,.5);
  transition: transform .15s, box-shadow .15s;
}
.btn:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(41,128,185,.7); }
</style>
