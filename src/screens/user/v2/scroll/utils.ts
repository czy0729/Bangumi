/*
 * @Author: czy0729
 * @Date: 2026-12-28 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 10:00:00
 *
 * 头部折叠与分类列表坐标
 */
export function getHeaderLayout(
  imageHeight: number,
  navbarHeight: number,
  radius: number,
  tabHeight: number
) {
  const expanded = Math.max(imageHeight, navbarHeight)
  return {
    expanded,
    range: expanded - navbarHeight,
    spacer: expanded - radius + tabHeight
  }
}

export function resizeHeader(y: number, previousRange: number, range: number) {
  'worklet'
  if (previousRange === range) return y
  if (previousRange <= 0 || y >= previousRange) return range
  return (Math.max(0, y) / previousRange) * range
}

export function getTargetOffset(
  headerY: number,
  range: number,
  savedY: number,
  maxY: number = Infinity
) {
  'worklet'
  const target = headerY < range ? Math.max(0, headerY) : Math.max(range, savedY)
  return Math.min(target, Math.max(0, maxY))
}

export function getHeaderMotion(y: number, range: number, height: number) {
  'worklet'
  const pull = Math.max(0, -y)
  const collapse = Math.min(range, Math.max(0, y))
  return {
    translateY: pull - collapse,
    scale: 1 + pull / height,
    imageY: pull ? -pull / 2 : 0,
    progress: range > 0 ? collapse / range : 1
  }
}
