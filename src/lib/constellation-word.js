const CYCLE = 16
const STARS_IN = 1.2
const DRAW = 4.5
const FADE = 1.4
const DRIFT = 0.8
const HEIGHT = 8.5
const FINISHED = CYCLE - FADE

const arc = (cx, cy, rx, ry, from, to, steps) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const angle = ((from + ((to - from) * i) / steps) * Math.PI) / 180
    return [cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry]
  })

const BOWL = arc(2, 4, 2, 2, 0, -360, 8)

const LETTERS = {
  a: { width: 4, strokes: [BOWL, [[4, 2], [4, 6]]] },
  d: { width: 4, strokes: [BOWL, [[4, 0], [4, 6]]] },
  h: { width: 4, strokes: [[[0, 0], [0, 6]], [...arc(2, 4, 2, 2, 180, 360, 4), [4, 6]]] },
  i: { width: 0, strokes: [[[0, 2], [0, 6]], [[0, 0.4]]] },
  q: { width: 4, strokes: [BOWL, [[4, 2], [4, 8.5]]] },
  s: { width: 3.6, strokes: [[...arc(1.8, 3, 1.8, 1, -20, -270, 5), ...arc(1.8, 5, 1.8, 1, -45, 160, 4)]] },
}

const layOut = (word) => {
  const strokes = []
  let x = 0
  for (const letter of word) {
    const { width, strokes: shape } = LETTERS[letter]
    for (const stroke of shape) strokes.push(stroke.map(([px, py]) => [x + px, py]))
    x += width + 2
  }
  return { strokes, width: x - 2 }
}

const createRandom = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const SKY_DOTS = { ".": 0.1, "·": 0.14, "•": 0.36 }

export const createConstellationWord = (canvas, word) => {
  const ctx = canvas.getContext("2d")
  const { strokes, width: units } = layOut(word)
  let chart = null

  const resize = () => {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    const dpr = Math.min(window.devicePixelRatio, 2)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const unit = Math.min(width * 0.88, 1180) / units
    const left = (width - unit * units) / 2
    const top = (height - unit * HEIGHT) / 2
    const segments = []
    const stars = new Map()
    for (const stroke of strokes) {
      const points = stroke.map(([x, y]) => [left + x * unit, top + y * unit])
      points.forEach((point, i) => {
        stars.set(point.map(Math.round).join(), point)
        if (i) segments.push([points[i - 1], point])
      })
    }

    const cell = unit / (unit < 13 ? 3 : 4)
    const cols = Math.ceil(width / cell)
    const rows = Math.ceil(height / (cell * 2))
    const random = createRandom(17)
    const sky = Array.from({ length: Math.round((cols * rows) / 11) }, () => [random() * cols * 2, Math.floor(random() * rows), random()])
    const starSize = Math.max(1.5, unit * 0.1)
    chart = { cell, cols, rows, width, height, segments, sky, starSize, stars: [...stars.values()].sort((a, b) => a[0] - b[0]) }
  }

  const drawSky = (time, colors) => {
    const { cell, cols, rows, sky } = chart
    const dots = { grid: [], sky: [], star: [] }
    const crosses = []
    const place = (col, row) => [(Math.round(col) + 0.5) * cell, (Math.round(row) * 2 + 1) * cell]

    const drift = time * DRIFT
    for (let y = 0; y < rows; y += 3) for (let x = 19 - Math.floor(drift % 20); x < cols; x += 20) dots.grid.push(["·", x, y])
    for (let y = 6; y < rows; y += 8) for (let x = 4 - (Math.floor(drift) % 5); x < cols; x += 5) dots.grid.push(["·", x, y])
    for (const [start, y, bright] of sky) {
      const span = cols * 2
      const x = Math.floor((((start - drift * (0.6 + bright * 0.4)) % span) + span) % span)
      if (x >= cols) continue
      if (bright > 0.92) crosses.push([x, y])
      else dots.sky.push([bright > 0.6 ? "·" : ".", x, y])
    }

    const flight = (time % 6) / 0.9
    if (flight < 1) {
      const from = cols * (0.1 + ((Math.floor(time / 6) * 37) % 60) / 100)
      for (let k = 0; k < 6; k++) dots.star.push([k ? "·" : "•", from + flight * 30 - k * 2, 2 + flight * 8 - k * 0.5])
    }

    for (const color in dots) {
      ctx.fillStyle = colors[color]
      ctx.beginPath()
      for (const [size, col, row] of dots[color]) {
        const [x, y] = place(col, row)
        const radius = Math.max(0.5, SKY_DOTS[size] * cell)
        ctx.moveTo(x + radius, y)
        ctx.arc(x, y, radius, 0, Math.PI * 2)
      }
      ctx.fill()
    }

    ctx.strokeStyle = colors.sky
    ctx.lineWidth = 1
    ctx.beginPath()
    for (const cross of crosses) {
      const [x, y] = place(...cross)
      const arm = cell * 0.4
      ctx.moveTo(x - arm, y)
      ctx.lineTo(x + arm, y)
      ctx.moveTo(x, y - arm)
      ctx.lineTo(x, y + arm)
    }
    ctx.stroke()
  }

  const draw = (time, colors) => {
    const { width, height, segments, stars, starSize } = chart
    const local = time % CYCLE
    const drawn = Math.min(Math.max((local - STARS_IN) / DRAW, 0), 1) * segments.length

    ctx.clearRect(0, 0, width, height)
    drawSky(time, colors)

    ctx.globalAlpha = Math.min(1, (CYCLE - local) / FADE)
    ctx.strokeStyle = colors.line
    ctx.lineWidth = 1.5
    ctx.beginPath()
    segments.slice(0, Math.ceil(drawn)).forEach(([[ax, ay], [bx, by]], i) => {
      const part = Math.min(1, drawn - i)
      ctx.moveTo(ax, ay)
      ctx.lineTo(ax + (bx - ax) * part, ay + (by - ay) * part)
    })
    ctx.stroke()

    ctx.fillStyle = colors.star
    ctx.beginPath()
    stars.forEach(([x, y], i) => {
      if (local <= (i / stars.length) * STARS_IN) return
      const radius = starSize * (i % 4 ? 1 : 1.5)
      ctx.moveTo(x + radius, y)
      ctx.arc(x, y, radius, 0, Math.PI * 2)
    })
    ctx.fill()
    ctx.globalAlpha = 1
  }

  return { resize, draw, finished: FINISHED }
}
