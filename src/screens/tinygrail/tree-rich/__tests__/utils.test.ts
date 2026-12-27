/*
 * @Author: czy0729
 * @Date: 2026-12-27 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 前百首富统计与树图布局
 */
import {
  dragState,
  DRAG_HIDE_DISTANCE,
  DRAG_MIN_SCALE,
  DRAG_START,
  getAvatarSize,
  layoutTiles
} from '@tinygrail/ui/tree-map/utils'
import { summarize } from '../utils'

import type { Member } from '../types'

function member(id: number, share: number): Member {
  return {
    userId: String(id),
    nickname: `用户 #${id}`,
    avatar: '',
    share: String(share),
    assets: '50.25',
    total: '10.50',
    principal: 3
  }
}

describe('dragState', () => {
  it('轻触不缩放，拖动逐渐缩小淡出，超过隐藏距离后不再缩小', () => {
    expect(dragState(0, DRAG_START)).toEqual({ scale: 1, opacity: 1, armed: false })
    const mid = dragState(DRAG_HIDE_DISTANCE / 2, 0)
    const far = dragState(DRAG_HIDE_DISTANCE, 0)
    expect(mid.scale).toBeGreaterThan(DRAG_MIN_SCALE)
    expect(mid.scale).toBeLessThan(1)
    expect(mid.opacity).toBeGreaterThan(far.opacity)
    expect(mid.opacity).toBeLessThan(1)
    expect(far.scale).toBeCloseTo(DRAG_MIN_SCALE)
    expect(far.armed).toBe(true)
    expect(dragState(0, -DRAG_HIDE_DISTANCE * 2)).toEqual(far)
  })

  it('斜向拖动按直线距离判定，拉回阈值内取消隐藏', () => {
    expect(dragState(-40, 40).armed).toBe(true)
    expect(dragState(-39, 39).armed).toBe(false)
    expect(dragState(0, 0)).toEqual({ scale: 1, opacity: 1, armed: false })
  })
})

describe('summarize', () => {
  it('四种指标分别取股息、总资产、总余额和本金', () => {
    const list = [member(1, 20)]
    expect(summarize(list, 'share', []).total).toBe(20)
    expect(summarize(list, 'assets', []).total).toBe(50.25)
    expect(summarize(list, 'balance', []).total).toBe(10.5)
    expect(summarize(list, 'principal', []).total).toBe(3)
  })

  it('隐藏大额用户后重新计算合计、排名和小额归组', () => {
    const list = [member(1, 1), member(2, 997), member(3, 2)]
    expect(summarize(list, 'share', [])).toMatchObject({ others: 3, count: 2 })
    const { total, nodes } = summarize(list, 'share', ['2'])
    expect(total).toBe(3)
    expect(nodes[0]).toMatchObject({ id: '3', rank: 1, ratio: 2 / 3 })
    expect(nodes[1]).toMatchObject({ id: '1', rank: 2, ratio: 1 / 3 })
    expect(summarize(list, 'share', ['1', '2', '3']).nodes).toEqual([])
  })

  it('空榜、非正值和无效金额不产生图块', () => {
    const list = [0, -1, NaN, Infinity].map((amount, i) => member(i, amount))
    expect(summarize(list, 'share', [])).toEqual({ total: 0, nodes: [], others: 0, count: 0 })
    expect(summarize([], 'share', []).nodes).toEqual([])
  })
})

describe('layoutTiles', () => {
  it('百人榜只绘制前十六人，隐藏后递补，汇总仍包含其余用户', () => {
    const list = Array.from({ length: 100 }, (_, i) => member(i + 1, i + 1))
    const { nodes, total, others, count } = summarize(list, 'share', [])
    expect(nodes).toHaveLength(16)
    expect(nodes[0]).toMatchObject({ id: '100', ratio: 100 / 5050 })
    expect(nodes[15].id).toBe('85')
    expect(count).toBe(84)
    expect(others).toBe(3570)
    expect(total).toBe(5050)
    expect(summarize(list, 'share', ['100']).nodes[15].id).toBe('84')
  })

  it('树图仅按独立用户的相对金额铺满画布，旋转后不改写原始数据', () => {
    const list = [
      member(1, 60),
      member(2, 30),
      ...Array.from({ length: 20 }, (_, i) => member(i + 3, 0.5))
    ]
    const { nodes } = summarize(list, 'share', [])
    const before = JSON.stringify(nodes)
    for (const [width, height] of [[288, 510], [568, 192]]) {
      const tiles = layoutTiles(nodes, { width, height })
      expect(tiles).toHaveLength(2)
      const first = tiles.find(tile => tile.rank === 1)
      expect(first.ratio).toBeCloseTo(0.6)
      expect(first.width * first.height).toBeCloseTo((width * height * 2) / 3)
      const area = tiles.reduce((sum, tile) => sum + tile.width * tile.height, 0)
      expect(area).toBeCloseTo(width * height)
    }
    expect(JSON.stringify(nodes)).toBe(before)
  })

  it('头像保留上下各 8 点和图文间距 4 点，空间不足时不显示', () => {
    const list = Array.from({ length: 100 }, (_, i) => member(i + 1, 100 - i))
    const { nodes } = summarize(list, 'share', [])
    for (const [width, height] of [[288, 460], [358, 620], [568, 192]]) {
      const tiles = layoutTiles(nodes, { width, height })
      expect(tiles).toHaveLength(16)
      for (const tile of tiles) {
        const size = getAvatarSize(tile, (_, line) => line)
        const textHeight = tile.nameHeight + tile.shareHeight + (tile.showAmount ? 13 : 0)
        const available = tile.height - 4 - textHeight - 16 - 4
        if (available < 20 || tile.width < 44) {
          expect(size).toBe(0)
        } else {
          expect(size).toBeGreaterThanOrEqual(20)
          expect(size).toBeLessThanOrEqual(available)
          expect(size).toBeLessThanOrEqual((tile.width - 4) / 2)
        }
      }
    }
  })

  it('行高增大时先缩小头像，低于 20 点时隐藏', () => {
    const { nodes } = summarize([member(1, 1)], 'share', [])
    const [tile] = layoutTiles(nodes, { width: 100, height: 98 })
    expect(getAvatarSize(tile, (_, line) => line)).toBe(29)
    expect(getAvatarSize(tile, (_, line) => line + 3)).toBe(20)
    expect(getAvatarSize(tile, (_, line) => line + 4)).toBe(0)
  })

  it('单人独占画布，未测量时不执行布局', () => {
    const { nodes } = summarize([member(1, 10)], 'share', [])
    expect(layoutTiles(nodes, { width: 0, height: 240 })).toEqual([])
    expect(layoutTiles(nodes, { width: 300, height: 240 })).toMatchObject([
      { left: 0, top: 0, width: 300, height: 240, ratio: 1 }
    ])
  })

  it('其他图块按自然占比参与布局，占比不超过画布 25% 时不封顶', () => {
    const list = [member(1, 10), member(2, 2), ...Array.from({ length: 10 }, (_, i) => member(i + 3, 0.1))]
    const { nodes, other } = summarize(list, 'share', [])
    expect(other).toMatchObject({ id: 'others', name: '其他 10 个', others: true })
    const tiles = layoutTiles(nodes, { width: 400, height: 300 }, other)
    const merged = tiles.find(tile => tile.others)
    const ratio = merged.width * merged.height / (400 * 300)
    expect(ratio).toBeCloseTo(1 / 13)
    expect(getAvatarSize(merged, (_, line) => line)).toBe(0)
  })

  it('其他图块自然占比超过 25% 时封顶到画布 25%，其余图块等比例放大', () => {
    const list = [member(1, 40), member(2, 20), ...Array.from({ length: 90 }, (_, i) => member(i + 3, 1))]
    const { nodes, other } = summarize(list, 'share', [])
    const tiles = layoutTiles(nodes, { width: 400, height: 300 }, other)
    const merged = tiles.find(tile => tile.others)
    const first = tiles.find(tile => tile.id === '1')
    expect(merged.width * merged.height / (400 * 300)).toBeCloseTo(0.25)
    expect(first.width * first.height / (400 * 300)).toBeCloseTo(0.75 * (40 / 60))
    expect(tiles.reduce((sum, tile) => sum + tile.width * tile.height, 0)).toBeCloseTo(400 * 300)
  })

  it('可见图块少于两个时不封顶其他图块', () => {
    const list = [member(1, 100), ...Array.from({ length: 99 }, (_, i) => member(i + 2, 0.98))]
    const { nodes, other } = summarize(list, 'share', [])
    expect(nodes).toHaveLength(1)
    const tiles = layoutTiles(nodes, { width: 400, height: 300 }, other)
    const merged = tiles.find(tile => tile.others)
    expect(merged.width * merged.height / (400 * 300)).toBeCloseTo(97.02 / 197.02)
  })
})
