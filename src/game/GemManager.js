import * as THREE from 'three'
import { XP_ATTRACT_RADIUS, XP_ATTRACT_SPEED } from './constants.js'
import { sfxPickup } from './audio.js'

export class GemManager {
  constructor(scene) {
    this.scene = scene
    this.gems = []
  }

  spawn(x, y, value) {
    const size = Math.min(5 + value * 0.15, 11)
    const geo = new THREE.PlaneGeometry(size, size)
    const mat = new THREE.MeshBasicMaterial({ color: 0x2ecc71 })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.rotation.z = Math.PI / 4
    mesh.renderOrder = 1
    this.scene.add(mesh)
    this.gems.push({ mesh, x, y, value, size, picked: false })
  }

  update(dt, player) {
    const px = player.position.x
    const py = player.position.y
    const attractR = XP_ATTRACT_RADIUS * player.area
    const pickupR = 20 + player.area * 6

    for (const gem of this.gems) {
      const dx = px - gem.x
      const dy = py - gem.y
      const d = Math.sqrt(dx * dx + dy * dy) || 1

      if (d < attractR) {
        const spd = XP_ATTRACT_SPEED * (1 + (1 - d / attractR) * 2)
        gem.x += (dx / d) * spd * dt
        gem.y += (dy / d) * spd * dt
      }

      gem.mesh.position.set(gem.x, gem.y, 0.05)
      gem.mesh.rotation.z += dt * 2.5

      if (d < pickupR) {
        gem.picked = true
        player.gainXp(gem.value)
        sfxPickup()
      }
    }

    for (let i = this.gems.length - 1; i >= 0; i--) {
      if (this.gems[i].picked) {
        this.scene.remove(this.gems[i].mesh)
        this.gems.splice(i, 1)
      }
    }
  }

  clear() {
    for (const g of this.gems) this.scene.remove(g.mesh)
    this.gems = []
  }
}
