/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 12:00:00
 *
 * ICO 详情角色与募资信息
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text, Touchable } from '@components'
import { _, useStore } from '@stores'
import {
  calculateFutureICO,
  calculateICO,
  calculateListingLevel,
  decimal,
  formatNumber,
  getAdaptiveFontSize,
  getCoverLarge,
  getVisualLength,
  HTMLDecode,
  stl,
  tinygrailOSS
} from '@utils'
import { t } from '@utils/fetch'
import {
  GrailBadge,
  GrailBar,
  GrailExternalLink,
  GrailInlineDivider,
  TempleCover,
  getLevelBackground,
  ICON,
  NARROW_WIDTH,
  RADIUS,
  SPACE,
  useNow
} from '@tinygrail/ui'
import { formatCountdown, progressPercent } from '../../utils'
import { HERO_COVER, HERO_TEXT } from './ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function Hero() {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()
  const now = useNow()

  const { icon, monoId, name, total = 0, end = '', bonus, type } = $.chara
  const { next, level, price, amount } = calculateICO($.chara)
  const { step } = $.state
  const futureICO = step > 0 ? calculateFutureICO($.chara, step) : null

  const targetNext = futureICO ? futureICO.next : next
  const targetLevel = futureICO ? futureICO.level : level
  const targetAmount = futureICO ? futureICO.amount : amount
  const currentListingLevel = calculateListingLevel(amount)
  const listingLevel = calculateListingLevel(targetAmount)
  const currentIssuePrice = Math.max(price, 10)
  const issuePrice = Math.max(futureICO ? futureICO.price : price, 10)
  const currentPercent = progressPercent(total, next)
  const fundPercent = progressPercent(total, targetNext)
  const currentGap = next - total
  const fundGap = targetNext - total
  const fundBarColor = getLevelBackground(targetLevel)
  const formatListingLevel = (value: number) => (value > 0 ? `lv${value}` : '—')
  const gapText = (gap: number) => (gap > 0 ? `还差 ₵${decimal(gap)}` : '资金已达标')
  const neutralBadgeStyle = _.isDark ? styles.badge : stl(styles.badge, styles.badgeNeutral)

  const currentLevelText = `lv${level}`
  const targetLevelText = `lv${targetLevel}`
  const icoItems =
    currentLevelText === targetLevelText
      ? [`ICO等级 ${currentLevelText}`]
      : [`ICO等级 ${currentLevelText}`, targetLevelText]

  const currentListingText = formatListingLevel(currentListingLevel)
  const targetListingText = formatListingLevel(listingLevel)
  const listingItems =
    currentListingText === targetListingText
      ? [`上市等级 ${currentListingText}`]
      : [`上市等级 ${currentListingText}`, targetListingText]

  const nextText = decimal(next)
  const targetNextText = decimal(targetNext)
  const nextItems =
    nextText === targetNextText
      ? [`下一等级 ₵${nextText}`]
      : [`下一等级 ₵${nextText}`, `₵${targetNextText}`]

  const amountText = formatNumber(amount, 0, $.short)
  const targetAmountText = formatNumber(targetAmount, 0, $.short)
  const amountItems =
    amountText === targetAmountText
      ? [`发行量 约${amountText}股`]
      : [`发行量 约${amountText}`, `${targetAmountText}股`]

  const currentIssueText = `₵${formatNumber(currentIssuePrice)}`
  const targetIssueText = `₵${formatNumber(issuePrice)}`
  const issueItems =
    currentIssueText === targetIssueText
      ? [`发行价 ${currentIssueText}`]
      : [`发行价 ${currentIssueText}`, targetIssueText]

  const narrow = _.window.width < NARROW_WIDTH
  const coverWidth = narrow ? HERO_COVER.narrowWidth : HERO_COVER.width
  const coverHeight = narrow ? HERO_COVER.narrowHeight : HERO_COVER.height
  const countdown = formatCountdown(end, now)
  const ended = countdown === '已结束'

  const rawName = HTMLDecode(name || '')
  const displayName = rawName || '—'
  const coverInitial = HTMLDecode(name || '').slice(0, 1)
  const nameSize = getAdaptiveFontSize(getVisualLength(displayName), [
    [14, 13],
    [12, 14],
    [10, 15],
    [8, 17],
    [0, HERO_TEXT.name.size]
  ])

  const subject = $.mono?.jobs?.[0]

  const handlePressMono = () => {
    navigation.push('Mono', {
      monoId: `character/${monoId}`,
      _name: name
    })

    t('ICO交易.跳转', {
      to: 'Mono',
      monoId
    })
  }

  return (
    <View style={styles.section}>
      <View style={styles.coverRow}>
        <TempleCover
          style={styles.cover}
          cover={icon ? getCoverLarge(icon) : ''}
          size={150}
          imageViewerSrc={icon ? tinygrailOSS(getCoverLarge(icon), 480) : undefined}
          width={coverWidth}
          height={coverHeight}
          framed={false}
          radius={RADIUS.md}
          fallback={
            coverInitial ? (
              <Text
                style={styles.coverFallback}
                size={HERO_TEXT.cover.size}
                lineHeight={HERO_TEXT.cover.lineHeight}
                bold
              >
                {coverInitial}
              </Text>
            ) : undefined
          }
          event={{ id: 'ICO交易.封面图查看', data: { monoId } }}
        />
      </View>

      <Touchable style={styles.titleTouch} accessibilityRole='button' onPress={handlePressMono}>
        <Flex style={styles.titleLine}>
          <GrailBadge
            style={stl(neutralBadgeStyle, styles.titleBadge)}
            size={HERO_TEXT.badge.size}
            lineHeight={HERO_TEXT.badge.lineHeight}
          >
            {`#${monoId}`}
          </GrailBadge>
          <Text
            style={styles.name}
            size={nameSize}
            lineHeight={HERO_TEXT.name.lineHeight}
            numberOfLines={1}
            ellipsizeMode='tail'
            bold
          >
            {displayName}
          </Text>
          <Iconfont name='md-navigate-next' size={ICON.md} color={styles.secondary.color} />
        </Flex>
      </Touchable>

      <View style={styles.subjectSlot}>
        {!!subject && (
          <GrailExternalLink
            style={styles.subjectLink}
            navigation={navigation}
            href={subject.href}
            title={HTMLDecode(subject.nameCn || subject.name)}
          />
        )}
      </View>

      <Flex style={styles.clockRow}>
        {!ended && (
          <Text
            style={styles.secondary}
            size={HERO_TEXT.value.size}
            lineHeight={HERO_TEXT.value.lineHeight}
          >
            剩余时间:
          </Text>
        )}
        <Text
          style={ended ? styles.ended : styles.countdown}
          size={HERO_TEXT.value.size}
          lineHeight={HERO_TEXT.value.lineHeight}
          numberOfLines={1}
          bold={!ended}
        >
          {countdown}
        </Text>
      </Flex>

      <Flex style={styles.badgeRow}>
        <GrailBadge
          style={styles.badge}
          tone='gold'
          size={HERO_TEXT.badge.size}
          lineHeight={HERO_TEXT.badge.lineHeight}
          items={icoItems}
        />
        <GrailBadge
          style={neutralBadgeStyle}
          size={HERO_TEXT.badge.size}
          lineHeight={HERO_TEXT.badge.lineHeight}
          items={listingItems}
        />
        {type === 1 && !!bonus && (
          <GrailBadge
            style={styles.badge}
            tone='gold'
            size={HERO_TEXT.badge.size}
            lineHeight={HERO_TEXT.badge.lineHeight}
          >
            {`×${bonus}`}
          </GrailBadge>
        )}
        <GrailBadge
          style={styles.badge}
          tone='gold'
          size={HERO_TEXT.badge.size}
          lineHeight={HERO_TEXT.badge.lineHeight}
        >
          {`已筹 ₵${formatNumber(total, 0, $.short)}`}
        </GrailBadge>
        <GrailBadge
          style={neutralBadgeStyle}
          size={HERO_TEXT.badge.size}
          lineHeight={HERO_TEXT.badge.lineHeight}
          items={nextItems}
        />
        <GrailBadge
          style={neutralBadgeStyle}
          size={HERO_TEXT.badge.size}
          lineHeight={HERO_TEXT.badge.lineHeight}
          items={amountItems}
        />
        <GrailBadge
          style={neutralBadgeStyle}
          size={HERO_TEXT.badge.size}
          lineHeight={HERO_TEXT.badge.lineHeight}
          items={issueItems}
        />
      </Flex>

      <View style={styles.previewRow}>
        <Touchable
          style={stl(styles.stepBtn, step === 0 && styles.stepBtnDisabled)}
          hitSlop={SPACE.block}
          disabled={step === 0}
          accessibilityRole='button'
          accessibilityState={{ disabled: step === 0 }}
          accessibilityLabel='上一级预览'
          onPress={() => $.onStep(-1)}
          onLongPress={() => $.onStep(0)}
        >
          <Iconfont name='md-navigate-before' size={ICON.xs} color={styles.secondary.color} />
        </Touchable>
        <View style={styles.barTrack}>
          <GrailBar percent={fundPercent} color={fundBarColor} />
        </View>
        <Touchable
          style={styles.stepBtn}
          hitSlop={SPACE.block}
          accessibilityRole='button'
          accessibilityLabel='下一级预览'
          onPress={() => $.onStep(1)}
        >
          <Iconfont name='md-navigate-next' size={ICON.xs} color={styles.secondary.color} />
        </Touchable>
      </View>
      <Flex style={styles.barMeta}>
        <Flex style={styles.metaGroup}>
          <Text
            style={styles.percent}
            size={HERO_TEXT.caption.size}
            lineHeight={HERO_TEXT.caption.lineHeight}
            numberOfLines={1}
            bold
          >
            {`${currentPercent}%`}
          </Text>
          {currentPercent !== fundPercent && (
            <>
              <GrailInlineDivider />
              <Text
                style={styles.percent}
                size={HERO_TEXT.caption.size}
                lineHeight={HERO_TEXT.caption.lineHeight}
                numberOfLines={1}
                bold
              >
                {`${fundPercent}%`}
              </Text>
            </>
          )}
        </Flex>
        <Text
          style={styles.barMetaText}
          size={HERO_TEXT.caption.size}
          lineHeight={HERO_TEXT.caption.lineHeight}
        >
          ·
        </Text>
        <Flex style={styles.metaGroup}>
          <Text
            style={styles.barMetaText}
            size={HERO_TEXT.caption.size}
            lineHeight={HERO_TEXT.caption.lineHeight}
            numberOfLines={1}
          >
            {gapText(currentGap)}
          </Text>
          {currentGap !== fundGap && (
            <>
              <GrailInlineDivider />
              <Text
                style={styles.barMetaText}
                size={HERO_TEXT.caption.size}
                lineHeight={HERO_TEXT.caption.lineHeight}
                numberOfLines={1}
              >
                {gapText(fundGap)}
              </Text>
            </>
          )}
        </Flex>
        {step > 0 && (
          <>
            <Text
              style={styles.barMetaText}
              size={HERO_TEXT.caption.size}
              lineHeight={HERO_TEXT.caption.lineHeight}
            >
              ·
            </Text>
            <Touchable
              hitSlop={SPACE.block}
              accessibilityRole='button'
              accessibilityLabel='重置预览'
              onPress={() => $.onStep(0)}
            >
              <Text
                style={styles.resetText}
                size={HERO_TEXT.caption.size}
                lineHeight={HERO_TEXT.caption.lineHeight}
                numberOfLines={1}
                bold
              >
                重置
              </Text>
            </Touchable>
          </>
        )}
      </Flex>
    </View>
  )
}

export default observer(Hero)
