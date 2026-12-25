/*
 * @Author: czy0729
 * @Date: 2026-12-23 12:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 14:35:00
 *
 * 角色条目: 人物名册、委托与榜单共用
 */
import { useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { IconTouchable } from '@_'
import { _, tinygrailStore } from '@stores'
import { confirm, decimal, formatNumber, HTMLDecode, stl, toFixed } from '@utils'
import {
  SORT_CGS,
  SORT_DJ,
  SORT_DQJ,
  SORT_MWCS,
  SORT_PM,
  SORT_XX,
  SORT_XZL,
  SORT_ZHXZL
} from '@tinygrail/_/utils'
import GrailBadge from '../badge'
import InlineDivider from '../divider'
import { useItemPress } from '../hooks'
import Level from '../level'
import Popover from '../popover'
import Rank from '../rank'
import { GEMS } from '../rank/ds'
import GrailRow from '../row'
import GrailStarForce from '../star-force'
import Stars from '../stars'
import Status from '../status'
import { BADGE, BADGE_CAPTION as CAPTION, ICON } from '../theme'
import { dividendParts, metric } from './utils'
import { memoStyles } from './styles'
import { AUCTION_STATE, MSG_CONFIRM_CANCEL } from './ds'

import type { Props } from './types'

export { AUCTION_STATE } from './ds'
export type { Props as CharacterRowProps } from './types'

function CharacterRow(props: Props) {
  const styles = memoStyles()
  const [starsWidth, setStarsWidth] = useState(0)
  const { id, monoId, type, sort, state, stars, crown, event, showMenu, onAuctionCancel } = props
  const isAuction = type === 'auction'
  const isBid = type === 'bid'
  const isAsks = type === 'asks'
  const isTrade = isBid || isAsks || isAuction
  const isValhall = type === 'valhall'
  const isFantasy = type === 'fantasy'
  const editing = !!props.editing
  const charaId = monoId || id
  const auction = props.auction ?? (isValhall ? tinygrailStore.auctionStatus(charaId) : null)
  const total = props.total || 0
  const fantasyAmount = Number(props.userAmount) || 0
  const shareRatio = isFantasy && total > 0 ? `${toFixed((fantasyAmount / total) * 100, 2)}%` : '—'
  const onPress = useItemPress(props)
  const name = HTMLDecode(props.name || `#${charaId}`)
  const rank = props.rank || props.topWeekRank
  const rankValue = sort === SORT_PM.value ? rank ?? '—' : rank
  const gem = GEMS[Number(rankValue) - 1]
  const goldRank = Number(rankValue) > 3 && Number(rankValue) <= 500
  const starMetric = sort === SORT_XX.value || sort === SORT_XZL.value
  const starForceMetric = sort === SORT_XZL.value || sort === SORT_ZHXZL.value
  const starForcePrefix = sort === SORT_ZHXZL.value ? '转化' : ''
  const metricStyle = starMetric ? styles.starMetric : styles.neutralMetric
  const metricLabelStyle = starMetric ? styles.starMetricLabel : styles.neutralMetricLabel
  const level = props.cLevel ?? props.level
  const assets = props.assets ?? props.sacrifices
  const sortText = metric(props)
  const dividend = dividendParts(props, !!sortText)
  const fluctuation = Number(props.fluctuation) || 0
  const fluctuationStyle =
    fluctuation < 0 ? styles.danger : fluctuation > 0 ? styles.success : styles.plain
  const quantity = isAuction ? props.amount : isFantasy ? props.userAmount : state
  const showQuantity = isAuction || isFantasy || quantity != null || sort === SORT_CGS.value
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

  const elTitle = (
    <>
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
            style={stl(styles.crown, sort !== SORT_MWCS.value && styles.crownCompact)}
            {...CAPTION}
            bold
            accessibilityLabel={`萌王 ${crown ?? '—'} 次`}
          >
            ×{crown ?? '—'}
          </Text>
          {sort === SORT_MWCS.value && <View style={styles.goldOutline} pointerEvents='none' />}
        </View>
      )}
    </>
  )

  const elMeta = (
    <>
      {!!sortText && (
        <View>
          {starForceMetric ? (
            <Flex style={[styles.sortMetric, metricStyle]}>
              {!!starForcePrefix && (
                <Text style={[styles.sortMetricText, metricLabelStyle]} {...CAPTION} bold>
                  {starForcePrefix}
                </Text>
              )}
              <GrailStarForce size={BADGE.iconSize} />
              <Text style={[styles.sortMetricText, metricLabelStyle]} {...CAPTION} bold>
                {sortText}
              </Text>
            </Flex>
          ) : (
            <Text style={stl(styles.sortValue, metricStyle)} {...CAPTION} bold>
              {sortText}
            </Text>
          )}
          <View style={starMetric ? styles.goldOutline : styles.outline} pointerEvents='none' />
        </View>
      )}
      {showQuantity && (
        <View style={styles.quantity}>
          <Text style={quantityStyle} {...CAPTION} bold>
            {quantity == null
              ? '—'
              : `${
                  isValhall || isFantasy
                    ? decimal(Number(quantity) || 0)
                    : formatNumber(quantity, 0)
                } 股`}
          </Text>
          {quantityOutline && <View style={quantityOutline} pointerEvents='none' />}
        </View>
      )}
      {isValhall && (
        <GrailBadge tone='gold' size={CAPTION.size} lineHeight={CAPTION.lineHeight}>
          {`₵${props.price == null ? '—' : toFixed(props.price, 1)}`}
        </GrailBadge>
      )}
      {isValhall && (
        <GrailBadge
          tone='blue'
          size={CAPTION.size}
          lineHeight={CAPTION.lineHeight}
          items={[
            `${formatNumber(auction?.state ?? 0, 0)}人`,
            `${decimal(Number(auction?.type) || 0)}股`
          ]}
        />
      )}
      {isFantasy && (
        <GrailBadge tone='blue' size={CAPTION.size} lineHeight={CAPTION.lineHeight}>
          {`持股占比 ${shareRatio}`}
        </GrailBadge>
      )}
      {(!!assets || (assets === 0 && !!props.sacrifices)) && (
        <Text style={styles.asset} {...CAPTION} bold>
          {formatNumber(assets, 0)} 塔
        </Text>
      )}
      {!isValhall && !isFantasy && dividend && (
        <View style={styles.dividendGroup}>
          <Text style={styles.dividendValue} {...CAPTION} numberOfLines={1}>
            {dividend.main}
          </Text>
          {dividend.sub && (
            <>
              <InlineDivider />
              <Text style={styles.dividendSub} {...CAPTION} numberOfLines={1}>
                {dividend.sub}
              </Text>
            </>
          )}
        </View>
      )}
      <View
        style={styles.starsBox}
        onLayout={event => setStarsWidth(event.nativeEvent.layout.width)}
      >
        <Stars value={stars} size={11} width={starsWidth || undefined} />
      </View>
    </>
  )

  return (
    <GrailRow
      {...props}
      editing={editing}
      onPress={onPress}
      title={elTitle}
      meta={elMeta}
      right={
        isAuction ? (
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
          <View style={styles.priceSlot}>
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
                {props.current ? `₵${toFixed(props.current, 2)}` : '—'}
              </Text>
              {sort === SORT_DQJ.value && <View style={styles.outline} pointerEvents='none' />}
            </View>
          </View>
        )
      }
      menu={
        isAuction
          ? state === AUCTION_STATE.AUCTIONING &&
            onAuctionCancel && (
              <IconTouchable
                name='md-close'
                color={_.colorTinygrailPlain}
                size={ICON.md}
                onPress={() => {
                  confirm(MSG_CONFIRM_CANCEL, () => onAuctionCancel(id))
                }}
              />
            )
          : showMenu &&
            !props.end && (
              <Popover id={charaId} event={event} onCollect={tinygrailStore.toggleCollect} />
            )
      }
      status={
        isAuction ? (
          <Text style={auctionStyle} {...CAPTION} bold>
            {auctionText}
          </Text>
        ) : (
          <View style={styles.statusGroup}>
            {!!fluctuation && (
              <View style={styles.fluctuationBox}>
                <Text
                  style={stl(styles.fluctuation, fluctuationStyle)}
                  {...CAPTION}
                  align='center'
                  bold
                >
                  {`${fluctuation > 0 ? '+' : ''}${toFixed(fluctuation, 2)}%`}
                </Text>
              </View>
            )}
            <View style={styles.gemsSlot}>
              <Status style={styles.gems} id={charaId} showMenu={!editing} gems />
            </View>
          </View>
        )
      }
    />
  )
}

export default observer(CharacterRow)
