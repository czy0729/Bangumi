/*
 * @Author: czy0729
 * @Date: 2024-03-13 05:48:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 圣殿股息预览
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { toFixed } from '@utils'
import { calculateRatio, calculateTempleRate } from '@tinygrail/_/utils'
import { memoStyles } from './styles'

import type { Props } from './types'

function Preview({ hasEstimate, rate, rank, stars, level, refine, onChange }: Props) {
  const styles = memoStyles()
  const ranked = !!rank && rank < 501 && (rate ?? 0) > 0
  return (
    <>
      <View style={styles.fill}>
        <Text style={styles.secondary} size={12}>
          {hasEstimate ? '试算等级' : '每股股息'}
        </Text>
        {!hasEstimate && (
          <Text type='tinygrailPlain' size={15} bold>
            {toFixed(calculateTempleRate(rate, rank, stars, level, refine), 1)}
          </Text>
        )}
        {ranked && (
          <Text style={styles.secondary} size={12}>
            排名倍率 ×{calculateRatio(rank)}
          </Text>
        )}
      </View>
      <View style={styles.row}>
        {refine > 1 && (
          <Touchable
            style={styles.step}
            accessibilityLabel='降低预览等级'
            onPress={() => onChange(refine - 1)}
          >
            <Text type='tinygrailPlain' size={21}>
              −
            </Text>
          </Touchable>
        )}
        <Text style={styles.accent} size={15} bold>
          +{refine}
        </Text>
        <Touchable
          style={styles.step}
          accessibilityLabel='提高预览等级'
          onPress={() => onChange(refine + 1)}
        >
          <Text type='tinygrailPlain' size={21}>
            +
          </Text>
        </Touchable>
      </View>
    </>
  )
}

export default observer(Preview)
