/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 烟花粒子与透明画布
 */
import { ASCENT, GOLD } from './ds'

import type { Props } from './types'

export function fireworksHTML(show: Props['show']) {
  return `<!doctype html>
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'">
<style>html,body,canvas{margin:0;width:100%;height:100%;display:block;overflow:hidden;background:transparent}</style>
<canvas></canvas>
<script>
'use strict'
const show = ${JSON.stringify(show)}
const ascent = ${ASCENT}
const gold = '${GOLD}'
const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const random = Math.random
const tau = Math.PI * 2
const sprites = new Map()
let width, height, unit, start

function notify(message) {
  if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(message)
}

function resize() {
  width = innerWidth
  height = innerHeight
  unit = Math.min(width, height)
  const ratio = Math.min(devicePixelRatio || 1, 2, 1440 / Math.max(1, width, height))
  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(height * ratio)
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  ctx.globalCompositeOperation = 'lighter'
  ctx.lineCap = 'round'
}

function sprite(color) {
  if (sprites.has(color)) return sprites.get(color)
  const image = document.createElement('canvas')
  image.width = image.height = 96
  const brush = image.getContext('2d')
  const halo = brush.createRadialGradient(48, 48, 0, 48, 48, 48)
  halo.addColorStop(0, '#fffdf1')
  halo.addColorStop(0.085, color)
  halo.addColorStop(0.2, color + '80')
  halo.addColorStop(0.48, color + '22')
  halo.addColorStop(1, color + '00')
  brush.fillStyle = halo
  brush.fillRect(0, 0, 96, 96)
  sprites.set(color, image)
  return image
}

function glow(image, x, y, r, alpha, ry = r) {
  ctx.globalAlpha = alpha
  ctx.drawImage(image, x - r, y - ry, r * 2, ry * 2)
}

const warm = sprite(gold)
const ember = sprite('#ff863b')
for (const shell of show.bursts) {
  shell.glow = sprite(shell.color)
  shell.stars = Array.from({length: shell.density}, () => {
    const theta = random() * tau
    const z = random() * 2 - 1
    const depth = Math.sqrt(1 - z * z)
    const inner = random() < 0.23
    const drag = 1.35 + random() * 0.95
    const speed = drag * shell.size * depth * (inner ? 0.15 + random() * 0.15 : 0.36 + random() * 0.13)
    const mass = 0.65 + random() * 0.7
    const glitter = random() < shell.trail
    const life = shell.bloom * 0.001 * (glitter ? 0.72 + 0.28 * random() : 0.36 + 0.58 * random())
    return {
      vx: Math.cos(theta) * speed,
      vy: Math.sin(theta) * speed - 0.055,
      drag, life, glitter,
      gravity: 0.22 * mass,
      radius: mass * (0.79 + z * 0.19),
      trail: glitter ? 0.54 + 0.48 * random() : shell.trail * (0.48 + random() * 0.95),
      phase: random() * tau,
      pulse: 9 + random() * 20,
      hot: inner ? warm : shell.glow,
      color: inner ? gold : shell.color
    }
  })
}

function launch(shell, x, y, progress) {
  const distance = height - y
  const offset = (0.5 - shell.x + shell.drift) * width * 0.6
  for (let i = 22; i >= 0; i--) {
    const p = 1 - progress + i * 0.006
    const px = x + offset * p + Math.sin(p * 18) * p * 2
    const py = y + distance * p * (0.22 + 0.78 * p)
    const flicker = Math.sin(i * 32 + progress * 27)
    if (i === 0) {
      glow(warm, px, py, 13, 0.9)
      glow(warm, px, py, 5, 1)
    } else {
      glow(warm, px + flicker * i * 0.12, py, 3.6 - i * 0.09, (1 - i / 23) * 0.74, 2 + p * 9)
    }
  }
}

function drawStar(star, x, y, age) {
  if (age >= star.life) return
  const remaining = 1 - age / star.life
  const pulse = 0.5 + 0.5 * Math.sin(star.phase + age * star.pulse)
  const intensity = Math.min(1, remaining * 2.6) * (star.glitter ? 0.3 + 0.7 * pulse : 0.84 + 0.16 * pulse)
  const span = Math.min(age * 0.78, star.trail)
  const radius = star.radius * (0.7 + 0.3 * remaining)
  const cooling = remaining < 0.31
  const hot = cooling ? ember : star.hot
  const steps = star.glitter ? 8 : 4
  ctx.strokeStyle = cooling ? '#ff963e' : star.glitter ? gold : star.color
  let px, py
  // 按同一条含阻力和重力的轨迹回溯尾迹，时间单位为秒。
  for (let i = 0; i <= steps; i++) {
    const t = age - span * i / steps
    const travel = (1 - Math.exp(-star.drag * t)) / star.drag
    const sx = x + unit * (star.vx * travel + show.wind * (t - travel))
    const sy = y + unit * (star.vy * travel + star.gravity * (t - travel) / star.drag)
    if (i === 0) {
      glow(hot, sx, sy, radius * 8.5, intensity * 0.68)
      glow(hot, sx, sy, radius * 3.4, intensity)
      ctx.globalAlpha = intensity
      ctx.fillStyle = cooling ? '#ffb650' : '#fffbe0'
      ctx.fillRect(sx - radius, sy - radius, radius * 2, radius * 2)
    } else {
      const energy = intensity * (1 - i / (steps + 1))
      const flicker = 0.5 + 0.5 * Math.sin(star.phase + t * 36)
      ctx.globalAlpha = energy * (star.glitter ? 0.34 + 0.65 * flicker : 0.82)
      ctx.lineWidth = radius * (1.7 - i / steps)
      ctx.beginPath()
      ctx.moveTo(px, py)
      ctx.lineTo(sx, sy)
      ctx.stroke()
      if (star.glitter) {
        const drift = (flicker - 0.5) * i * 0.84
        glow(warm, sx + drift, sy + i * 0.55, 3.5, energy * flicker)
      }
    }
    px = sx
    py = sy
  }
}

function drawBurst(shell, x, y, age) {
  const r = unit * shell.size
  const flash = Math.exp(-age * 6.5)
  if (age < 1.2) {
    glow(shell.glow, x, y, r * (0.32 + age * 0.4), 0.68 * Math.exp(-age * 3.4))
    glow(warm, x, y, r * 0.17, flash)
    glow(warm, x, y, r * 0.56, flash, 3)
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(-0.22)
    glow(warm, 0, 0, 2, flash, r * 0.27)
    glow(warm, 0, 0, r * 0.25, flash, 2)
    ctx.restore()
  }
  for (const star of shell.stars) drawStar(star, x, y, age)
}

function frame(now) {
  if (start === undefined) start = now
  const elapsed = now - start
  ctx.clearRect(0, 0, width, height)
  if (elapsed >= show.duration) {
    canvas.style.backgroundColor = 'transparent'
    notify('finish')
    return
  }
  const fade = Math.min(1, elapsed / ascent, (show.duration - elapsed) / 1600)
  canvas.style.backgroundColor = 'rgba(6,12,32,' + 0.6 * fade + ')'
  show.bursts.forEach((shell, index) => {
    const time = elapsed - shell.delay
    if (time < 0 || time >= ascent + shell.bloom) return
    const x = shell.x * width
    const y = shell.y * height
    if (time < ascent) {
      launch(shell, x, y, time / ascent)
      return
    }
    const age = (time - ascent) / 1000
    drawBurst(shell, x, y, age)
    if (!shell.fired) {
      shell.fired = true
      if (age < 0.18) notify('burst:' + index)
    }
  })
  requestAnimationFrame(frame)
}

resize()
window.addEventListener('resize', resize)
requestAnimationFrame(frame)
</script>`
}
