/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:45:00
 *
 * 小圣杯页头右上角图标按钮: 统一触控高度、净距与视觉大小补偿
 */
import { observer } from 'mobx-react'
import { Iconfont, Touchable } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import GrailGlyph from '../glyph'
import { HEADER_ICON } from '../theme'
import { styles } from './styles'

import type { Props } from './types'

const LABELS = {
  sacrifice: '资产重组',
  kline: 'K 线图',
  deal: '交易',
  starLogs: '星之力日志'
} as const

function isGlyph(name: Props['name']): name is keyof typeof LABELS {
  return Object.prototype.hasOwnProperty.call(LABELS, name)
}

function HeaderIcon({ name, onPress, size, last, style, accessibilityLabel }: Props) {
  const dimension = size ?? HEADER_ICON.sizes[name] ?? HEADER_ICON.size
  const custom = isGlyph(name)

  return (
    <Touchable
      style={stl(styles.button, last && styles.last, style)}
      accessibilityRole='button'
      accessibilityLabel={accessibilityLabel ?? (custom ? LABELS[name] : undefined)}
      onPress={onPress}
    >
      {custom ? (
        <GrailGlyph name={name} size={dimension} />
      ) : (
        <Iconfont name={name} size={dimension} color={_.colorTinygrailPlain} />
      )}
    </Touchable>
  )
}

export default observer(HeaderIcon)
