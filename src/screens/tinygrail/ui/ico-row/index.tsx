/*
 * @Author: czy0729
 * @Date: 2026-12-23 15:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:45:00
 *
 * ICO 榜单与持仓条目
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text, Touchable } from '@components'
import { _, tinygrailStore } from '@stores'
import { HTMLDecode, stl } from '@utils'
import GrailBadge from '../badge'
import FundGlow from '../fund-glow'
import { useItemPress } from '../hooks'
import Level from '../level'
import Rank from '../rank'
import GrailRow, { RowAvatar } from '../row'
import Stars from '../stars'
import { BADGE, BADGE_CAPTION, COLOR_FUND_BAR, NARROW_WIDTH, STARS_MAX_WIDTH } from '../theme'
import CardFacts from './card-facts'
import Countdown from './countdown'
import IcoProgress from './progress'
import { details, icoFacts } from './utils'
import { ELLIPSIS, LABEL, PROGRESS_WIDTH } from './ds'
import { memoStyles } from './styles'

import type { Props } from './types'

export type { Props as IcoRowProps } from './types'

function IcoRow(props: Props) {
  const styles = memoStyles()
  const { id, monoId, icon, name, level, crown, st, stars, event, end, card, editing, selected } =
    props
  const charaId = monoId || id
  const onPress = useItemPress(props)
  const narrow = _.window.width < NARROW_WIDTH
  const barWidth = narrow ? PROGRESS_WIDTH.narrow : PROGRESS_WIDTH.wide
  const facts = icoFacts(props)
  const rankValue = props.index != null ? props.index + 1 : props.rank || undefined
  const extra = tinygrailStore.state._stockPreview ? details(props) : []
  const elStars = (
    <Stars
      value={stars}
      size={11}
      maxWidth={narrow ? STARS_MAX_WIDTH.narrow : STARS_MAX_WIDTH.wide}
    />
  )
  const elNameMeta = (
    <>
      <Text
        style={styles.name}
        type='tinygrailPlain'
        size={15}
        lineHeight={15}
        numberOfLines={1}
        ellipsizeMode='tail'
        bold
      >
        {HTMLDecode(name || `#${charaId}`)}
      </Text>
      {level != null && (
        <Level
          style={styles.level}
          value={Number(level)}
          st={st}
          size={BADGE_CAPTION.size}
          lineHeight={BADGE_CAPTION.lineHeight}
        />
      )}
      {!!crown && (
        <Text style={styles.crown} {...BADGE_CAPTION} bold>
          ×{crown}
        </Text>
      )}
    </>
  )
  const elTitle = (
    <>
      <Rank value={rankValue} size={BADGE.size} lineHeight={BADGE.lineHeight} />
      {!!facts.invested && (
        <GrailBadge tone='blue' style={styles.badgeRight}>
          {`注资 ${facts.invested}`}
        </GrailBadge>
      )}
      {elNameMeta}
    </>
  )
  const elMeta = (
    <View style={styles.metaClip}>
      <Flex wrap='wrap' align='start' style={styles.metaFlow}>
        <GrailBadge tone='gold' style={styles.badgeNoShrink}>
          {facts.raised}
        </GrailBadge>
        {facts.fundGap.startsWith('差') && (
          <GrailBadge style={styles.badgeNoShrink}>{facts.fundGap}</GrailBadge>
        )}
        <GrailBadge tone={facts.highlight ? 'blue' : 'neutral'} style={styles.badgeNoShrink}>
          {facts.users}
        </GrailBadge>
        {facts.userGap.startsWith('差') && (
          <GrailBadge tone={facts.highlight ? 'blue' : 'neutral'} style={styles.badgeNoShrink}>
            {facts.userGap}
          </GrailBadge>
        )}
      </Flex>
    </View>
  )
  const elProgress = (
    <Flex style={[styles.progressRow, { width: barWidth }]} align='center'>
      <IcoProgress
        style={styles.progressFlex}
        percent={facts.fundPercent}
        color={_.select(...COLOR_FUND_BAR)}
      />
      <Text
        style={styles.progressLabel}
        size={BADGE.size}
        lineHeight={BADGE.lineHeight}
        numberOfLines={1}
        align='right'
        bold
      >
        {`Lv${facts.nextLevel}·${facts.fundPercent}%`}
      </Text>
    </Flex>
  )

  if (card) {
    const invested = !!facts.invested && !(editing && selected)
    return (
      <View style={stl(styles.card, editing && selected && styles.selected)}>
        {invested && <FundGlow />}
        <View style={styles.cardHead}>
          <RowAvatar
            id={id}
            monoId={monoId}
            icon={icon}
            name={name}
            event={event}
            editing={editing}
            selected={selected}
          />
          <View style={styles.cardMain}>
            <View style={styles.cardLine}>
              <Touchable style={styles.cardTitleTouch} onPress={onPress}>
                <Rank value={rankValue} size={BADGE.size} lineHeight={BADGE.lineHeight} />
                {elNameMeta}
              </Touchable>
              <Touchable onPress={onPress}>
                <Countdown end={end} />
              </Touchable>
            </View>
            <View style={styles.cardLine}>
              <Touchable style={styles.raisedTouch} onPress={onPress}>
                <Flex style={styles.raisedGroup} align='center'>
                  <Flex style={styles.raised} align='baseline'>
                    <Text style={styles.secondary} {...LABEL}>
                      已筹
                    </Text>
                    <Text style={styles.amount} size={15} lineHeight={15} {...ELLIPSIS} bold>
                      {facts.raised}
                    </Text>
                  </Flex>
                  {elStars}
                </Flex>
              </Touchable>
              {!!facts.invested && (
                <GrailBadge tone='blue' style={styles.badgeNoShrink}>
                  {`注资 ${facts.invested}`}
                </GrailBadge>
              )}
            </View>
          </View>
        </View>
        <Touchable style={styles.content} onPress={onPress}>
          <CardFacts {...facts} />
        </Touchable>
        {!!extra.length && (
          <Touchable onPress={onPress}>
            <View style={styles.details}>
              {extra.map(text => (
                <Text key={text} style={styles.secondary} {...LABEL}>
                  {text}
                </Text>
              ))}
            </View>
          </Touchable>
        )}
      </View>
    )
  }

  return (
    <GrailRow
      id={id}
      monoId={monoId}
      icon={icon}
      name={name}
      event={event}
      editing={editing}
      selected={selected}
      hero={!!facts.invested}
      onPress={onPress}
      title={elTitle}
      right={<Countdown end={end} />}
      meta={elMeta}
      status={elProgress}
      details={extra}
    />
  )
}

export default observer(IcoRow)
