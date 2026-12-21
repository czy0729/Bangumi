/*
 * @Author: czy0729
 * @Date: 2019-11-17 12:10:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:30:00
 *
 * 角色主体信息与持仓概览
 */
import { View } from 'react-native'
import Svg, { Circle, G, Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { LinearGradient } from '@components'
import { tinygrailStore, useStore } from '@stores'
import { useMount } from '@utils/hooks'
import Cover from './cover'
import Detail, { Holdings, Price, Temple } from './detail'
import Progress from './progress'
import Starforce from './starforce'
import Title from './title'
import { heroGradient, memoStyles } from './styles'

import type { Ctx } from '../../types'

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
      <LinearGradient style={styles.hero} {...heroGradient()}>
        <View style={styles.seal} pointerEvents='none'>
          <Svg width={212} height={212} viewBox='0 0 212 212'>
            <G fill='none' stroke={styles.gold.color} strokeWidth={0.8}>
              <Circle cx={106} cy={106} r={94} />
              <Circle cx={106} cy={106} r={87} strokeDasharray='2 6' />
              <Circle cx={106} cy={106} r={63} />
              <Path d='M106 5 207 106 106 207 5 106Z M40 40H172V172H40Z' />
              <Path d='M106 18 122 90 194 106 122 122 106 194 90 122 18 106 90 90Z' />
              <Path d='M106 70 121 106 106 142 91 106Z' />
            </G>
          </Svg>
        </View>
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