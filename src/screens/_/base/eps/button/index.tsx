/*
 * @Author: czy0729
 * @Date: 2022-09-03 17:28:48
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-15 06:19:42
 */
import { useMemo } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Button as ButtonComp, Popover } from '@components'
import { _, rakuenStore, systemStore, userStore } from '@stores'
import { WSA } from '@constants'
import FlipButton from '../flip-button'
import { getPopoverData, getType } from './utils'
import { memoStyles } from './styles'

import type { Props } from './types'

function Button({ props, item, epStatus = '', isSp = false, num = 0 }: Props) {
  const styles = memoStyles()

  const { heatMap } = systemStore.setting
  const {
    subjectId,
    width,
    margin,
    numbersOfLine,
    canPlay,
    login,
    advance,
    userProgress,
    flip,
    onFliped,
    onSelect,
    commentMin = 0,
    commentMax = 1
  } = props

  const type = getType(userProgress[item.id], item.status)
  const isSide = num % numbersOfLine === 0
  const replied =
    userStore.isLogin &&
    systemStore.setting.epRepliedDot !== false &&
    rakuenStore.epReplied(userStore.myUserId).has(Number(item.id))

  const containerStyle = {
    marginBottom: margin - 4
  }
  const itemStyle = {
    marginRight: !_.isLandscape && !_.isPad && !WSA && isSide ? 0 : margin,
    marginBottom: 6
  }
  const btnPassProps = useMemo(
    () =>
      ({
        style: {
          width,
          height: width
        },
        styleText: type === 'dropped' && styles.textThrough,
        type
      } as const),
    [styles.textThrough, type, width]
  )

  const memoPopoverData = useMemo(
    () => getPopoverData(item, isSp, canPlay, login, advance, userProgress, epStatus),
    [item, isSp, canPlay, login, advance, userProgress, epStatus]
  )

  // 弹出层属性 (菜单渲染方式由 Popover 内部按平台处理)
  const popoverProps = useMemo(
    () => ({
      title: [`ep${item.sort}`, item.airdate || item.duration].filter(i => !!i).join(' · '),
      desc: item.airdate || item.duration,
      data: memoPopoverData,
      onSelect: (value?: string) => onSelect?.(value, item, subjectId)
    }),
    [item, memoPopoverData, onSelect, subjectId]
  )

  const elHeatMap = useMemo(() => {
    if (!heatMap) return null

    /** 评论数极差, 全部等回复时为 0 */
    const range = commentMax - commentMin

    return (
      <View
        style={[
          styles.bar,
          {
            /**
             * 1.68 是比率, 增大少回复与高回复的透明度幅度
             * 分母用极差而非最大值, 否则峰值会超过 1 被截断, 失去区分度
             * 只要有评论数, 透明度至少 0.15, 保证热图条可见
             */
            opacity:
              item.comment > 0
                ? Math.max(
                    0.15,
                    range > 0 ? Math.min(1, ((item.comment - commentMin) / range) * 1.68) : 0
                  )
                : 0
          }
        ]}
      />
    )
  }, [heatMap, item.comment, styles.bar, commentMin, commentMax])

  return (
    <View style={containerStyle}>
      {flip && <View style={styles.flip} />}
      <View style={itemStyle}>
        {replied && <View style={styles.replied} />}
        {flip ? (
          <View>
            <FlipButton {...btnPassProps} text={item.sort} onAnimated={onFliped} />
            {elHeatMap}
          </View>
        ) : (
          <Popover {...popoverProps}>
            <ButtonComp {...btnPassProps} size='sm' animate={false}>
              {String(item.sort)}
            </ButtonComp>
            {elHeatMap}
          </Popover>
        )}
      </View>
    </View>
  )
}

export default observer(Button)
