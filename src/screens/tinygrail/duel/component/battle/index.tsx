/*
 * @Author: czy0729
 * @Date: 2026-12-20 15:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 04:38:00
 *
 * 实时对战与回放的对阵栏、战报和操作区
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont, SafeAreaBottom, Text, Touchable } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import TinygrailScrollView from '@tinygrail/_/scroll-view'
import { COLOR_SECTION, GrailBurst, GrailChip, GrailSubmit } from '@tinygrail/ui'
import { DUEL_ROUNDS } from '../../ds'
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
    impact,
    landed,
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
    landed && (finished || (!record && ['retry', 'pending', 'claiming'].includes(duel.status)))
  const error = !record && duel.status === 'error'
  const hasBattle = !!round || !!enemy.max
  const number = round?.round || duel.currentRound
  const title = error ? '操作未完成' : showResult ? RESULTS[result] : `第 ${number} 回合`
  const showRoundTitle = error || (showResult && (!!record || !!bonus.length))
  const color =
    showResult && result === 'win'
      ? _.colorBid
      : error || (showResult && result === 'lose')
      ? _.colorAsk
      : _.colorTinygrailPlain
  const mode = practice ? '免费练习' : '刮刮乐'
  const status = record
    ? `${mode} · ${rounds.length ? `回放 ${index + 1} / ${rounds.length}` : '无回合明细'}`
    : showResult && round
    ? `第 ${number} 回合 · ${duel.message}`
    : showResult || error || (!revealing && duel.busy)
    ? duel.message
    : `${mode} · 自动出牌`

  return (
    <>
      {hasBattle && (
        <View style={styles.hud}>
          <Side fighter={hero} {...getHp(0)} />
          <Flex style={styles.versus} justify='center'>
            <Text
              style={styles.vs}
              type='tinygrailText'
              size={20}
              lineHeight={24}
              numberOfLines={1}
              adjustsFontSizeToFit
              bold
            >
              VS
            </Text>
          </Flex>
          <Side fighter={enemy} enemy {...getHp(1)} />
        </View>
      )}
      <TinygrailScrollView
        key={`${index}-${round?.attempt}-${!!bonus.length}`}
        contentContainerStyle={styles.content}
      >
        <View style={stl(styles.title, !round && !bonus.length && styles.center)}>
          <Flex justify='center'>
            {showResult && result === 'win' && progress && (
              <GrailBurst
                clock={progress}
                start={impact}
                color={_.select(...COLOR_SECTION.amber)}
                size={112}
              />
            )}
            <Text style={stl({ color })} size={25} bold align='center'>
              {title}
            </Text>
          </Flex>
          {!error && (round || !showResult) && (
            <Flex
              justify='center'
              style={styles.track}
              accessible
              accessibilityLabel={`第 ${number} 回合，最多 ${DUEL_ROUNDS} 回合`}
            >
              {Array.from({ length: DUEL_ROUNDS }, (_, i) => (
                <View
                  key={i}
                  style={stl(
                    styles.pip,
                    i + 1 < number && styles.passed,
                    i + 1 === number && styles.current
                  )}
                />
              ))}
            </Flex>
          )}
          <Text style={styles.caption} type='tinygrailText' size={13} align='center'>
            {status}
          </Text>
          {!round && !showResult && !error && (
            <>
              <View style={styles.lineup}>
                {[0, 1, 2, 0].map((move, i) => (
                  <Flex key={i}>
                    {i > 0 && (
                      <Iconfont name='md-navigate-next' size={16} color={_.colorTinygrailText} />
                    )}
                    <View style={styles.move}>
                      <MoveIcon move={move} size={26} />
                      <Text style={stl({ color: getMoveColor(move) })} size={13} bold>
                        {MOVE_LABELS[move]}
                      </Text>
                    </View>
                  </Flex>
                ))}
              </View>
              <Text style={styles.caption} type='tinygrailText' size={12} align='center'>
                箭头指向被克制的招式 · 第 6 回合起双方疲劳掉血
              </Text>
            </>
          )}
        </View>
        {showResult && finished && !!bonus.length && (
          <Receipt bonus={bonus} fee={fee} held={held} net={net} />
        )}
        {!!round && <Round data={round} progress={progress} showTitle={showRoundTitle} />}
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
                  <Round key={`${item.attempt}-${item.round}-${i}`} data={item} showTitle history />
                ))}
          </>
        )}
      </TinygrailScrollView>
      <SafeAreaBottom type='paddingBottom' style={styles.dock}>
        <View style={styles.buttons}>
          {!!record && index > 0 && (
            <Touchable style={styles.previous} disabled={disabled} onPress={() => move(-1)}>
              <Text type='tinygrailText' size={14}>
                上一回合
              </Text>
            </Touchable>
          )}
          {finished ? (
            <GrailChip
              style={styles.next}
              title={action}
              tone='secondary'
              disabled={disabled}
              onPress={handleAction}
            />
          ) : (
            <GrailSubmit
              style={styles.next}
              title={action}
              tone={record || ['step', 'acting', 'retry'].includes(duel.status) ? 'green' : 'gold'}
              loading={disabled}
              showIcon={!record && duel.status === 'pending'}
              onPress={handleAction}
            />
          )}
        </View>
      </SafeAreaBottom>
    </>
  )
}

export default observer(Battle)
