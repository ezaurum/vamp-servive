import * as THREE from 'three'
import { dist2, dist } from './utils.js'

export class Weapon {
  constructor(id, scene, player) {
    this.id = id
    this.scene = scene
    this.player = player
    this.level = 1
    this.meshes = []
  }
  update(dt, enemies) {}
  levelUp() { this.level++ }
  destroy() {
    for (const m of this.meshes) this.scene.remove(m)
    this.meshes = []
  }
}

// ===== MAGIC ORB =====
export class OrbWeapon extends Weapon {
  constructor(scene, player) {
    super('orb', scene, player)
    this.angle = 0
    this.orbs = []
    this.hitCooldowns = new Map()
    this._addOrbs(1)
  }

  get cfg() {
    const l = this.level
    return {
      count: l,
      radius: (80 + l * 6) * this.player.area,
      speed: Math.PI * (0.9 + l * 0.08),
      damage: (20 + l * 8) * this.player.might,
      size: (11 + l * 1.5) * this.player.area,
      cooldown: 0.55,
    }
  }

  levelUp() {
    const prev = this.cfg.count
    super.levelUp()
    if (this.cfg.count > prev) this._addOrbs(1)
  }

  _addOrbs(n) {
    for (let i = 0; i < n; i++) {
      const geo = new THREE.CircleGeometry(1, 10)
      const mat = new THREE.MeshBasicMaterial({ color: 0xf1c40f })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.renderOrder = 2
      this.scene.add(mesh)
      this.meshes.push(mesh)
      this.orbs.push(mesh)
    }
  }

  update(dt, enemies) {
    const c = this.cfg
    this.angle += c.speed * dt
    const px = this.player.position.x
    const py = this.player.position.y

    for (const [key, cd] of this.hitCooldowns) {
      const ncd = cd - dt
      if (ncd <= 0) this.hitCooldowns.delete(key)
      else this.hitCooldowns.set(key, ncd)
    }

    for (let i = 0; i < this.orbs.length; i++) {
      const a = this.angle + (i / this.orbs.length) * Math.PI * 2
      const ox = px + Math.cos(a) * c.radius
      const oy = py + Math.sin(a) * c.radius
      this.orbs[i].position.set(ox, oy, 0.1)
      this.orbs[i].scale.setScalar(c.size)

      for (const e of enemies) {
        if (e.dead) continue
        const key = `${i}_${e.id}`
        if (this.hitCooldowns.has(key)) continue
        if (dist2(ox, oy, e.position.x, e.position.y) < (c.size + e.radius) ** 2) {
          e.takeDamage(c.damage)
          this.hitCooldowns.set(key, c.cooldown)
        }
      }
    }
  }
}

// ===== KNIFE =====
export class KnifeWeapon extends Weapon {
  constructor(scene, player) {
    super('knife', scene, player)
    this.cooldownTimer = 0
    this.projectiles = []
  }

  get cfg() {
    const l = this.level
    return {
      cooldown: Math.max(0.35, 1.1 - l * 0.15),
      count: l >= 3 ? 2 : 1,
      damage: (22 + l * 8) * this.player.might,
      speed: 540,
      range: 560,
      w: l * 2 + 10,
      h: l + 3,
      pierce: l >= 4 ? 3 : 1,
    }
  }

  levelUp() { super.levelUp() }

  _fire() {
    const c = this.cfg
    const px = this.player.position.x
    const py = this.player.position.y
    const [lx, ly] = this.player.lastDir

    for (let i = 0; i < c.count; i++) {
      const spread = (i - (c.count - 1) / 2) * 0.18
      const angle = Math.atan2(ly, lx) + spread
      const geo = new THREE.PlaneGeometry(c.w, c.h)
      const mat = new THREE.MeshBasicMaterial({ color: 0xdfe6e9 })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.rotation.z = angle
      mesh.renderOrder = 2
      this.scene.add(mesh)
      this.meshes.push(mesh)
      this.projectiles.push({
        mesh, x: px, y: py,
        vx: Math.cos(angle) * c.speed,
        vy: Math.sin(angle) * c.speed,
        traveled: 0, maxDist: c.range,
        damage: c.damage, pierce: c.pierce,
        halfW: c.w / 2,
        hitSet: new Set(),
      })
    }
  }

  update(dt, enemies) {
    this.cooldownTimer -= dt
    if (this.cooldownTimer <= 0) {
      this.cooldownTimer = this.cfg.cooldown
      this._fire()
    }

    for (const p of this.projectiles) {
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.traveled += Math.hypot(p.vx, p.vy) * dt
      p.mesh.position.set(p.x, p.y, 0.1)

      for (const e of enemies) {
        if (e.dead || p.hitSet.has(e.id)) continue
        if (dist2(p.x, p.y, e.position.x, e.position.y) < (p.halfW + e.radius) ** 2) {
          e.takeDamage(p.damage)
          p.hitSet.add(e.id)
        }
      }
      p.expired = p.traveled > p.maxDist || p.hitSet.size >= p.pierce
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      if (this.projectiles[i].expired) {
        this.scene.remove(this.projectiles[i].mesh)
        this.meshes = this.meshes.filter(m => m !== this.projectiles[i].mesh)
        this.projectiles.splice(i, 1)
      }
    }
  }
}

// ===== GARLIC =====
export class GarlicWeapon extends Weapon {
  constructor(scene, player) {
    super('garlic', scene, player)
    this.hitCooldowns = new Map()
    this.timer = 0

    const geo = new THREE.RingGeometry(0.85, 1, 32)
    const mat = new THREE.MeshBasicMaterial({
      color: 0x27ae60, transparent: true, opacity: 0.3, side: THREE.DoubleSide,
    })
    this.ring = new THREE.Mesh(geo, mat)
    this.ring.renderOrder = 1
    this.scene.add(this.ring)
    this.meshes.push(this.ring)
  }

  get cfg() {
    const l = this.level
    return {
      radius: (75 + l * 22) * this.player.area,
      damage: (5 + l * 4) * this.player.might,
      cooldown: 0.65,
    }
  }

  levelUp() { super.levelUp() }

  update(dt, enemies) {
    const c = this.cfg
    const px = this.player.position.x
    const py = this.player.position.y
    this.timer += dt
    const pulse = 1 + Math.sin(this.timer * 3) * 0.04
    this.ring.scale.setScalar(c.radius * pulse)
    this.ring.position.set(px, py, 0.05)

    for (const [key, cd] of this.hitCooldowns) {
      const ncd = cd - dt
      if (ncd <= 0) this.hitCooldowns.delete(key)
      else this.hitCooldowns.set(key, ncd)
    }

    for (const e of enemies) {
      if (e.dead || this.hitCooldowns.has(e.id)) continue
      if (dist(px, py, e.position.x, e.position.y) < c.radius + e.radius) {
        e.takeDamage(c.damage)
        this.hitCooldowns.set(e.id, c.cooldown)
      }
    }
  }
}

// ===== AXE =====
export class AxeWeapon extends Weapon {
  constructor(scene, player) {
    super('axe', scene, player)
    this.cooldownTimer = 0
    this.projectiles = []
  }

  get cfg() {
    const l = this.level
    return {
      cooldown: Math.max(0.6, 1.8 - l * 0.2),
      count: l >= 2 ? (l >= 4 ? 3 : 2) : 1,
      damage: (40 + l * 18) * this.player.might,
      speed: 300,
      gravity: 460,
      size: (10 + l * 2) * this.player.area,
      life: 1.6,
    }
  }

  levelUp() { super.levelUp() }

  _fire() {
    const c = this.cfg
    const px = this.player.position.x
    const py = this.player.position.y
    const dir = this.player.lastDir[0] >= 0 ? 1 : -1

    for (let i = 0; i < c.count; i++) {
      const spread = (i - (c.count - 1) / 2) * 0.35
      const angle = Math.PI * 0.38 + spread
      const geo = new THREE.PlaneGeometry(c.size * 1.6, c.size * 1.6)
      const mat = new THREE.MeshBasicMaterial({ color: 0xe67e22 })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.renderOrder = 2
      this.scene.add(mesh)
      this.meshes.push(mesh)
      this.projectiles.push({
        mesh, x: px, y: py,
        vx: Math.cos(angle) * c.speed * dir,
        vy: Math.sin(angle) * c.speed,
        gravity: c.gravity, damage: c.damage, size: c.size,
        life: c.life, rot: 0,
        hitSet: new Set(),
      })
    }
  }

  update(dt, enemies) {
    this.cooldownTimer -= dt
    if (this.cooldownTimer <= 0) {
      this.cooldownTimer = this.cfg.cooldown
      this._fire()
    }

    for (const p of this.projectiles) {
      p.vy -= p.gravity * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.rot += 9 * dt
      p.life -= dt
      p.mesh.position.set(p.x, p.y, 0.1)
      p.mesh.rotation.z = p.rot

      for (const e of enemies) {
        if (e.dead || p.hitSet.has(e.id)) continue
        if (dist2(p.x, p.y, e.position.x, e.position.y) < (p.size + e.radius) ** 2) {
          e.takeDamage(p.damage)
          p.hitSet.add(e.id)
        }
      }
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      if (this.projectiles[i].life <= 0) {
        this.scene.remove(this.projectiles[i].mesh)
        this.meshes = this.meshes.filter(m => m !== this.projectiles[i].mesh)
        this.projectiles.splice(i, 1)
      }
    }
  }
}
