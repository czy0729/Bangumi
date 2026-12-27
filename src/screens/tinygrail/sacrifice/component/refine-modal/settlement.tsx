/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 精炼聚光与结算回执
 */
import { ScrollView, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { LinearGradient, Text, Touchable } from '@components'
import { _, useStore } from '@stores'
import { isAnimationDisabled, stl } from '@utils'
import { GrailOrbitMark, TempleForge, useForge } from '@tinygrail/ui'
import SvgFireworks from '@tinygrail/ui/fireworks/svg'
import { useRefineFireworks } from '@tinygrail/ui/fireworks/svg/hooks'
import { amount, effect, fee, MODES, RESULTS } from '../../refine'
import { COLORS, SKY } from './ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function Settlement() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const { refineAnimated, refinePanel: panel, refineResult } = $.state
  const animated = refineAnimated && !isAnimationDisabled()
  const result = refineResult ? panel.History[0] : undefined
  const { revealed, playing, onReveal, onFinish } = useRefineFireworks(result, animated)
  const phase = !result ? 'charging' : result.Outcome < 2 ? 'lit' : 'dimmed'
  const receipt = revealed ? result : undefined
  const level = receipt?.FinalLevel ?? result?.PreviousLevel ?? panel.Refine

  const { clock, sky } = useForge({ phase, animated, onReveal })
  return (
    <>
      {animated && (
        <Animated.View style={[styles.sky, sky]} pointerEvents='none'>
          <LinearGradient
            style={styles.fill}
            colors={_.isDark ? SKY.dark : SKY.light}
            locations={SKY.locations}
            hue={false}
          />
        </Animated.View>
      )}
      {playing && <SvgFireworks skyOpacity={_.isDark ? 0.45 : 0.16} onFinish={onFinish} />}
      <ScrollView style={styles.body} contentContainerStyle={styles.settlement}>
        <TempleForge level={level} phase={phase} animated={animated} clock={clock} />
        <View style={styles.receipt} accessibilityLiveRegion='polite'>
          {receipt ? (
            <>
              <View style={styles.detail}>
                <GrailOrbitMark size={16} color={COLORS[receipt.Outcome]} />
                <Text type='tinygrailPlain' size={20} bold>
                  {RESULTS[receipt.Outcome]} · +{receipt.PreviousLevel} → +{receipt.FinalLevel}
                </Text>
              </View>
              <Text style={styles.accent} size={15} bold>
                下一次 · {effect(panel.Previous)}
              </Text>
              <Text style={styles.secondary} size={14} align='center'>
                {MODES[receipt.Mode]}精炼 · 消耗 {fee(receipt.Cost)} 和 1 股固定资产
              </Text>
              <Text type='tinygrailPlain' size={14}>
                余额 {amount(panel.Balance)} cc
              </Text>
            </>
          ) : (
            <Text style={styles.secondary} size={15}>
              结算中…
            </Text>
          )}
        </View>
        <View style={styles.returnAction}>
          {!!receipt && (
            <Touchable
              style={stl(styles.primary, styles.returnButton)}
              accessibilityRole='button'
              onPress={$.returnRefine}
            >
              <Text style={styles.secondary} size={14} align='center'>
                返回精炼
              </Text>
            </Touchable>
          )}
        </View>
      </ScrollView>
    </>
  )
}

export default observer(Settlement)
