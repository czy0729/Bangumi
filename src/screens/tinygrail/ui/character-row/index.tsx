/*
 * @Author: czy0729
 * @Date: 2026-12-23 12:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 12:58:00
 *
 * 角色条目: 人物名册与委托共用
 */
import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { IconTouchable } from '@_'
import { _, tinygrailStore } from '@stores'
import { confirm, formatNumber, HTMLDecode, stl } from '@utils'
import {
  SORT_CGS,
  SORT_DJ,
  SORT_DQJ,
  SORT_MWCS,
  SORT_PM,
  SORT_XX,
  SORT_XZL
} from '@tinygrail/_/utils'
import { useItemPress } from '../hooks'
import Icon from '../icon'
import Level from '../level'
import { STAR_PATH } from '../mark'
import Popover from '../popover'
import Rank from '../rank'
import { GEMS } from '../rank/ds'
import Stars from '../stars'
import Status from '../status'
import StockPreview from '../stock-preview'
import { COLOR_SECONDARY, ICON } from '../theme'
import { details, dividendText, metric } from './utils'
import { memoStyles } from './styles'
import {
  AUCTION_STATE,
  AVATAR_SIZE,
  CAPTION,
  CHECK,
  FAVORITE,
  MSG_CONFIRM_CANCEL,
  NARROW_WIDTH,
  STARS_MAX_WIDTH
} from './ds'

import type { Props } from './types'

export { AUCTION_STATE } from './ds'
export type { Props as CharacterRowProps } from './types'

const Portrait = observer(function Portrait({ item }: { item: Props }) {
  const styles = memoStyles()
  const { id, monoId, icon, name, event, selected, editing, type } = item
  const isTrade = type === 'bid' || type === 'asks' || type === 'auction'
  const charaId = monoId || id
  const favorite = tinygrailStore.collected(isTrade ? charaId : id)
  return (
    <View style={styles.artwork}>
      <Icon
        id={isTrade ? charaId : id}
        monoId={charaId}
        icon={icon}
        name={name}
        event={event}
        size={AVATAR_SIZE}
        hideFavoriteBorder
      />
      {!!favorite && (
        <Svg
          style={styles.bookmark}
          width={FAVORITE.width}
          height={FAVORITE.height}
          pointerEvents='none'
          accessibilityLabel='已收藏'
        >
          <Path d='M0 0H14V18L7 14 0 18Z' fill={FAVORITE.base} />
          <Path d='M0 0H14L0 8Z' fill={FAVORITE.light} />
          <Path d={STAR_PATH} transform={FAVORITE.transform} fill={FAVORITE.ink} />
        </Svg>
      )}
      {editing && (
        <View style={stl(styles.check, selected && styles.checked)} pointerEvents='none'>
          <Svg width={CHECK.size} height={CHECK.size} viewBox='0 0 18 18'>
            <Path
              d={selected ? 'M4 9l3 3 7-7' : 'M9 1a8 8 0 1 0 0 16 8 8 0 1 0 0-16'}
              fill='none'
              stroke={
                selected
                  ? _.select(CHECK.color[0], CHECK.color[1])
                  : _.select(COLOR_SECONDARY[0], COLOR_SECONDARY[1])
              }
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

function CharacterRow(props: Props) {
  const styles = memoStyles()
  const { id, monoId, type, sort, state, stars, crown, event, showMenu, onAuctionCancel } = props
  const isAuction = type === 'auction'
  const isBid = type === 'bid'
  const isAsks = type === 'asks'
  const isTrade = isBid || isAsks || isAuction
  const editing = !!props.editing
  const selected = !!props.selected
  const charaId = monoId || id
  const onPress = useItemPress(props)
  const name = HTMLDecode(props.name || `#${charaId}`)
  const rank = props.rank || props.topWeekRank
  const rankValue = sort === SORT_PM.value ? rank ?? '—' : rank
  const gem = GEMS[Number(rankValue) - 1]
  const goldRank = Number(rankValue) > 3 && Number(rankValue) <= 500
  const starMetric = sort === SORT_XX.value || sort === SORT_XZL.value
  const level = props.cLevel ?? props.level
  const assets = props.assets ?? props.sacrifices
  const sortText = metric(props)
  const dividend = dividendText(props, !!sortText, isTrade)
  const extra = tinygrailStore.state._stockPreview ? details(props, !!sortText) : []
  const narrow = _.window.width < NARROW_WIDTH
  const quantity = isAuction ? props.amount : state
  const showQuantity = isAuction || quantity != null || sort === SORT_CGS.value
  const quantityStyle =
    isTrade && !isAuction
      ? quantity
        ? isAsks
          ? styles.askShares
          : styles.bidShares
        : styles.emptyShares
      : quantity
      ? styles.shares
      : styles.emptyShares
  const quantityOutline =
    sort === SORT_CGS.value && !isAuction
      ? quantity
        ? isAsks
          ? styles.asksOutline
          : isBid
          ? styles.bidOutline
          : styles.shareOutline
        : styles.outline
      : null
  const auctionText =
    state === AUCTION_STATE.SUCCESS ? '成功' : state === AUCTION_STATE.FAILED ? '失败' : '竞拍中'
  const auctionStyle =
    state === AUCTION_STATE.SUCCESS
      ? styles.success
      : state === AUCTION_STATE.FAILED
      ? styles.failed
      : styles.auctioning

  return (
    <View style={stl(styles.row, editing && selected && styles.selected)}>
      <Portrait item={props} />
      <View style={styles.body}>
        <View style={styles.line}>
          <Touchable style={styles.title} onPress={onPress} withoutFeedback={editing}>
            <View>
              <Rank value={rankValue} size={9} lineHeight={CAPTION.lineHeight} />
              {sort === SORT_PM.value && !gem && Number(rankValue) > 3 && (
                <View
                  style={goldRank ? styles.goldRankOutline : styles.rankOutline}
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
                  st={props.st}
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
          {isAuction ? (
            <View style={styles.priceWrap}>
              <Text
                style={styles.price}
                type='tinygrailPlain'
                size={14}
                lineHeight={15}
                numberOfLines={1}
                adjustsFontSizeToFit
                bold
              >
                ₵{props.price == null ? '—' : props.price}
              </Text>
              {sort === SORT_DQJ.value && <View style={styles.outline} pointerEvents='none' />}
            </View>
          ) : (
            <StockPreview
              current={props.current ?? null}
              priceOutline={sort === SORT_DQJ.value ? styles.outline : undefined}
              fluctuation={Number(props.fluctuation) || 0}
              bids={props.bids}
              asks={props.asks}
              inlineQuote
              _loaded
            />
          )}
          {isAuction
            ? state === AUCTION_STATE.AUCTIONING &&
              onAuctionCancel && (
                <View style={styles.menu}>
                  <IconTouchable
                    name='md-close'
                    color={_.colorTinygrailPlain}
                    size={ICON.md}
                    onPress={() => {
                      confirm(MSG_CONFIRM_CANCEL, () => onAuctionCancel(id))
                    }}
                  />
                </View>
              )
            : showMenu &&
              !props.end && (
                <View style={styles.menu}>
                  <Popover id={charaId} event={event} onCollect={tinygrailStore.toggleCollect} />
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
            {showQuantity && (
              <View style={styles.quantity}>
                <Text style={quantityStyle} {...CAPTION} bold>
                  {quantity == null ? '—' : formatNumber(quantity, 0)} 股
                </Text>
                {quantityOutline && <View style={quantityOutline} pointerEvents='none' />}
              </View>
            )}
            {(!!assets || (assets === 0 && !!props.sacrifices)) && (
              <Text style={styles.asset} {...CAPTION} bold>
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
          {isAuction ? (
            <Text style={auctionStyle} {...CAPTION} bold>
              {auctionText}
            </Text>
          ) : (
            <Status style={styles.status} id={charaId} showMenu={!editing} gems />
          )}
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

export default observer(CharacterRow)
