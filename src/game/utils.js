export function dist2(ax, ay, bx, by) {
  const dx = ax - bx, dy = ay - by
  return dx * dx + dy * dy
}

export function dist(ax, ay, bx, by) {
  return Math.sqrt(dist2(ax, ay, bx, by))
}

export function normalize(x, y) {
  const d = Math.sqrt(x * x + y * y) || 1
  return [x / d, y / d]
}

export function randRange(a, b) {
  return a + Math.random() * (b - a)
}
