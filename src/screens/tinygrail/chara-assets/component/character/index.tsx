/*
 * @Author: czy0729
 * @Date: 2026-12-22 09:23:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 09:23:21
 *
 * 人物名册条目: 方形头像 + 两行信息, 按排序高亮当前指标
 */
import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { _, tinygrailStore } from '@stores'
import { formatNumber, HTMLDecode, stl } from '@utils'
import {
  SORT_CGS,
  SORT_DJ,
  SORT_DQJ,
  SORT_MWCS,
  SORT_PM,
  SORT_XX,
  SORT_XZL
} from '@tinygrail/_/utils'
import {
  COLOR_SECONDARY,
  GEMS,
  Icon,
  Level,
  Popover,
  RADIUS,
  Rank,
  Stars,
  Status,
  StockPreview,
  useItemPress
} from '@tinygrail/ui'
import { STAR_PATH } from '@tinygrail/ui/mark'
import { details, dividendText, metric } from './utils'
import { memoStyles } from './styles'
import { AVATAR_SIZE, CAPTION, CHECK_COLOR, NARROW_WIDTH, STARS_MAX_WIDTH } from './ds'

import type { PortraitProps, Props } from './types'

const Portrait = observer(function Portrait({ item }: PortraitProps) {
  const styles = memoStyles()
  const { id, monoId, icon, name, event, selected, withoutFeedback } = item
  const favorite = tinygrailStore.collected(id)
  return (
    <View style={styles.artwork}>
      <Icon
        id={id}
        monoId={monoId || id}
        icon={icon}
        name={name}
        event={event}
        size={AVATAR_SIZE}
        radius={RADIUS.sm}
        hideFavoriteBorder
      />
      {!!favorite && (
        <Svg
          style={styles.bookmark}
          width={14}
          height={19}
          pointerEvents='none'
          accessibilityLabel='已收藏'
        >
          <Path d='M0 0H14V18L7 14 0 18Z' fill='#ffdc94' />
          <Path d='M0 0H14L0 8Z' fill='#fff1c8' />
          <Path d={STAR_PATH} transform='translate(3 3) scale(0.667)' fill='#945126' />
        </Svg>
      )}
      {withoutFeedback && (
        <View style={stl(styles.check, selected && styles.checked)} pointerEvents='none'>
          <Svg width={18} height={18} viewBox='0 0 18 18'>
            <Path
              d={selected ? 'M4 9l3 3 7-7' : 'M9 1a8 8 0 1 0 0 16 8 8 0 1 0 0-16'}
              fill='none'
              stroke={selected ? _.select(...CHECK_COLOR) : _.select(...COLOR_SECONDARY)}
              strokeWidth={selected ? 2 : 1.5}
              strokeLinecap='round'
              strokeLinejoin='round'
            />
          </Svg>
        </View>
      )}
    </View>
  )
})

function Character(props: Props) {
  const styles = memoStyles()
  const onPress = useItemPress(props)
  const { id, monoId, event, stars, crown, sort, state, selected, st } = props
  const editing = props.withoutFeedback
  const name = HTMLDecode(props.name || `#${monoId || id}`)
  const rank = sort === SORT_PM.value ? props.rank ?? '—' : props.rank
  const gem = GEMS[Number(rank) - 1]
  const goldRank = Number(rank) > 3 && Number(rank) <= 500
  const starMetric = sort === SORT_XX.value || sort === SORT_XZL.value
  const level = props.cLevel ?? props.level
  const assets = props.assets ?? props.sacrifices
  const sortText = metric(props)
  const dividend = dividendText(props, !!sortText)
  const extra = tinygrailStore.state._stockPreview ? details(props, !!sortText) : []
  const narrow = _.window.width < NARROW_WIDTH

  return (
    <View style={stl(styles.row, editing && selected && styles.selected)}>
      <Portrait item={props} />
      <View style={styles.body}>
        <View style={styles.line}>
          <Touchable style={styles.title} onPress={onPress} withoutFeedback={editing}>
            <View>
              <Rank
                value={rank}
                style={goldRank ? styles.rankGold : undefined}
                size={9}
                lineHeight={CAPTION.lineHeight}
              />
              {sort === SORT_PM.value && (
                <View
                  style={stl(
                    goldRank ? styles.goldRankOutline : styles.rankOutline,
                    gem && { borderColor: gem.edge }
                  )}
                  pointerEvents='none'
                />
              )}
            </View>
            <Text
              style={styles.name}
              type='tinygrailPlain'
              size={15}
              lineHeight={15}
              numberOfLines={1}
              ellipsizeMode='tail'
              bold
            >
              {name}
            </Text>
            {(level != null || sort === SORT_DJ.value) && (
              <View style={styles.level}>
                <Level
                  style={styles.sortValue}
                  value={level == null ? '—' : Number(level)}
                  st={st}
                  size={CAPTION.size}
                  lineHeight={CAPTION.lineHeight}
                />
                {sort === SORT_DJ.value && (
                  <View
                    style={Number(level) === 0 ? styles.stOutline : styles.levelOutline}
                    pointerEvents='none'
                  />
                )}
              </View>
            )}
            {(!!crown || sort === SORT_MWCS.value) && (
              <View>
                <Text
                  style={styles.crown}
                  {...CAPTION}
                  bold
                  accessibilityLabel={`萌王 ${crown ?? '—'} 次`}
                >
                  ×{crown ?? '—'}
                </Text>
                {sort === SORT_MWCS.value && (
                  <View style={styles.goldOutline} pointerEvents='none' />
                )}
              </View>
            )}
          </Touchable>
          <StockPreview
            current={props.current ?? null}
            priceOutline={sort === SORT_DQJ.value ? styles.outline : undefined}
            fluctuation={Number(props.fluctuation) || 0}
            bids={props.bids}
            asks={props.asks}
            inlineQuote
            _loaded
          />
          {props.showMenu && !props.end && (
            <View style={styles.menu}>
              <Popover id={monoId || id} event={event} onCollect={tinygrailStore.toggleCollect} />
            </View>
          )}
        </View>
        <View style={styles.line}>
          <Touchable style={styles.holdings} onPress={onPress} withoutFeedback={editing}>
            {!!sortText && (
              <View>
                <Text
                  style={stl(
                    styles.sortValue,
                    starMetric ? styles.starMetric : styles.neutralMetric
                  )}
                  {...CAPTION}
                  bold
                >
                  {sortText}
                </Text>
                <View
                  style={starMetric ? styles.goldOutline : styles.outline}
                  pointerEvents='none'
                />
              </View>
            )}
            {(state != null || sort === SORT_CGS.value) && (
              <View style={styles.quantity}>
                <Text style={state ? styles.shares : styles.emptyShares} {...CAPTION} bold>
                  {state == null ? '—' : formatNumber(state, 0)} 股
                </Text>
                {sort === SORT_CGS.value && (
                  <View style={state ? styles.shareOutline : styles.outline} pointerEvents='none' />
                )}
              </View>
            )}
            {(!!assets || (assets === 0 && !!props.sacrifices)) && (
              <Text style={styles.assets} {...CAPTION} bold>
                {formatNumber(assets, 0)} 塔
              </Text>
            )}
            {!!dividend && (
              <Text style={styles.metric} {...CAPTION}>
                {dividend}
              </Text>
            )}
            <Stars
              value={stars}
              size={11}
              maxWidth={narrow ? STARS_MAX_WIDTH.narrow : STARS_MAX_WIDTH.wide}
            />
          </Touchable>
          <Status style={styles.status} id={id} showMenu={!editing} gems />
        </View>
        {!!extra.length && (
          <Touchable style={styles.details} onPress={onPress} withoutFeedback={editing}>
            {extra.map(text => (
              <Text key={text} style={styles.secondary} size={12} lineHeight={17}>
                {text}
              </Text>
            ))}
          </Touchable>
        )}
      </View>
    </View>
  )
}

export default observer(Character)
