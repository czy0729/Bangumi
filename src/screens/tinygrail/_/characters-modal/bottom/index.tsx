/*
 * @Author: czy0729
 * @Date: 2025-05-02 18:38:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 13:46:26
 */
import { useMemo } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont, Text, Touchable } from '@components'
import { ICON } from '@tinygrail/ui'
import Form from '../form'
import SubmitBtn from '../submit-btn'
import { assets, bottomTextType, cover, getItemCost, lv, stardustRate } from '../utils'
import Item from './item'
import { memoStyles } from './styles'

import type { Props } from './types'

function Bottom({
  title,
  leftSelected,
  rightSelected,
  amount,
  loading,
  canSubmit,
  isChaos,
  isFishEye,
  isGuidePost,
  isStarBreak,
  isStarDust,
  isDownSacrifices,
  maxAmount: maxAmountProp,
  ratioText,
  ratioWarning,
  hasRight,
  onCancelLeft,
  onCancelRight,
  onFilterLeft,
  onFilterRight,
  onChangeAmount,
  onSubmit
}: Props) {
  const styles = memoStyles()

  const rate = isStarDust && leftSelected && rightSelected
    ? stardustRate(lv(leftSelected), lv(rightSelected))
    : 1
  const maxAmount = maxAmountProp ?? (leftSelected ? assets(leftSelected) : 0)
  const convertedAmount = amount
    ? maxAmount > 0 && amount >= maxAmount
      ? Math.ceil(amount / rate)
      : Math.floor(amount / rate)
    : 0

  const memoLeftText = useMemo(() => {
    if (isChaos) return '-10 固定资产'
    if (isGuidePost || isStarBreak || isFishEye) return '-100 固定资产'
    if (isStarDust) return `-${amount || '?'} 活股`
    return ''
  }, [amount, isChaos, isFishEye, isGuidePost, isStarBreak, isStarDust])
  const memoRightText = useMemo(() => {
    if (isChaos) return '+20-200 股'
    if (isGuidePost) return '+10-100 股'
    if (isFishEye) return '英灵殿 +100-300 股'
    if (isStarDust) return `${isDownSacrifices ? '-' : '+'}${convertedAmount || '?'} 固定资产`
    if (isStarBreak) return '-20-200 星之力'
    return ''
  }, [
    convertedAmount,
    isChaos,
    isDownSacrifices,
    isFishEye,
    isGuidePost,
    isStarBreak,
    isStarDust
  ])

  const leftText = isStarDust ? '消耗角色' : '消耗圣殿'
  const rightText = isStarDust ? '目标圣殿' : '目标角色'
  const leftMinLevel = rightSelected
    ? isGuidePost
      ? Math.max(1, lv(rightSelected) - 2)
      : isFishEye
      ? Math.max(1, lv(rightSelected))
      : 0
    : 0
  const rightMaxLevel = leftSelected
    ? isGuidePost
      ? lv(leftSelected) + 2
      : isFishEye
      ? lv(leftSelected)
      : 0
    : 0
  let hintText = getItemCost(title) || '确认后提交使用'
  if (!canSubmit) {
    if (!leftSelected || (!rightSelected && !isChaos)) {
      // 未选对象由占位提示表达, 提示区固定显示道具消耗
    } else if (isStarDust && leftSelected.id === rightSelected.id) {
      hintText = '不能选择相同角色'
    } else if (isStarDust && amount > assets(leftSelected)) {
      hintText = '可用活股数量不足'
    } else {
      hintText = '请输入有效的消耗股份数量'
    }
  }

  const overLevel =
    isStarDust &&
    !!leftSelected &&
    !!rightSelected &&
    lv(rightSelected) > 1 &&
    lv(leftSelected) >= lv(rightSelected)
  if (canSubmit && isStarDust && isDownSacrifices) {
    hintText = '降塔：降低目标圣殿固定资产上限'
  } else if (canSubmit && isStarDust && rate > 1) {
    hintText = `性价比偏低：需 ${rate} 活股补 1 固定资产`
  } else if (canSubmit && overLevel) {
    hintText = `性价比偏低：用 ${lv(rightSelected) - 1} 级活股补更划算`
  }

  const hintStyle =
    !canSubmit
      ? styles.hint
      : isStarDust && isDownSacrifices
      ? styles.hintWarning
      : isStarDust && (rate > 1 || overLevel)
      ? styles.hintCaution
      : styles.hintReady

  return (
    <View style={styles.bar}>
      <View style={styles.preview}>
        <View style={styles.slot}>
          {leftSelected ? (
            <Item
              id={leftSelected.id}
              src={cover(leftSelected)}
              name={leftSelected.name}
              level={lv(leftSelected)}
              change={memoLeftText}
              type={bottomTextType(memoLeftText)}
              onPress={onCancelLeft}
            />
          ) : leftMinLevel ? (
            <Touchable
              style={styles.placeholder}
              withoutFeedback
              onPress={() => onFilterLeft?.(String(leftMinLevel))}
            >
              <View style={styles.placeholderLine}>
                <Text style={styles.placeholderText} size={11} lineHeight={15}>
                  选择{' '}
                </Text>
                <Text
                  style={[styles.placeholderText, styles.placeholderLink]}
                  size={11}
                  lineHeight={15}
                >
                  LV≥{leftMinLevel}
                </Text>
                <Text style={styles.placeholderText} size={11} lineHeight={15}>
                  {' '}消耗圣殿
                </Text>
              </View>
            </Touchable>
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderText} size={11} lineHeight={15}>
                选择{leftText}
              </Text>
            </View>
          )}
        </View>
        {(hasRight || isChaos) && (
          <>
            <Iconfont
              name='md-navigate-next'
              size={ICON.md}
              color={styles.arrow.color}
            />
            <View style={styles.slot}>
              {rightSelected ? (
                <Item
                  src={cover(rightSelected)}
                  name={rightSelected.name}
                  level={lv(rightSelected)}
                  change={memoRightText}
                  type={bottomTextType(memoRightText)}
                  onPress={onCancelRight}
                />
              ) : rightMaxLevel ? (
                <Touchable
                  style={styles.placeholder}
                  withoutFeedback
                  onPress={() => onFilterRight?.(String(rightMaxLevel))}
                >
                  <View style={styles.placeholderLine}>
                    <Text style={styles.placeholderText} size={11} lineHeight={15}>
                      选择{' '}
                    </Text>
                    <Text
                      style={[styles.placeholderText, styles.placeholderLink]}
                      size={11}
                      lineHeight={15}
                    >
                      LV≤{rightMaxLevel}
                    </Text>
                    <Text style={styles.placeholderText} size={11} lineHeight={15}>
                      {' '}目标角色
                    </Text>
                  </View>
                </Touchable>
              ) : (
                <View style={styles.placeholder}>
                  <Text style={styles.placeholderText} size={11} lineHeight={15}>
                    {isChaos ? '随机目标' : `选择${rightText}`}
                  </Text>
                  {!!isChaos && (
                    <Text type='bid' size={11} lineHeight={15} bold>
                      {memoRightText}
                    </Text>
                  )}
                </View>
              )}
            </View>
          </>
        )}
      </View>
      <View style={styles.actionArea}>
        {!!isStarDust && (
          <Text style={hintStyle} size={11} lineHeight={16} numberOfLines={2}>
            {hintText}
          </Text>
        )}
        <View style={styles.actionRow}>
          {isStarDust ? (
            <View style={styles.form}>
              <Form
                amount={amount}
                maxAmount={maxAmount}
                ratioText={ratioText}
                ratioWarning={ratioWarning}
                isDownSacrifices={isDownSacrifices}
                onChangeAmount={onChangeAmount}
              />
            </View>
          ) : (
            <View style={styles.hintBox}>
              <Text style={hintStyle} size={11} lineHeight={16} numberOfLines={2}>
                {hintText}
              </Text>
            </View>
          )}
          <SubmitBtn
            canSubmit={canSubmit}
            isFishEye={isFishEye}
            isStarBreak={isStarBreak}
            loading={loading}
            onSubmit={onSubmit}
          />
        </View>
      </View>
    </View>
  )
}

export default observer(Bottom)
