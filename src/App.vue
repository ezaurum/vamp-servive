<template>
  <div class="game-wrapper">
    <MainMenu v-if="gameState.screen === 'menu'" />
    <template v-else>
      <GameCanvas />
      <HUD v-if="gameState.screen === 'playing' || gameState.screen === 'levelup'" />
      <LevelUpScreen v-if="gameState.screen === 'levelup'" />
      <GameOver v-if="gameState.screen === 'gameover'" />
    </template>
  </div>
</template>

<script setup>
import { gameState } from './gameState.js'
import MainMenu from './components/MainMenu.vue'
import GameCanvas from './components/GameCanvas.vue'
import HUD from './components/HUD.vue'
import LevelUpScreen from './components/LevelUpScreen.vue'
import GameOver from './components/GameOver.vue'
</script>
