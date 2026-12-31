/*
 * @Author: czy0729
 * @Date: 2026-12-31
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 */
import { useMemo } from 'react'
import { Pressable, View } from 'react-native'
import { observer } from 'mobx-react'
import {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue
} from 'react-native-reanimated'
import { _ } from '@stores'
import { useStableFn } from '@utils/hooks'
import { BgmText, getBgmCatfishSerial } from '../../bgm-text'
import { getBgmLabel } from '../../bgm-text/utils'
import { BGM_EMOJIS_MAP } from '../../fixed-textarea/content/ds'
import { BGM_EMOJIS_GROUP_DATA } from '../../fixed-textarea/ds'
import { Iconfont } from '../../iconfont'
import { ScrollView as ToolScrollView, MaskGradient } from '../../scroll-view'
import { getMaskColors, getMaskOverflow } from '../../scroll-view/mask/utils'
import { SegmentedControl } from '../../segmented-control'
import { Text } from '../../text'
import ToolIcon from '../tool-icon'
import { memoStyles } from './styles'

import type { LayoutChangeEvent } from 'react-native'
import type { ScrollEvent, Props as ScrollViewProps } from '../../scroll-view/types'
import type { EmojisItem } from '../../fixed-textarea/content/types'
import type { Props } from './types'

const MASK_HEIGHT = 32

const MaskedScrollView = observer(function MaskedScrollView({
  children,
  contentContainerStyle
}: Pick<ScrollViewProps, 'children' | 'contentContainerStyle'>) {
  const styles = memoStyles()
  const scrollY = useSharedValue(0)
  const contentHeight = useSharedValue(-1)
  const containerHeight = useSharedValue(0)
  const rgb = _.select(_.colorPlainRaw, _._colorDarkModeLevel1Raw).join()
  const maskColors = useMemo(() => getMaskColors(rgb), [rgb])
  const handleLayout = useStableFn((event: LayoutChangeEvent) => {
    containerHeight.value = event.nativeEvent.layout.height
  })
  const handleContentSizeChange = useStableFn((_width: number, height: number) => {
    contentHeight.value = height
  })
  const handleScroll = useStableFn((event: ScrollEvent) => {
    scrollY.value = event.nativeEvent.contentOffset.y
  })
  const topMaskStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, 20], [0, 1], Extrapolation.CLAMP)
  }))
  const bottomMaskStyle = useAnimatedStyle(() => {
    const maxScroll = getMaskOverflow(contentHeight.value, containerHeight.value)
    return {
      opacity:
        maxScroll < 0
          ? 1
          : interpolate(scrollY.value, [maxScroll - 20, maxScroll], [1, 0], Extrapolation.CLAMP)
    }
  })
  return (
    <View style={styles.fill} onLayout={handleLayout}>
      <ToolScrollView
        style={styles.fill}
        keyboardShouldPersistTaps='always'
        contentContainerStyle={contentContainerStyle}
        onContentSizeChange={handleContentSizeChange}
        onScroll={handleScroll}
      >
        {children}
      </ToolScrollView>
      <MaskGradient
        positionStyle={styles.topMask}
        animatedStyle={topMaskStyle}
        colors={maskColors}
        height={MASK_HEIGHT}
      />
      <MaskGradient
        positionStyle={styles.bottomMask}
        animatedStyle={bottomMaskStyle}
        colors={maskColors}
        height={MASK_HEIGHT}
        reverse
      />
    </View>
  )
})

function Panel({
  history,
  prefs,
  configure,
  rememberEmoji,
  drafts,
  recent,
  pinned,
  pin,
  remove,
  insert,
  erase,
  focus
}: Props) {
  const styles = memoStyles()
  const selectGroup = useStableFn((label: string) => {
    const index = BGM_EMOJIS_GROUP_DATA.findIndex(item => item === label)
    if (index >= 0) configure({ emojisGroupSelectedIndex: index })
  })
  const restore = useStableFn((text: string, draft = false) => {
    insert(text, draft ? 'draft' : 'history')
    focus()
  })
  if (history) {
    const items = pinned ? [pinned, ...recent.filter(item => item !== pinned)] : recent
    const section = (list: string[], draft: boolean) =>
      !!list.length && (
        <View>
          <Text style={styles.sectionTitle} type='sub' size={12}>
            {draft ? '草稿' : '最近提交'}
          </Text>
          {list.map(text => (
            <View key={text} style={[styles.row, styles.record]}>
              <Pressable
                accessibilityRole='button'
                accessibilityHint='插入正文'
                style={styles.text}
                onPress={() => restore(text, draft)}
              >
                <Text numberOfLines={3} lineHeight={20}>
                  {text}
                </Text>
              </Pressable>
              {!draft && (
                <Pressable
                  accessibilityRole='button'
                  accessibilityLabel={pinned === text ? '取消置顶' : '置顶'}
                  style={styles.action}
                  onPress={() => pin(text)}
                >
                  <Iconfont
                    name='md-vertical-align-top'
                    color={pinned === text ? _.colorMain : _.colorSub}
                    size={20}
                  />
                </Pressable>
              )}
              <Pressable
                accessibilityRole='button'
                accessibilityLabel='删除记录'
                style={styles.action}
                onPress={() => remove(text, draft)}
              >
                <Iconfont name='md-close' color={_.colorSub} size={22} />
              </Pressable>
            </View>
          ))}
        </View>
      )
    return (
      <MaskedScrollView key='history' contentContainerStyle={styles.content}>
        {!drafts.length && !items.length && (
          <Text style={styles.empty} type='sub' align='center'>
            暂无草稿和提交记录
          </Text>
        )}
        {section(drafts, true)}
        {section(items, false)}
      </MaskedScrollView>
    )
  }
  const group = BGM_EMOJIS_GROUP_DATA[prefs.emojisGroupSelectedIndex]
  const groups: readonly EmojisItem[] = BGM_EMOJIS_MAP[group]
  const emoji = (id: number, description = '', recent = false) => (
    <Pressable
      key={id}
      style={styles.emoji}
      accessibilityRole='button'
      accessibilityLabel={description || getBgmLabel(id)}
      onPress={() => {
        insert(getBgmLabel(id))
        if (!recent) rememberEmoji(id)
      }}
    >
      <BgmText index={id} size={id >= 600 ? 36 : 18} animated={recent} />
      {!!description && (
        <Text type='icon' size={8} align='center'>
          {description}
        </Text>
      )}
    </Pressable>
  )
  return (
    <MaskedScrollView key={group} contentContainerStyle={styles.content}>
      <View style={styles.toolbar}>
        <Text style={styles.fill} type='sub' size={12}>
          常用
        </Text>
        <SegmentedControl
          style={styles.segmented}
          size={9}
          values={BGM_EMOJIS_GROUP_DATA}
          selectedIndex={prefs.emojisGroupSelectedIndex}
          onValueChange={selectGroup}
        />
        <Pressable
          accessibilityRole='button'
          accessibilityLabel='退格'
          style={styles.action}
          onPress={erase}
        >
          <ToolIcon name='backspace' active={false} />
        </Pressable>
      </View>
      <View style={styles.grid}>{prefs.history.map(id => emoji(id, '', true))}</View>
      {groups.map(({ title, data, desc }) => (
        <View key={title} style={styles.group}>
          <Text type='sub' size={12} style={styles.caption}>
            by {title}
          </Text>
          <View style={styles.grid}>
            {Object.keys(data).map(key => {
              const serial = getBgmCatfishSerial(key)
              return emoji(Number(key), serial === undefined ? '' : desc?.[serial])
            })}
          </View>
        </View>
      ))}
    </MaskedScrollView>
  )
}

export default observer(Panel)
