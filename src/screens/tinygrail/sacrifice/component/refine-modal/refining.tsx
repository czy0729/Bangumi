/*
 * @Author: czy0729
 * @Date: 2026-12-20 18:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 精炼方式、概率与结算确认
 */
import { ScrollView, View } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { Iconfont, Text, Touchable } from '@components'
import { useStore } from '@stores'
import { formatNumber, isAnimationDisabled, stl } from '@utils'
import {
  amount,
  CHANGES,
  COLORS,
  effect,
  fee,
  getRefineAction,
  historyChange,
  MODES,
  RESULTS
} from '../../refine'
import { MODES_ORDER } from './ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

const ENTER = FadeInDown.duration(260)

const Modes = observer(function Modes() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const { refinePanel, refineMode, refineBusy } = $.state
  return (
    <>
      <View style={styles.between}>
        <Text type='tinygrailPlain' size={16} bold>
          精炼方式
        </Text>
        {!$.state.refineConfirming && (
          <Text style={styles.secondary} size={13}>
            每次消耗 1 股固定资产
          </Text>
        )}
      </View>
      <View style={styles.modes}>
        {MODES_ORDER.map(id => {
          const active = refineMode === id
          const choice = refinePanel.Options.find(item => item.Mode === id)
          return (
            <Touchable
              key={id}
              style={stl(styles.mode, active && styles.active)}
              disabled={!!refineBusy}
              accessibilityRole='radio'
              accessibilityState={{ checked: active }}
              onPress={() => $.selectRefineMode(id)}
            >
              {active && (
                <View style={styles.check}>
                  <Iconfont name='md-check' color={styles.ink.color} size={12} />
                </View>
              )}
              <Text type='tinygrailPlain' style={active && styles.accent} size={15} bold>
                {MODES[id]}
              </Text>
              <Text type='tinygrailPlain' size={13} align='center' bold>
                {fee(choice.Cost)}
              </Text>
              <Text style={styles.secondary} size={12}>
                崩坏 {choice.Odds[4]}%
              </Text>
            </Touchable>
          )
        })}
      </View>
    </>
  )
})

const Odds = observer(function Odds() {
  const { $ } = useStore<Ctx>()
  const { refinePanel, refineMode } = $.state
  if (!refinePanel) return null

  const styles = memoStyles()
  const { Refine, Previous, Options } = refinePanel
  const { Odds: odds, BaseOdds } = Options.find(item => item.Mode === refineMode)
  const changed = odds.some((value, i) => value !== BaseOdds[i])
  const levels = [Refine + 2, Refine + 1, Refine, Math.max(0, Refine - 1), 0]
  return (
    <View style={styles.odds}>
      <View style={styles.between}>
        <Text type='tinygrailPlain' size={16} bold>
          本次概率
        </Text>
        <Text style={styles.state} size={13}>
          {effect(Previous)} · {changed ? '较基础概率变化（百分点）' : '基础概率'}
        </Text>
      </View>
      <View style={styles.bar}>
        {odds.map(
          (value, i) =>
            value > 0 && (
              <View key={RESULTS[i]} style={{ flex: value, backgroundColor: COLORS[i] }} />
            )
        )}
      </View>
      {RESULTS.map((title, i) => {
        const delta = odds[i] - BaseOdds[i]
        return (
          <View key={title} style={styles.oddsRow}>
            <View style={stl(styles.dot, { backgroundColor: COLORS[i] })} />
            <Text style={styles.outcome} type='tinygrailPlain' size={15} bold>
              {title}
            </Text>
            <Text style={styles.shift} size={13}>
              {CHANGES[i]}
            </Text>
            <Text style={styles.preview} size={13} align='center'>
              {odds[i] ? `+${Refine} → +${levels[i]}` : '—'}
            </Text>
            {changed && (
              <Text style={styles.delta} size={12} align='right'>
                {delta ? `${delta > 0 ? '↑' : '↓'} ${Math.abs(delta)}` : ''}
              </Text>
            )}
            <Text
              style={stl(styles.percent, i === 4 && odds[i] > 0 && styles.warning)}
              type='tinygrailPlain'
              size={16}
              align='right'
              bold
            >
              {odds[i]}%
            </Text>
          </View>
        )
      })}
    </View>
  )
})

function Refining() {
  const { $ } = useStore<Ctx>()
  const {
    refinePanel: panel,
    refineMode: mode,
    refineConfirming: confirming,
    refineResult,
    refineAnimated,
    refineBusy,
    refined
  } = $.state
  if (!panel) return null

  const styles = memoStyles()
  const { Balance, Legacy, Refine, Previous, History } = panel
  const { option, blocked, review } = getRefineAction(panel, mode, confirming)
  const last = History[0]
  const state = effect(Previous)
  const cost = fee(option.Cost)
  const action = review ? '查看风险' : `${MODES[mode]}精炼`
  const label = refineBusy === 'submit' ? '结算中…' : blocked || (confirming ? '确认精炼' : action)

  if (refineResult && last) {
    return (
      <ScrollView contentContainerStyle={styles.message}>
        <Animated.View
          entering={refineAnimated && !isAnimationDisabled() ? ENTER : undefined}
          style={styles.receipt}
        >
          <View style={stl(styles.seal, { borderColor: COLORS[last.Outcome] })}>
            <Text type='tinygrailPlain' size={20} bold>
              {RESULTS[last.Outcome]}
            </Text>
          </View>
          <Text type='tinygrailPlain' size={28} align='center' bold>
            +{last.PreviousLevel} → +{last.FinalLevel}
          </Text>
          <Text style={styles.accent} size={15} bold>
            下一次 · {state}
          </Text>
          <Text style={styles.secondary} size={14} align='center'>
            {MODES[last.Mode]}精炼 · 消耗 {fee(last.Cost)} 和 1 股固定资产
          </Text>
          <Text type='tinygrailPlain' size={14}>
            余额 {amount(Balance)} cc
          </Text>
        </Animated.View>
        <Touchable style={styles.primary} onPress={$.returnRefine}>
          <Text style={styles.ink} size={15} bold>
            返回精炼
          </Text>
        </Touchable>
      </ScrollView>
    )
  }

  return (
    <>
      <ScrollView
        style={styles.fill}
        contentContainerStyle={styles.content}
        key={confirming ? 'review' : 'odds'}
      >
        {confirming && (
          <View style={styles.review}>
            <Text type='tinygrailPlain' size={16} lineHeight={1.4} bold>
              {Legacy
                ? `已继承 +${Refine}，原有收益规则不变。`
                : `确认${MODES[mode]}精炼 +${Refine}？`}
            </Text>
            <View style={styles.between}>
              <Text type='tinygrailPlain' size={14}>
                受损 · 降一级
              </Text>
              <Text type='tinygrailPlain' size={16} bold>
                {option.Odds[3]}%
              </Text>
            </View>
            <View style={styles.between}>
              <Text style={styles.warning} size={14} bold>
                崩坏 · {Legacy ? '继承等级一并清零' : '等级归零'}
              </Text>
              <Text style={styles.warning} size={16} bold>
                {option.Odds[4]}%
              </Text>
            </View>
            <View style={styles.divider} />
            <Text type='tinygrailPlain' size={14} lineHeight={1.5}>
              {MODES[mode]}精炼将消耗 {cost} 和 1 股固定资产。
            </Text>
          </View>
        )}
        <Modes />
        <Odds />
        {!confirming && (
          <View style={styles.note}>
            <Iconfont
              name='md-info-outline'
              size={17}
              color={Legacy ? styles.accent.color : styles.secondary.color}
            />
            <View style={styles.noteText}>
              <Text type='tinygrailPlain' size={14} bold>
                {Legacy
                  ? `已继承 +${Refine}`
                  : last
                  ? `${refined ? '本次' : '上次'} · ${historyChange(last)}`
                  : '精炼提示'}
              </Text>
              <Text style={styles.secondary} size={13} lineHeight={1.55}>
                {Legacy
                  ? '原有收益不变。首次精炼需确认风险，崩坏会清零。'
                  : last
                  ? `消耗 ${fee(last.Cost)} 和 1 股固定资产`
                  : '每次结果只影响下一次精炼的概率，关闭面板后仍保留。'}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
      <View style={styles.footer}>
        <View style={styles.between}>
          <Text style={styles.secondary} size={13}>
            可用余额
          </Text>
          <Text type='tinygrailPlain' size={14} accessibilityLabel={`${amount(Balance)} cc`}>
            {formatNumber(Balance, 2, $.short)} cc
          </Text>
        </View>
        <View style={styles.actions}>
          {confirming && (
            <Touchable style={styles.cancel} onPress={$.cancelRefineConfirm}>
              <Text type='tinygrailPlain' size={15}>
                取消
              </Text>
            </Touchable>
          )}
          <Touchable
            style={stl(styles.primary, styles.fill, !!blocked && styles.disabled)}
            disabled={!!refineBusy || !!blocked}
            onPress={$.doRefine}
          >
            <Text
              style={!blocked && styles.ink}
              type='tinygrailPlain'
              size={16}
              align='center'
              bold
            >
              {label}
              {!confirming && !blocked && refineBusy !== 'submit' ? `  ·  ${cost}` : ''}
            </Text>
          </Touchable>
        </View>
      </View>
    </>
  )
}

export default observer(Refining)
