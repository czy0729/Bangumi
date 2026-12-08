/*
 * @Author: czy0729
 * @Date: 2026-12-09 00:10:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 00:15:00
 *
 * squarify 排布: 回调范围 / 面积守恒 / 不越界
 */
import treemap from '../treemap'

type Frame = {
  x: number
  y: number
  width: number
  height: number
}

type TreeNode = {
  data?: string
  weight?: number
}

type Squarify = (
  root: unknown,
  callback: (x: number, y: number, width: number, height: number, node: TreeNode) => void
) => void

// 源文件为纯 JS 实现且标注了 @ts-nocheck, 默认导出的类型是 {}
const squarify = (treemap as unknown as { squarify: Squarify }).squarify

/** 100 x 100 外框, 权重 4 / 3 / 2 / 1 的四个叶子 */
function makeRoot() {
  return {
    frame: { x: 0, y: 0, width: 100, height: 100 },
    nodes: [
      { data: 'a', weight: 4 },
      { data: 'b', weight: 3 },
      { data: 'c', weight: 2 },
      { data: 'd', weight: 1 }
    ]
  }
}

/** 跑一次排布并收集回调 */
function squarifyRoot(root: ReturnType<typeof makeRoot>) {
  const leaves: { data: string; frame: Frame }[] = []
  let rootFrame: Frame | null = null

  squarify(root, (x, y, width, height, node) => {
    // 回调会先对根节点调用一次, 根节点没有业务数据
    if (!node.data) {
      rootFrame = { x, y, width, height }
      return
    }

    leaves.push({ data: node.data, frame: { x, y, width, height } })
  })

  return { leaves, rootFrame }
}

describe('squarify', () => {
  it('回调次数为叶子数 + 1, 根节点铺满外框', () => {
    const { leaves, rootFrame } = squarifyRoot(makeRoot())

    expect(leaves).toHaveLength(4)
    expect(rootFrame).toEqual({ x: 0, y: 0, width: 100, height: 100 })
  })

  it('叶子面积和等于外框面积', () => {
    const { leaves } = squarifyRoot(makeRoot())
    const total = leaves.reduce((sum, item) => sum + item.frame.width * item.frame.height, 0)

    expect(total).toBeCloseTo(10000, 3)
  })

  it('叶子不越出外框', () => {
    const { leaves } = squarifyRoot(makeRoot())

    leaves.forEach(({ frame }) => {
      expect(frame.x).toBeGreaterThanOrEqual(0)
      expect(frame.y).toBeGreaterThanOrEqual(0)
      expect(frame.x + frame.width).toBeLessThanOrEqual(100.0001)
      expect(frame.y + frame.height).toBeLessThanOrEqual(100.0001)
    })
  })

  it('权重越大格子面积越大', () => {
    const { leaves } = squarifyRoot(makeRoot())
    const area = (data: string) => {
      const find = leaves.find(item => item.data === data)
      return (find?.frame.width || 0) * (find?.frame.height || 0)
    }

    expect(area('a')).toBeGreaterThan(area('b'))
    expect(area('b')).toBeGreaterThan(area('c'))
    expect(area('c')).toBeGreaterThan(area('d'))
  })
})
