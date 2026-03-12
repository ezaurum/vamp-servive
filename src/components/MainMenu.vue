<template>
  <div class="menu">
    <div class="menu-inner">
      <div class="logo">🧛</div>
      <h1 class="title">VAMP SURVIVE</h1>
      <p class="sub">Survive the endless horde</p>

      <div class="controls">
        <div class="ctrl-row"><span class="key">WASD</span><span>/ Arrow Keys — Move</span></div>
        <div class="ctrl-row"><span class="key">AUTO</span><span>Weapons attack automatically</span></div>
        <div class="ctrl-row"><span class="key">💎</span><span>Collect XP gems to level up</span></div>
      </div>

      <button class="start-btn" @click="start">▶ START GAME</button>
    </div>
  </div>
</template>

<script setup>
import { gameState } from '../gameState.js'

function start() {
  gameState.screen = 'playing'
  gameState.paused = false
  gameState.time = 0
  gameState.kills = 0
  gameState.hp = 100
  gameState.maxHp = 100
  gameState.xp = 0
  gameState.xpNeeded = 100
  gameState.level = 1
}
</script>

<style scoped>
.menu {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(ellipse at 50% 40%, #1a0030 0%, #0d0d1a 70%);
  z-index: 20;
}
.menu-inner { text-align: center; }
.logo { font-size: 72px; line-height: 1; margin-bottom: 8px; filter: drop-shadow(0 0 20px #a00); }
.title {
  font-size: 52px;
  font-weight: 900;
  letter-spacing: 6px;
  color: #e74c3c;
  text-shadow: 0 0 30px rgba(231,76,60,.7);
  margin-bottom: 8px;
}
.sub { color: rgba(255,255,255,.5); font-size: 16px; margin-bottom: 40px; }
.controls {
  background: rgba(255,255,255,.04);
  border: 1px solid rgba(255,255,255,.1);
  border-radius: 14px;
  padding: 22px 36px;
  margin-bottom: 40px;
  display: inline-block;
  text-align: left;
}
.ctrl-row { display: flex; align-items: center; gap: 12px; margin: 8px 0; color: rgba(255,255,255,.75); font-size: 15px; }
.key {
  background: rgba(255,255,255,.12);
  border: 1px solid rgba(255,255,255,.2);
  border-radius: 6px;
  padding: 2px 10px;
  font-size: 13px;
  font-weight: bold;
  color: #f1c40f;
  min-width: 48px;
  text-align: center;
}
.start-btn {
  background: linear-gradient(135deg, #c0392b, #e74c3c);
  border: none;
  border-radius: 14px;
  padding: 18px 64px;
  font-size: 22px;
  font-weight: 800;
  color: white;
  letter-spacing: 2px;
  cursor: pointer;
  box-shadow: 0 4px 24px rgba(231,76,60,.5);
  transition: transform .15s, box-shadow .15s;
}
.start-btn:hover { transform: translateY(-3px); box-shadow: 0 8px 32px rgba(231,76,60,.7); }
.start-btn:active { transform: translateY(0); }
</style>
