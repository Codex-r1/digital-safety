import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

// Lucide "shield" and check paths on a 24×24 grid.
const SHIELD = 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z'
const CHECK = 'M9 12l2 2 4-4'

const hash = (n) => {
  const x = Math.sin(n * 127.1) * 43758.5453
  return x - Math.floor(x)
}

function maskFor(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  draw(ctx)
  const data = ctx.getImageData(0, 0, width, height).data
  return (x, y) => data[(Math.round(y) * width + Math.round(x)) * 4 + 3] > 40
}

/**
 * The app's signature visual: a dot-matrix shield over a drifting particle wave.
 * Drawn on canvas (no image downloads), paused off-screen, and static when reduced motion is on.
 */
export function DotField({ className, shield = true, shieldX = 0.5, shieldY = 0.44, shieldScale = 0.62, wave = 0.74, gap = 6, theme }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const css = getComputedStyle(document.documentElement)
    const violet = css.getPropertyValue('--violet').trim()
    const spark = css.getPropertyValue('--spark').trim()
    const light = document.documentElement.classList.contains('light')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let points = []
    let width = 0
    let height = 0
    let frame = 0
    let visible = true

    function build() {
      const rect = canvas.getBoundingClientRect()
      width = Math.max(1, Math.round(rect.width))
      height = Math.max(1, Math.round(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      points = []

      if (shield) {
        const size = Math.min(width, height) * shieldScale
        const ox = width * shieldX - size / 2
        const oy = height * shieldY - size / 2
        const place = (ctx2, path, mode, lineWidth) => {
          ctx2.translate(ox, oy)
          ctx2.scale(size / 24, size / 24)
          const p = new Path2D(path)
          if (mode === 'fill') ctx2.fill(p)
          else { ctx2.lineWidth = lineWidth; ctx2.lineCap = 'round'; ctx2.lineJoin = 'round'; ctx2.stroke(p) }
        }
        const inside = maskFor(width, height, (c) => place(c, SHIELD, 'fill'))
        const edge = maskFor(width, height, (c) => place(c, SHIELD, 'stroke', 1.1))
        const check = maskFor(width, height, (c) => place(c, CHECK, 'stroke', 1.9))
        const step = Math.max(4, gap * 0.85)
        for (let y = oy - step; y < oy + size + step; y += step) {
          for (let x = ox - step; x < ox + size + step; x += step) {
            if (x < 0 || y < 0 || x >= width || y >= height) continue
            const kind = check(x, y) ? 'check' : edge(x, y) ? 'edge' : inside(x, y) ? 'shield' : null
            if (kind) points.push({ x, y, kind, seed: hash(x * 3.1 + y * 7.7) })
          }
        }
      }

      // Particle terrain along the bottom.
      const rows = 9
      for (let x = -gap; x < width + gap; x += gap) {
        const base = height * wave + Math.sin(x * 0.011) * height * 0.06 + Math.sin(x * 0.027 + 1.7) * height * 0.025
        for (let i = 0; i < rows; i++) {
          const seed = hash(x * 1.3 + i * 91.7)
          if (seed < i / rows * 0.55) continue // thin out deeper rows
          points.push({ x: x + (seed - 0.5) * 2, y: base + i * gap * 0.95, kind: 'wave', depth: i / rows, seed })
        }
      }

      // Sparse floating particles.
      const stars = Math.round((width * height) / 5200)
      for (let i = 0; i < stars; i++) {
        points.push({ x: hash(i + 1) * width, y: hash(i + 99) * height * 0.9, kind: 'star', seed: hash(i + 7) })
      }
    }

    function draw(t) {
      ctx.clearRect(0, 0, width, height)
      if (shield) {
        const size = Math.min(width, height) * shieldScale
        const g = ctx.createRadialGradient(width * shieldX, height * shieldY, 0, width * shieldX, height * shieldY, size * 0.85)
        g.addColorStop(0, violet)
        g.addColorStop(1, 'transparent')
        ctx.globalAlpha = light ? 0.12 : 0.2
        ctx.fillStyle = g
        ctx.fillRect(0, 0, width, height)
      }
      for (const p of points) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 0.0016 + p.x * 0.045 + p.y * 0.03)
        let r = 1
        let alpha = 1
        let color = violet
        let y = p.y
        if (p.kind === 'shield') { r = 0.7 + pulse * 0.9; alpha = 0.35 + pulse * 0.5; if (p.seed > 0.93) color = spark }
        else if (p.kind === 'edge') { r = 1.35; alpha = 0.95 }
        else if (p.kind === 'check') { r = 1.7; alpha = 1; color = spark }
        else if (p.kind === 'wave') {
          y += Math.sin(t * 0.0009 + p.x * 0.018) * 4
          r = 0.6 + (1 - p.depth) * 1.1
          alpha = (1 - p.depth) * (0.45 + pulse * 0.45)
          if (p.seed > 0.9) color = spark
        } else { r = 0.5 + p.seed * 0.8; alpha = 0.15 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.002 + p.seed * 40)); if (p.seed > 0.7) color = spark }
        ctx.globalAlpha = light ? Math.min(1, alpha * 1.1) : alpha
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(p.x, y, r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    function loop(t) {
      if (visible) draw(t)
      frame = requestAnimationFrame(loop)
    }

    build()
    if (reduce) draw(2000)
    else frame = requestAnimationFrame(loop)

    const resize = new ResizeObserver(() => { build(); if (reduce) draw(2000) })
    resize.observe(canvas)
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
    seen.observe(canvas)
    return () => { cancelAnimationFrame(frame); resize.disconnect(); seen.disconnect() }
  }, [shield, shieldX, shieldY, shieldScale, wave, gap, theme])

  return <canvas ref={ref} aria-hidden="true" className={cn('block size-full', className)} />
}
