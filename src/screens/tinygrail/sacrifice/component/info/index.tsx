/*
 * @Author: czy0729
 * @Date: 2019-11-17 12:10:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 角色主体信息与持仓概览
 */
import { useId } from 'react'
import { View } from 'react-native'
import Svg, { Circle, ClipPath, Defs, G, Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { LinearGradient } from '@components'
import { tinygrailStore, useStore } from '@stores'
import { useMount } from '@utils/hooks'
import { PROGRESS } from '@tinygrail/_/progress/ds'
import Cover from './cover'
import Detail, { Holdings, Price, Temple } from './detail'
import Progress from './progress'
import Starforce from './starforce'
import Title from './title'
import { heroGradient, memoStyles } from './styles'

import type { Ctx } from '../../types'

const SEAL_RADIUS = 94
const SEAL_CLIP =
  'M-40 -40H252V252H150L116 170 120 162 103 125 110 166 105 173 124 252H30L67 162 58 166 93 117 43 176 52 173 1 252H-40V119L47 108 39 101 91 96 30 93 35 99 -40 96Z'

const Seal = observer(function Seal() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const clipId = `seal${useId().replace(/:/g, '')}`
  const { level: current, assets, sacrifices } = $.myTemple
  const broken =
    current != null &&
    Number(current) === 0 &&
    sacrifices >= PROGRESS.inactive &&
    assets != null &&
    assets < PROGRESS.low
  const level = broken
    ? sacrifices >= PROGRESS.sealLevel3
      ? 3
      : sacrifices >= PROGRESS.sealLevel2
      ? 2
      : 1
    : Number(current ?? 0)
  return (
    <View style={styles.seal} pointerEvents='none' accessible={false}>
      <Svg width={292} height={292} viewBox='-40 -40 292 292'>
        {broken && (
          <Defs>
            <ClipPath id={clipId}>
              <Path d={SEAL_CLIP} />
            </ClipPath>
          </Defs>
        )}
        <G
          fill='none'
          stroke={styles.gold.color}
          strokeWidth={0.8}
          clipPath={broken ? `url(#${clipId})` : undefined}
        >
          <Circle cx={106} cy={106} r={SEAL_RADIUS} />
          {level >= 1 && (
            <G>
              <Circle cx={106} cy={106} r={63} />
              <Path d='M106 70 121 106 106 142 91 106Z' />
            </G>
          )}
          {level >= 2 && (
            <G>
              <Circle cx={106} cy={106} r={87} strokeDasharray='2 6' />
              <Path d='M106 18 122 90 194 106 122 122 106 194 90 122 18 106 90 90Z' />
              <Path d='M106 5 207 106 106 207 5 106Z M40 40H172V172H40Z' />
            </G>
          )}
          {level >= 3 && (
            <G transform='translate(106 106)'>
              {[0, 90, 180, 270].map(angle => (
                <G key={angle} transform={`rotate(${angle})`}>
                  <Circle cx={SEAL_RADIUS} cy={0} r={28} />
                  <Circle cx={SEAL_RADIUS} cy={0} r={23} strokeDasharray='1 3' />
                  <Circle cx={SEAL_RADIUS} cy={0} r={16} />
                  <G transform='rotate(45)'>
                    <Circle cx={SEAL_RADIUS} cy={0} r={18} />
                    <Circle cx={SEAL_RADIUS} cy={0} r={12} />
                    <Circle cx={SEAL_RADIUS} cy={0} r={3} fill={styles.gold.color} stroke='none' />
                  </G>
                </G>
              ))}
            </G>
          )}
        </G>
      </Svg>
    </View>
  )
})

function Info() {
  const { $ } = useStore<Ctx>()

  useMount(() => {
    $.fetchQueueUnique([
      $.fetchCharacters,
      $.fetchUserLogs,
      $.fetchMyTemple,
      $.fetchIssuePrice,
      $.fetchValhallChara,
      $.fetchPicTotal,
      $.fetchMono
    ])

    if ($.monoId && $.name) tinygrailStore.setLastPic($.monoId, $.name)
  })

  const styles = memoStyles()

  return (
    <View style={styles.card}>
      <LinearGradient style={styles.hero} {...heroGradient($.myTemple.refine)}>
        <Seal />
        <View style={styles.top}>
          <Cover />
          <View style={styles.identity}>
            <Title />
            <Starforce />
            <Holdings />
          </View>
        </View>
        <Temple />
      </LinearGradient>
      <View style={styles.marketBody}>
        <View style={styles.market}>
          <Price />
          <Detail />
        </View>
        <Progress />
      </View>
    </View>
  )
}

export default observer(Info)