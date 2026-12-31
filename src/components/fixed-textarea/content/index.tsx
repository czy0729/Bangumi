/*
 * @Author: czy0729
 * @Date: 2023-08-01 06:12:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-10 00:42:31
 */
import { useMemo } from 'react'
import { ScrollView, View } from 'react-native'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { desc, stl } from '@utils'
import { useStableFn } from '@utils/hooks'
import { IOS, SCROLL_VIEW_RESET_PROPS, WSA } from '@constants'
import { BGM_EMOJIS_GROUP_DATA } from '../ds'
import { BgmText, getBgmCatfishSerial } from '../../bgm-text'
import { Flex, flexStyle } from '../../flex'
import { SegmentedControl } from '../../segmented-control'
import { Text } from '../../text'
import { Touchable } from '../../touchable'
import { BGM_EMOJIS_MAP } from './ds'
import ReplyItem from './reply-item'
import { memoStyles } from './styles'

import type { Props, EmojisItem } from './types'

function Content(props: Props) {
  const {
    keyboardHeight,
    history,
    replyHistory,
    lockHistory,
    showTextarea,
    showBgm,
    showReplyHistory,
    emojisGroupSelectedIndex,
    onChange,
    onSelectBgm,
    onLockHistory,
    onEmojisGroupChange
  } = props
  const sortedReplyHistory = useMemo(() => {
    if (!replyHistory) return []

    return replyHistory
      .slice()
      .sort((a, b) => desc(lockHistory === a ? 1 : 0, lockHistory === b ? 1 : 0))
  }, [replyHistory, lockHistory])

  const handleChange = useStableFn((text: string) => {
    onChange?.(text)
  })

  const handleSelectBgm = useStableFn((id: string | number, close?: boolean) => {
    onSelectBgm(id, close)
  })

  /** 逐项点击回调按 id 预生成, 避免每次渲染新建闭包 */
  const historyHandlers = useMemo(
    () => history.map(id => () => handleSelectBgm(id, false)),
    [handleSelectBgm, history]
  )

  const emojisGroupName = BGM_EMOJIS_GROUP_DATA[emojisGroupSelectedIndex]
  const emojisData = useMemo(
    () => (BGM_EMOJIS_MAP[emojisGroupName] || []) as unknown as EmojisItem[],
    [emojisGroupName]
  )
  const emojiHandlers = useMemo(() => {
    const handlers: Record<string, () => void> = {}
    emojisData.forEach(({ data }: EmojisItem) => {
      Object.keys(data).forEach(id => {
        handlers[id] = () => handleSelectBgm(id)
      })
    })

    return handlers
  }, [emojisData, handleSelectBgm])

  if (!IOS && !showBgm) return null
  if (!showTextarea || (!WSA && !keyboardHeight)) return null

  const styles = memoStyles()

  const renderReplyHistory = () =>
    sortedReplyHistory.map((item, index) => (
      <ReplyItem
        key={index}
        text={item}
        locked={lockHistory === item}
        onChange={handleChange}
        onLockHistory={onLockHistory}
      />
    ))

  const renderEmojis = () => {
    return (
      <>
        <Flex style={_.container.wind}>
          <Flex.Item>
            <Text type='sub' size={12}>
              常用
            </Text>
          </Flex.Item>
          <SegmentedControl
            style={styles.segmented}
            size={9}
            selectedIndex={emojisGroupSelectedIndex}
            values={BGM_EMOJIS_GROUP_DATA}
            onValueChange={onEmojisGroupChange}
          />
        </Flex>

        <Flex style={styles.bgms} wrap='wrap'>
          {history.map((id, index) => {
            const numId = Number(id)

            return (
              <Touchable
                key={id}
                style={stl(flexStyle({ justify: 'center' }), styles.bgm)}
                onPress={historyHandlers[index]}
              >
                <BgmText index={id} size={numId >= 600 ? 36 : 18} animated />
              </Touchable>
            )
          })}
        </Flex>

        {emojisData.map(({ title, data, desc }: EmojisItem) => (
          <View key={title} style={_.mt.sm}>
            <Text style={_.container.wind} type='sub' size={12}>
              by {title}
            </Text>
            <Flex style={styles.bgms} wrap='wrap'>
              {Object.keys(data).map(id => {
                const numId = Number(id)

                // 统一逻辑：600 以上用大图，且计算描述文字
                const isSpecial = numId >= 600
                const serial = getBgmCatfishSerial(numId)
                const descText = desc && serial !== undefined ? desc[serial] : ''

                return (
                  <Touchable
                    key={id}
                    style={stl(flexStyle({ direction: 'column' }), styles.bgm)}
                    onPress={emojiHandlers[id]}
                  >
                    <BgmText index={numId} size={isSpecial ? 36 : 18} />
                    {!!descText && (
                      <Text type='icon' size={8} align='center'>
                        {descText}
                      </Text>
                    )}
                  </Touchable>
                )
              })}
            </Flex>
          </View>
        ))}
      </>
    )
  }

  return (
    <ScrollView
      style={{ height: (WSA ? 280 : keyboardHeight) + _.xs }}
      contentContainerStyle={styles.contentContainerStyle}
      {...SCROLL_VIEW_RESET_PROPS}
    >
      {showReplyHistory ? renderReplyHistory() : renderEmojis()}
    </ScrollView>
  )
}

export default observer(Content)
