/*
 * @Author: czy0729
 * @Date: 2025-09-05 09:02:45
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-28 21:57:26
 */
const REG = /[\ue000-\uf8ff]/g

/** 获取 BGM 字符串中的中间帧 */
export function getBgmMiddleFrame(raw: string): string {
  if (!raw) return ''
  const frames = raw.match(REG)

  // 如果没有匹配到私有区字符，说明不是动画格式，直接返回原字符串
  if (!frames || frames.length === 0) return raw

  const mid = Math.floor((frames.length - 1) / 2)
  return frames[mid] || raw // 最后的兜底
}

/** 拆分动画帧 */
export function getBgmFrames(raw: string): string[] {
  if (!raw) return []
  const matches = raw.match(REG)
  // 如果匹配到多帧则返回数组，否则将整个 raw 作为单帧返回
  return matches && matches.length > 0 ? matches : [raw]
}

/** 获得客户端实际显示表情的字体名称 */
export function getBgmFontFamily() {
  return 'bgm'
}

/** 取貓魚表情的原始序号 */
export function getBgmCatfishSerial(index: string | number) {
  const value = Number(index)
  if (value >= 6100 && value < 6200) return value - 6000
  if (value >= 7100 && value < 7200) return value - 7000
  if (value >= 600 && value < 700) return value - 600
  if (value >= 700 && value < 800) return value - 700
  return undefined
}

/** 由标签前缀与序号得到表情编号 */
export function getBgmIndex(prefix: string, serial: string | number) {
  const value = String(serial)
  const name = prefix.toLowerCase()
  if (name === 'musume') return Number(`6${value.padStart(2, '0')}`)
  if (name === 'blake') return Number(`7${value.padStart(2, '0')}`)
  return Number(value)
}

/** 由表情编号得到标签 */
export function getBgmLabel(id: number): string {
  if (id >= 6100 && id < 6200) return `(musume_${id - 6000})`
  if (id >= 7100 && id < 7200) return `(blake_${id - 7000})`
  if (id >= 700 && id < 800) return `(blake_${String(id - 700).padStart(2, '0')})`
  if (id >= 600 && id < 700) return `(musume_${String(id - 600).padStart(2, '0')})`
  return `(bgm${id})`
}
