/*
 * @Author: czy0729
 * @Date: 2019-09-03 22:06:19
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 最近访问四列封面
 */
import { useState } from 'react'
import { Keyboard, ScrollView, View } from 'react-native'
import { observer } from 'mobx-react'
import { Activity, Flex, Iconfont, LinearGradient, Text, Touchable } from '@components'
import { useStore } from '@stores'
import { HTMLDecode, toFixed } from '@utils'
import { useStableFn } from '@utils/hooks'
import { COVER_SHADE_GRADIENT, ICON, SPACE, TempleCover } from '@tinygrail/ui'
import { HISTORY_COLUMNS } from '../../ds'
import { memoStyles as pageStyles } from '../../styles'
import { memoStyles } from './styles'

import type { LayoutChangeEvent } from 'react-native'
import type { Ctx, HistoryEntryProps } from '../../types'

const Entry = observer(function Entry({ id, width, editing }: HistoryEntryProps) {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()
  const ui = pageStyles()
  const { name, icon, current, users } = $.chara(id)
  const decodedName = HTMLDecode(name)
  const title = decodedName || `#${id}`
  const opening = $.state.opening === id
  const handlePress = useStableFn(() => {
    if ($.state.opening) return
    if (editing) return $.deleteHistory(id)
    Keyboard.dismiss()
    $.doSearch(navigation, id)
  })

  return (
    <Touchable
      style={{ width }}
      accessibilityRole='button'
      accessibilityLabel={editing ? `移除${title}` : `${title}，ID ${id}`}
      onPress={handlePress}
    >
      <TempleCover
        cover={icon}
        width={width}
        height={width}
        size={150}
        framed
        tone='silver'
        style={styles.cover}
        imageViewer={false}
        fallback={
          <Text style={ui.secondary} size={20} bold>
            {(decodedName || String(id)).slice(0, 1)}
          </Text>
        }
      >
        {!!(users || current) && (
          <LinearGradient
            style={styles.shade}
            colors={COVER_SHADE_GRADIENT}
            hue={false}
            pointerEvents='none'
          >
            <Text
              style={styles.price}
              size={11}
              lineHeight={15}
              numberOfLines={1}
              bold
              adjustsFontSizeToFit
            >
              {users ? 'ICO' : `₵${toFixed(current, 2)}`}
            </Text>
          </LinearGradient>
        )}
        {(editing || opening) && (
          <View style={styles.remove} pointerEvents='none'>
            {opening ? (
              <Activity color={styles.edit.color} />
            ) : (
              <Iconfont name='md-close' size={ICON.sm} color={styles.edit.color} />
            )}
          </View>
        )}
      </TempleCover>
      <Text
        style={styles.name}
        type='tinygrailPlain'
        size={12}
        lineHeight={17}
        align='center'
        numberOfLines={1}
        bold
      >
        {title}
      </Text>
      <Text style={ui.secondary} size={10} lineHeight={14} align='center' numberOfLines={1}>
        #{id}
      </Text>
    </Touchable>
  )
})

function History() {
  const { $ } = useStore<Ctx>()
  const styles = pageStyles()
  const { edit } = memoStyles()
  const { history, opening } = $.state
  const [width, setWidth] = useState(0)
  const [editing, setEditing] = useState(false)
  const handleLayout = useStableFn(({ nativeEvent }: LayoutChangeEvent) => {
    const available = nativeEvent.layout.width - SPACE.block * (HISTORY_COLUMNS - 1)
    setWidth(Math.max(0, Math.floor(available / HISTORY_COLUMNS)))
  })
  const handleEdit = useStableFn(() => {
    Keyboard.dismiss()
    setEditing(!editing)
  })

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps='handled'
      keyboardDismissMode='on-drag'
      automaticallyAdjustKeyboardInsets
    >
      {history.length ? (
        <>
          <Flex style={styles.heading} justify='between'>
            <Text type='tinygrailPlain' size={16} lineHeight={22} bold>
              最近访问
            </Text>
            <Touchable
              hitSlop={8}
              disabled={!!opening}
              onPress={handleEdit}
              accessibilityRole='button'
            >
              <Text style={editing ? edit : styles.secondary} size={13} bold={editing}>
                {editing ? '完成' : '编辑'}
              </Text>
            </Touchable>
          </Flex>
          <Flex style={memoStyles().grid} wrap='wrap' align='start' onLayout={handleLayout}>
            {!!width &&
              history.map(id => <Entry key={id} id={id} width={width} editing={editing} />)}
          </Flex>
        </>
      ) : (
        <Flex style={styles.empty} direction='column'>
          <Text style={styles.secondary} size={13} align='center'>
            输入角色名搜索，或输入数字 ID 直接前往
          </Text>
        </Flex>
      )}
    </ScrollView>
  )
}

export default observer(History)
