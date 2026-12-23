/*
 * @Author: czy0729
 * @Date: 2026-12-23 23:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:40:00
 *
 * 已注资身份微光底层: 列表行与卡片共用
 */
import { observer } from 'mobx-react'
import { LinearGradient } from '@components'
import { _ } from '@stores'
import { COLOR_FUND_GLOW, HERO_GRADIENT } from '../theme'
import { styles } from './styles'

function FundGlow() {
  return (
    <LinearGradient
      style={styles.bg}
      colors={_.isDark ? COLOR_FUND_GLOW.dark : COLOR_FUND_GLOW.light}
      start={HERO_GRADIENT.start}
      end={HERO_GRADIENT.end}
      hue={false}
      pointerEvents='none'
    />
  )
}

export default observer(FundGlow)
