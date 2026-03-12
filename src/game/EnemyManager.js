import { Enemy } from './Enemy.js'

export class EnemyManager {
  constructor(scene) {
    this.scene = scene
    this.enemies = []
  }

  spawn(x, y, type) {
    this.enemies.push(new Enemy(this.scene, x, y, type))
  }

  update(dt, player) {
    for (const e of this.enemies) {
      e.update(dt, player.position.x, player.position.y)
    }
  }

  removeDead() {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      if (this.enemies[i].dead) {
        this.enemies[i].destroy()
        this.enemies.splice(i, 1)
      }
    }
  }

  clear() {
    for (const e of this.enemies) e.destroy()
    this.enemies = []
  }
}
