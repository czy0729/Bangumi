/*
 * @Author: czy0729
 * @Date: 2019-08-13 19:46:35
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 04:42:00
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Text } from 'react-native'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import { getClockTick, subscribeClock } from './clock'
import { getBgmFrames, getBgmMiddleFrame } from './utils'
import { BGM_MAP } from './ds'
import { styles } from './styles'

export { BGM_MAP }
export {
  BGM_MAP_CATFISH_BLAKE,
  BGM_MAP_CATFISH_DESC,
  BGM_MAP_CATFISH_MUSUME,
  BGM_MAP_CINNAMOR,
  BGM_MAP_DSM,
  BGM_MAP_VICKSCARLET,
  BGM_MAP_WUHANG
} from './ds'
export { getBgmCatfishSerial, getBgmIndex, getBgmMiddleFrame, getBgmFontFamily } from './utils'

import type { TextStyle } from '@types'
import type { Props as BgmTextProps } from './types'
export type { BgmTextProps }

/** BGM 表情已通过本地工具转换成一种字体，此组件为封装调用字体 */
export const BgmText = observer(
  ({
    style,
    index = 0,
    size = 14,
    selectable = false,
    lineHeight,
    animated = false,
    children,
    ...other
  }: BgmTextProps) => {
    // 获取基础字符串 (raw)
    const raw = useMemo(() => {
      if (typeof children === 'string') return children
      const fallback = (BGM_MAP as Record<number, string | undefined>)[Number(index)] ?? ''
      return typeof fallback === 'string' ? fallback : ''
    }, [children, index])

    // 动画帧数组 (仅在需要动画时生成，节省内存)
    const frames = useMemo(() => {
      if (!animated || !raw) return []
      return getBgmFrames(raw)
    }, [raw, animated])

    const [frame, setFrame] = useState(() => {
      if (!animated || frames.length <= 1) return ''
      return frames[getClockTick() % frames.length] || ''
    })
    const frameRef = useRef(frame)

    useEffect(() => {
      if (!animated || frames.length <= 1) {
        frameRef.current = ''
        return
      }

      const update = (tick: number) => {
        const next = frames[tick % frames.length] || ''
        if (next !== frameRef.current) {
          frameRef.current = next
          setFrame(next)
        }
      }

      update(getClockTick())
      return subscribeClock(update)
    }, [animated, frames])

    // 内容计算
    const content = useMemo(() => {
      // 修正判断：只有当 children 确实是 React 元素(非空且非字符串)时才返回它
      if (children != null && typeof children !== 'string') return children

      // 静态模式：取中间帧，没有则兜底 raw
      if (!animated) return getBgmMiddleFrame(raw) || raw

      // 动画模式：
      if (frames.length <= 1) return raw

      if (frame && frames.indexOf(frame) !== -1) return frame
      return frames[0] || raw
    }, [children, animated, raw, frames, frame])

    return (
      <Text
        style={stl(
          styles.text,
          size && (_[`fontSize${Math.floor(size)}`] as TextStyle),
          lineHeight !== undefined && {
            lineHeight: Math.floor(
              lineHeight <= 2 ? lineHeight * size : lineHeight * _.lineHeightRatio
            )
          },
          style
        )}
        allowFontScaling={false}
        selectable={selectable}
        {...other}
      >
        {content}
      </Text>
    )
  }
)

export default BgmText
