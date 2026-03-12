<template>
  <div class="overlay">
    <div class="container">
      <h2 class="title">⬆ LEVEL UP!</h2>
      <p class="sub">Level {{ gs.level }} — Choose an upgrade</p>
      <div class="cards">
        <button
          v-for="u in gs.upgrades"
          :key="u.id"
          class="card"
          @click="pick(u)"
        >
          <div class="card-icon">{{ u.icon }}</div>
          <div class="card-name">{{ u.name }}</div>
          <div v-if="u.type === 'weapon'" class="card-level">Lv.{{ u.level }}</div>
          <div class="card-desc">{{ u.description }}</div>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { gameState as gs } from '../gameState.js'
function pick(u) { if (gs.onUpgradeSelected) gs.onUpgradeSelected(u) }
</script>

<style scoped>
.overlay {
  position: absolute; inset: 0;
  background: rgba(0,0,0,.78);
  display: flex; align-items: center; justify-content: center;
  backdrop-filter: blur(5px); z-index: 10;
}
.container { text-align: center; max-width: 720px; width: 95%; }
.title {
  font-size: 50px; font-weight: 900; color: #f1c40f;
  text-shadow: 0 0 24px rgba(241,196,15,.6); margin-bottom: 8px;
}
.sub { color: rgba(255,255,255,.6); font-size: 16px; margin-bottom: 32px; }
.cards { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; }
.card {
  flex: 1; min-width: 170px; max-width: 210px;
  background: linear-gradient(160deg, rgba(25,25,55,.97), rgba(15,15,40,.97));
  border: 2px solid rgba(255,255,255,.12);
  border-radius: 18px; padding: 26px 18px;
  cursor: pointer; color: white;
  transition: border-color .15s, transform .15s, box-shadow .15s;
}
.card:hover {
  border-color: #f1c40f;
  transform: translateY(-5px);
  box-shadow: 0 10px 36px rgba(241,196,15,.28);
}
.card:active { transform: translateY(-2px); }
.card-icon { font-size: 52px; margin-bottom: 12px; }
.card-name { font-size: 16px; font-weight: 700; color: #f1c40f; margin-bottom: 6px; }
.card-level {
  display: inline-block;
  background: rgba(241,196,15,.18); border: 1px solid rgba(241,196,15,.4);
  border-radius: 20px; padding: 2px 10px;
  font-size: 12px; color: #f1c40f; margin-bottom: 8px;
}
.card-desc { font-size: 13px; color: rgba(255,255,255,.7); line-height: 1.45; }
</style>
