import * as THREE from 'three'
import { ENEMY_TYPES } from './constants.js'
import { normalize } from './utils.js'
import { sfxEnemyHit } from './audio.js'

let _id = 0

export class Enemy {
  constructor(scene, x, y, type = 'basic') {
    this.id = _id++
    this.scene = scene
    this.type = type
    const d = ENEMY_TYPES[type]
    this.speed = d.speed
    this.hp = d.hp
    this.maxHp = d.hp
    this.damage = d.damage
    this.xpValue = d.xp
    this.radius = d.radius
    this.dead = false
    this.flashTimer = 0
    this.position = { x, y }

    const geo = new THREE.PlaneGeometry(this.radius * 2, this.radius * 2)
    this.mat = new THREE.MeshBasicMaterial({ color: d.color })
    this.mesh = new THREE.Mesh(geo, this.mat)
    this.mesh.renderOrder = 1
    scene.add(this.mesh)

    if (type !== 'basic') {
      this.hpBg = new THREE.Mesh(
        new THREE.PlaneGeometry(this.radius * 2, 3),
        new THREE.MeshBasicMaterial({ color: 0x222222 })
      )
      this.hpFg = new THREE.Mesh(
        new THREE.PlaneGeometry(this.radius * 2, 3),
        new THREE.MeshBasicMaterial({ color: 0x2ecc71 })
      )
      scene.add(this.hpBg)
      scene.add(this.hpFg)
    }
  }

  takeDamage(amount) {
    if (this.dead) return
    this.hp -= amount
    this.flashTimer = 0.1
    sfxEnemyHit()
    if (this.hp <= 0) { this.hp = 0; this.dead = true }
  }

  update(dt, px, py) {
    if (this.dead) return
    const [nx, ny] = normalize(px - this.position.x, py - this.position.y)
    this.position.x += nx * this.speed * dt
    this.position.y += ny * this.speed * dt
    this.mesh.position.set(this.position.x, this.position.y, 0)

    if (this.flashTimer > 0) {
      this.flashTimer -= dt
      const t = Math.max(0, this.flashTimer / 0.1)
      const col = ENEMY_TYPES[this.type].color
      const r = ((col >> 16) & 0xff) / 255
      const g = ((col >> 8) & 0xff) / 255
      const b = (col & 0xff) / 255
      this.mat.color.setRGB(r + (1 - r) * t, g + (1 - g) * t, b + (1 - b) * t)
    } else {
      this.mat.color.setHex(ENEMY_TYPES[this.type].color)
    }

    if (this.hpBg) {
      const ratio = this.hp / this.maxHp
      const by = this.position.y + this.radius + 5
      this.hpBg.position.set(this.position.x, by, 0.2)
      this.hpFg.position.set(this.position.x - this.radius * (1 - ratio), by, 0.21)
      this.hpFg.scale.x = ratio
    }
  }

  destroy() {
    this.scene.remove(this.mesh)
    if (this.hpBg) { this.scene.remove(this.hpBg); this.scene.remove(this.hpFg) }
  }
}
