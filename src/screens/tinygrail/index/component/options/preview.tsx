/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:59:00
 *
 * 涨跌色、角色头像与烟花的静态骨架图
 */
import Svg, { Circle, Path, Rect } from 'react-native-svg'
import { observer } from 'mobx-react'
import { _ } from '@stores'

import type { PreviewProps } from './types'

const FRAME = { width: 72, height: 32, viewBox: '0 0 72 32' } as const

function Preview({ kind }: PreviewProps) {
  const muted = _.colorDisabled
  if (kind === 'green' || kind === 'red') {
    const current = (kind === 'green') === _.isGreen
    return (
      <Svg {...FRAME}>
        <Path d='M5 9H29M5 23H23' stroke={muted} strokeWidth={5} strokeLinecap='round' />
        <Path d='M40 12L44 5L48 12Z' fill={current ? _.colorBid : _.colorAsk} />
        <Path d='M40 20L44 27L48 20Z' fill={current ? _.colorAsk : _.colorBid} />
        <Path d='M54 9H67M54 23H67' stroke={_.colorBorder} strokeWidth={5} strokeLinecap='round' />
      </Svg>
    )
  }

  if (kind === 'round' || kind === 'square') {
    return (
      <Svg {...FRAME}>
        <Rect x={2} y={3} width={26} height={26} rx={kind === 'round' ? 13 : 5} fill={muted} />
        <Path d='M38 10H68' stroke={muted} strokeWidth={5} strokeLinecap='round' />
        <Path d='M38 22H56' stroke={_.colorBorder} strokeWidth={5} strokeLinecap='round' />
      </Svg>
    )
  }

  return (
    <Svg {...FRAME}>
      <Circle cx={36} cy={16} r={2} fill={_.colorSub} />
      <Path
        d='M36 3V10M36 22V29M23 16H30M42 16H49M27 7L32 12M40 20L45 25M27 25L32 20M40 12L45 7'
        stroke={muted}
        strokeWidth={3}
        strokeLinecap='round'
        strokeDasharray={kind === 'webview' ? '0.1 6.8' : undefined}
      />
    </Svg>
  )
}

export default observer(Preview)
