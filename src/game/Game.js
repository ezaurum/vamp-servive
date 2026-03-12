import * as THREE from 'three'
import { Player } from './Player.js'
import { EnemyManager } from './EnemyManager.js'
import { GemManager } from './GemManager.js'
import { getUpgradePool } from './upgrades.js'
import { VIEW_HALF_H } from './constants.js'
import { sfxLevelUp, sfxGameOver } from './audio.js'

export class Game {
  constructor(canvas, state) {
    this.canvas = canvas
    this.state = state
    this.running = false
    this.lastTime = 0
    this.spawnTimer = 0
    this.keys = {}

    const MOVE_KEYS = new Set([
      'ArrowUp','ArrowDown','ArrowLeft','ArrowRight',
      'KeyH','KeyJ','KeyK','KeyL',
      'Space',
    ])
    this._onKeyDown = (e) => {
      this.keys[e.code] = true
      if (MOVE_KEYS.has(e.code)) e.preventDefault()
    }
    this._onKeyUp = (e) => { this.keys[e.code] = false }
    window.addEventListener('keydown', this._onKeyDown)
    window.addEventListener('keyup', this._onKeyUp)

    // Scene & Camera first
    this.scene = new THREE.Scene()
    const w = canvas.clientWidth || window.innerWidth
    const h = canvas.clientHeight || window.innerHeight
    const halfH = VIEW_HALF_H
    const halfW = halfH * (w / h)
    this.camera = new THREE.OrthographicCamera(-halfW, halfW, halfH, -halfH, -1000, 1000)
    this.camera.position.z = 10

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.setClearColor(0x0d0d1a)
    this.renderer.setSize(w, h, false)

    this._createGround()

    this.player = new Player(this.scene)
    this.enemyManager = new EnemyManager(this.scene)
    this.gemManager = new GemManager(this.scene)

    state.onUpgradeSelected = (upgrade) => this.applyUpgrade(upgrade)
    this._syncState()
  }

  _createGround() {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#0d0d1a'
    ctx.fillRect(0, 0, 128, 128)
    ctx.strokeStyle = '#1a1a3a'
    ctx.lineWidth = 1
    ctx.strokeRect(0.5, 0.5, 127, 127)
    const tex = new THREE.CanvasTexture(c)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    const size = 12000
    tex.repeat.set(size / 128, size / 128)
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(size, size),
      new THREE.MeshBasicMaterial({ map: tex })
    )
    mesh.position.z = -2
    this.scene.add(mesh)

    const border = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(5600, 5600, 1)),
      new THREE.LineBasicMaterial({ color: 0x334466 })
    )
    border.position.z = -1
    this.scene.add(border)
  }

  resize() {
    const w = this.canvas.clientWidth
    const h = this.canvas.clientHeight
    if (w <= 0 || h <= 0) return
    this.renderer.setSize(w, h, false)
    const halfH = VIEW_HALF_H
    const halfW = halfH * (w / h)
    this.camera.left = -halfW
    this.camera.right = halfW
    this.camera.top = halfH
    this.camera.bottom = -halfH
    this.camera.updateProjectionMatrix()
  }

  start() {
    this.running = true
    this.lastTime = performance.now()
    this._loop()
  }

  _loop() {
    if (!this.running) return
    this._raf = requestAnimationFrame(() => this._loop())
    const now = performance.now()
    let dt = (now - this.lastTime) / 1000
    this.lastTime = now
    dt = Math.min(dt, 0.05)
    if (this.state.screen === 'playing' && !this.state.paused) {
      this._update(dt)
    }
    this.renderer.render(this.scene, this.camera)
  }

  _update(dt) {
    this.state.time += dt
    this.player.update(dt, this.keys, this.state)

    this.spawnTimer += dt
    const interval = Math.max(0.8, 2.5 - this.state.time * 0.012)
    if (this.spawnTimer >= interval) {
      this.spawnTimer = 0
      this._spawnEnemies()
    }

    this.enemyManager.update(dt, this.player)
    this.player.updateWeapons(dt, this.enemyManager.enemies)
    this.gemManager.update(dt, this.player)
    this._checkPlayerDamage(dt)
    this._processDead()

    this.camera.position.x += (this.player.position.x - this.camera.position.x) * 0.08
    this.camera.position.y += (this.player.position.y - this.camera.position.y) * 0.08

    this._syncState()

    if (this.player.xp >= this.player.xpNeeded) {
      this.player.xp -= this.player.xpNeeded
      this.player.level++
      this.player.xpNeeded = Math.floor(this.player.xpNeeded * 1.3)
      this._triggerLevelUp()
    }
  }

  _spawnEnemies() {
    const t = this.state.time
    const count = Math.floor(1 + t / 25)
    const px = this.player.position.x
    const py = this.player.position.y
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2
      const d = 680 + Math.random() * 150
      const x = px + Math.cos(angle) * d
      const y = py + Math.sin(angle) * d
      let type = 'basic'
      const r = Math.random()
      if (t > 30 && r < 0.2) type = 'fast'
      else if (t > 60 && r >= 0.2 && r < 0.3) type = 'tank'
      else if (t > 120 && r >= 0.3 && r < 0.38) type = 'elite'
      this.enemyManager.spawn(x, y, type)
    }
  }

  _checkPlayerDamage(dt) {
    const px = this.player.position.x
    const py = this.player.position.y
    const pr = this.player.radius
    let totalDmg = 0
    let wasAlive = this.player.hp > 0
    for (const e of this.enemyManager.enemies) {
      if (e.dead) continue
      const dx = e.position.x - px
      const dy = e.position.y - py
      if (dx * dx + dy * dy < (pr + e.radius) * (pr + e.radius)) {
        totalDmg += e.damage
      }
    }
    if (totalDmg > 0) {
      this.player.takeDamage(totalDmg * dt, this.state)
      if (wasAlive && this.player.hp <= 0) sfxGameOver()
    }
  }

  _processDead() {
    for (const e of this.enemyManager.enemies) {
      if (e.dead) {
        this.state.kills++
        this.gemManager.spawn(e.position.x, e.position.y, e.xpValue)
      }
    }
    this.enemyManager.removeDead()
  }

  _triggerLevelUp() {
    this.state.upgrades = getUpgradePool(this)
    this.state.paused = true
    this.state.screen = 'levelup'
    sfxLevelUp()
  }

  applyUpgrade(upgrade) {
    upgrade.apply(this)
    this.state.paused = false
    this.state.screen = 'playing'
  }

  _syncState() {
    this.state.hp = this.player.hp
    this.state.maxHp = this.player.maxHp
    this.state.xp = this.player.xp
    this.state.xpNeeded = this.player.xpNeeded
    this.state.level = this.player.level
  }

  destroy() {
    this.running = false
    if (this._raf) cancelAnimationFrame(this._raf)
    window.removeEventListener('keydown', this._onKeyDown)
    window.removeEventListener('keyup', this._onKeyUp)
    this.enemyManager.clear()
    this.gemManager.clear()
    this.renderer.dispose()
  }
}
