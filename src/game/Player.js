import * as THREE from 'three'
import { PLAYER_SPEED, PLAYER_RADIUS, PLAYER_MAX_HP } from './constants.js'
import { OrbWeapon } from './Weapon.js'
import { sfxPlayerHit } from './audio.js'

export class Player {
  constructor(scene) {
    this.scene = scene
    this.position = { x: 0, y: 0 }
    this.radius = PLAYER_RADIUS
    this.speed = PLAYER_SPEED
    this.hp = PLAYER_MAX_HP
    this.maxHp = PLAYER_MAX_HP
    this.xp = 0
    this.xpNeeded = 100
    this.level = 1
    this.might = 1.0
    this.area = 1.0
    this.recovery = 0
    this.armor = 0
    this.lastDir = [1, 0]
    this.weapons = []
    this.hitFlash = 0
    this.recoveryTimer = 0

    const geo = new THREE.CircleGeometry(PLAYER_RADIUS, 20)
    this.material = new THREE.MeshBasicMaterial({ color: 0x3498db })
    this.mesh = new THREE.Mesh(geo, this.material)
    this.mesh.renderOrder = 3
    scene.add(this.mesh)

    const rGeo = new THREE.RingGeometry(PLAYER_RADIUS + 1, PLAYER_RADIUS + 4, 20)
    const rMat = new THREE.MeshBasicMaterial({ color: 0x5dade2, transparent: true, opacity: 0.6, side: THREE.DoubleSide })
    this.ring = new THREE.Mesh(rGeo, rMat)
    this.ring.renderOrder = 4
    scene.add(this.ring)

    this.addWeapon(new OrbWeapon(scene, this))
  }

  addWeapon(weapon) { this.weapons.push(weapon) }
  getWeapon(id) { return this.weapons.find(w => w.id === id) || null }
  gainXp(amount) { this.xp += amount }

  takeDamage(amount, state) {
    const dmg = Math.max(0.5, amount - this.armor * 0.05)
    this.hp = Math.max(0, this.hp - dmg)
    this.hitFlash = 0.2
    sfxPlayerHit()
    if (this.hp <= 0) state.screen = 'gameover'
  }

  update(dt, keys, state) {
    let vx = 0, vy = 0

    // WASD
    if (keys['KeyW'] || keys['ArrowUp']    || keys['KeyK']) vy += 1
    if (keys['KeyS'] || keys['ArrowDown']  || keys['KeyJ']) vy -= 1
    if (keys['KeyA'] || keys['ArrowLeft']  || keys['KeyH']) vx -= 1
    if (keys['KeyD'] || keys['ArrowRight'] || keys['KeyL']) vx += 1

    if (vx !== 0 || vy !== 0) {
      const len = Math.sqrt(vx * vx + vy * vy)
      vx /= len; vy /= len
      this.lastDir = [vx, vy]
    }

    this.position.x += vx * this.speed * dt
    this.position.y += vy * this.speed * dt
    const bound = 2750
    this.position.x = Math.max(-bound, Math.min(bound, this.position.x))
    this.position.y = Math.max(-bound, Math.min(bound, this.position.y))

    this.mesh.position.set(this.position.x, this.position.y, 0.1)
    this.ring.position.set(this.position.x, this.position.y, 0.12)

    // Hit flash (white)
    if (this.hitFlash > 0) {
      this.hitFlash -= dt
      const t = Math.max(0, this.hitFlash / 0.2)
      this.material.color.setRGB(0.204 + 0.796 * t, 0.596 + 0.404 * t, 0.859 + 0.141 * t)
    } else {
      this.material.color.setHex(0x3498db)
    }

    // HP recovery
    if (this.recovery > 0) {
      this.recoveryTimer += dt
      if (this.recoveryTimer >= 1) {
        this.recoveryTimer = 0
        this.hp = Math.min(this.maxHp, this.hp + this.recovery)
      }
    }
  }

  updateWeapons(dt, enemies) {
    for (const w of this.weapons) w.update(dt, enemies)
  }
}
