/*
 * @Author: czy0729
 * @Date: 2026-12-20 15:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:30:00
 *
 * 实时对战与回放的对阵栏、战报和操作区
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont, Loading, SafeAreaBottom, Text, Touchable } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import TinygrailScrollView from '@tinygrail/_/scroll-view'
import { DUEL_BUTTON_TEXT } from '../../ds'
import { getMoveColor, MOVE_LABELS } from '../../utils'
import MoveIcon from '../move-icon'
import Receipt from '../receipt'
import Round from '../round'
import { useBattle } from './hooks'
import Side from './side'
import { RESULTS } from './ds'
import { memoStyles } from './styles'

import type { BattleProps } from '../../types'

function Battle(props: BattleProps) {
  const { duel, record } = props
  const styles = memoStyles()
  const {
    source,
    round,
    count,
    finished,
    revealing,
    progress,
    lanes,
    disabled,
    action,
    expanded,
    setExpanded,
    move,
    handleAction,
    getHp,
    index
  } = useBattle(props)
  const { hero, enemy, rounds, practice, result, bonus, fee, held, net } = source
  const showResult =
    !revealing && (finished || (!record && ['retry', 'pending', 'claiming'].includes(duel.status)))
  const error = !record && duel.status === 'error'
  const hasBattle = !!round || !!enemy.max
  const title = error
    ? '操作未完成'
    : showResult
    ? RESULTS[result]
    : `第 ${round?.round || duel.currentRound} 回合`
  const color =
    showResult && result === 'win'
      ? _.colorBid
      : error || (showResult && result === 'lose')
      ? _.colorAsk
      : _.colorTinygrailPlain
  const mode = practice ? '免费练习' : '刮刮乐'
  const status = record
    ? `${mode} · ${rounds.length ? `回放 ${index + 1} / ${rounds.length}` : '无回合明细'}`
    : showResult || error || duel.busy
    ? duel.message
    : mode

  return (
    <>
      {hasBattle && (
        <View style={styles.hud}>
          <Side fighter={hero} {...getHp(0)} />
          <Text style={styles.vs} type='tinygrailText' size={16} bold>
            VS
          </Text>
          <Side fighter={enemy} enemy {...getHp(1)} />
        </View>
      )}
      <TinygrailScrollView
        key={`${index}-${round?.attempt}-${!!bonus.length}`}
        contentContainerStyle={styles.content}
      >
        <View style={stl(styles.title, !round && !bonus.length && styles.center)}>
          <Text style={stl({ color })} size={25} bold align='center'>
            {title}
          </Text>
          <Text style={styles.caption} type='tinygrailText' size={13} align='center'>
            {status}
          </Text>
          {!round && !showResult && !error && (
            <>
              <View style={styles.lineup}>
                {[0, 1, 2, 0].map((move, i) => (
                  <View key={i} style={styles.identity}>
                    {i > 0 && (
                      <Iconfont name='md-navigate-next' size={16} color={_.colorTinygrailText} />
                    )}
                    <View style={styles.move}>
                      <MoveIcon move={move} size={26} />
                      <Text style={stl({ color: getMoveColor(move) })} size={13} bold>
                        {MOVE_LABELS[move]}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
              <Text style={styles.caption} type='tinygrailText' size={12} align='center'>
                箭头指向被克制的招式
              </Text>
            </>
          )}
        </View>
        {showResult && finished && !!bonus.length && (
          <Receipt bonus={bonus} fee={fee} held={held} net={net} />
        )}
        {!!round && (
          <Round
            data={round}
            progress={progress}
            lanes={lanes}
            revealing={revealing}
            showTitle={showResult || error}
          />
        )}
        {count > 0 && (
          <>
            <Touchable style={styles.history} onPress={() => setExpanded(!expanded)}>
              <Text type='tinygrailText' size={13}>
                {expanded ? '收起此前回合' : `查看此前 ${count} 回合`}
              </Text>
              <Iconfont
                name={expanded ? 'md-keyboard-arrow-up' : 'md-keyboard-arrow-down'}
                size={16}
                color={_.colorTinygrailText}
              />
            </Touchable>
            {expanded &&
              rounds
                .slice(0, count)
                .reverse()
                .map((item, i) => (
                  <Round key={`${item.attempt}-${item.round}-${i}`} data={item} showTitle />
                ))}
          </>
        )}
      </TinygrailScrollView>
      <SafeAreaBottom type='paddingBottom' style={styles.dock}>
        <View style={styles.buttons}>
          {!!record && index > 0 && (
            <Touchable style={styles.previous} disabled={disabled} onPress={() => move(-1)}>
              <Text type='tinygrailPlain' size={14} bold>
                上一回合
              </Text>
            </Touchable>
          )}
          <Touchable
            style={stl(styles.next, disabled && styles.disabled)}
            disabled={disabled}
            onPress={handleAction}
          >
            {disabled ? (
              <Loading.Raw color={DUEL_BUTTON_TEXT} size='small' />
            ) : (
              <Text style={styles.nextText} size={15} bold>
                {action}
              </Text>
            )}
          </Touchable>
        </View>
      </SafeAreaBottom>
    </>
  )
}

export default observer(Battle)
