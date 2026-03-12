<template>
  <canvas ref="canvasRef" class="game-canvas" />
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { Game } from '../game/Game.js'
import { gameState } from '../gameState.js'

const canvasRef = ref(null)
let game = null
let ro = null

onMounted(() => {
  // Use rAF to ensure layout is complete before reading clientWidth/Height
  requestAnimationFrame(() => {
    game = new Game(canvasRef.value, gameState)
    game.start()

    ro = new ResizeObserver(() => { if (game) game.resize() })
    ro.observe(canvasRef.value)
  })
})

onUnmounted(() => {
  if (game) game.destroy()
  if (ro) ro.disconnect()
})
</script>

<style scoped>
.game-canvas {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
