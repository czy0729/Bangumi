/*
 * @Author: czy0729
 * @Date: 2026-12-31
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 *
 * 底部回复框，正文与展开编辑共用同一个输入实例。
 */
import { forwardRef, useImperativeHandle, useState } from 'react'
import { ActivityIndicator, Pressable, TextInput, View } from 'react-native'
import { observer } from 'mobx-react'
import { _, systemStore, userStore } from '@stores'
import { date, getTimestamp, open } from '@utils'
import { useStableFn } from '@utils/hooks'
import { HOST_IMAGE_UPLOAD_RYMK, WEB } from '@constants'
import { BlurView } from '../blur-layer/surface'
import { BLURVIEW_TINT_DARK, BLURVIEW_TINT_LIGHT } from '../blur-view'
import { Iconfont } from '../iconfont'
import { ScrollView as ToolScrollView } from '../scroll-view'
import { Text } from '../text'
import { useComposer } from './hooks/useComposer'
import { useEditor } from './hooks/useEditor'
import { useLibrary } from './hooks/useLibrary'
import Panel from './panel'
import ToolIcon from './tool-icon'
import { libraryKey, sourceText } from './utils'
import { FORMATS } from './ds'
import { memoStyles } from './styles'

import type { FixedTextareaInstance, Props, ToolIconProps } from './types'
export type { Props as FixedTextareaProps, FixedTextareaInstance } from './types'

const Composer = observer(
  forwardRef<FixedTextareaInstance, Props>(function Composer(
    props: Props,
    ref: React.ForwardedRef<FixedTextareaInstance>
  ) {
    const {
      children,
      extraComponent,
      marks,
      placeholder,
      targetFloor,
      simple = false,
      source = false,
      onClose
    } = props
    const styles = memoStyles()
    const { save, prefs, configure, ...records } = useLibrary(
      libraryKey(String(userStore.myId), simple, source)
    )
    const editor = useEditor(props, save)
    const target = source && !!placeholder
    const ui = useComposer(editor.close, target, !!editor.value, props.onEditingHeightChange)
    const { mode, focus, toggle, expanded, editing, onListScroll } = ui
    const [address, setAddress] = useState('')
    const canSend = !editor.sending && !!editor.value.trim() && !!props.onSubmit
    const hint = placeholder || '我要吐槽'
    useImperativeHandle(ref, () => ({ onFocus: focus, onListScroll }), [focus, onListScroll])

    const submit = useStableFn(async () => {
      if (await editor.submit(prefs.showSource)) ui.collapse()
    })
    const insertAddress = useStableFn(() => {
      editor.format(mode === 'image' ? 'img' : 'url', address.trim())
      setAddress('')
      focus()
    })
    const showAddress = useStableFn((next: 'image' | 'link') => {
      setAddress('')
      toggle(next)
    })
    const addTime = useStableFn(() => {
      editor.insert(`[${date('Y-m-d H:i', getTimestamp())}] `)
      focus()
    })
    const format = useStableFn((tag: string) => {
      editor.format(tag)
      focus()
    })
    const tool = (
      label: string,
      icon: ToolIconProps['name'],
      press: () => void,
      active = false
    ) => (
      <Pressable
        key={icon}
        accessibilityRole='button'
        accessibilityLabel={label}
        accessibilityState={{ selected: active }}
        style={styles.action}
        onPress={press}
      >
        <ToolIcon name={icon} active={active} />
      </Pressable>
    )
    const body = (
      <>
        {children}
        {editing ? (
          <View style={styles.content}>
            <View style={styles.toolbar}>
              {tool('表情', 'icon-more-grid', () => toggle('emoji'), mode === 'emoji')}
              <View style={styles.tools}>
                <ToolScrollView
                  horizontal
                  showMask
                  maskWidth={32}
                  maskColors={_.select(_.colorPlainRaw, _._colorDarkModeLevel1Raw)}
                  keyboardShouldPersistTaps='always'
                >
                  {simple ? (
                    tool('时间', 'md-access-time', addTime)
                  ) : (
                    <>
                      {FORMATS.map(([tag, label, icon]) => tool(label, icon, () => format(tag)))}
                      {tool('链接', 'icon-link', () => showAddress('link'), mode === 'link')}
                    </>
                  )}
                  {tool('图片', 'icon-image', () => showAddress('image'), mode === 'image')}
                  {tool('图床', 'icon-layer', () => open(HOST_IMAGE_UPLOAD_RYMK))}
                </ToolScrollView>
              </View>
              {tool('历史', 'icon-history', () => toggle('history'), mode === 'history')}
              <Pressable
                style={styles.action}
                accessibilityRole='button'
                accessibilityLabel={expanded ? '缩小' : '扩大'}
                accessibilityState={{ expanded }}
                onPress={() => ui.setExpanded(!expanded)}
              >
                <ToolIcon name={expanded ? 'shrink' : 'expand'} active={expanded} />
              </Pressable>
            </View>
            {target && (
              <View style={styles.target}>
                <View style={styles.targetBox}>
                  {!!targetFloor && (
                    <Text style={styles.targetFloor} type='sub' size={11} lineHeight={17}>
                      {targetFloor}
                    </Text>
                  )}
                  <Text style={styles.fill} type='desc' size={12} lineHeight={17} numberOfLines={2}>
                    {placeholder}
                  </Text>
                  <Pressable
                    style={styles.targetClose}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityRole='button'
                    accessibilityLabel='取消回复'
                    disabled={editor.sending}
                    onPress={() => onClose?.()}
                  >
                    <Iconfont name='md-close' size={18} color={_.colorSub} />
                  </Pressable>
                </View>
              </View>
            )}
            <View style={styles.editor}>
              <TextInput
                ref={ui.input}
                style={[styles.field, { height: ui.editorHeight }]}
                accessibilityLabel={hint}
                multiline
                autoFocus={mode === 'input'}
                placeholder={hint}
                placeholderTextColor={_.colorDisabled}
                selectionColor={_.colorMain}
                value={editor.value}
                selection={editor.selection}
                onChangeText={editor.change}
                onSelectionChange={editor.onSelectionChange}
                onContentSizeChange={event =>
                  ui.setContentHeight(Math.ceil(event.nativeEvent.contentSize.height))
                }
                onFocus={mode === 'input' ? undefined : focus}
                clearButtonMode='while-editing'
                underlineColorAndroid='transparent'
              />
              <Pressable
                style={styles.action}
                accessibilityRole='button'
                accessibilityLabel={editor.sending ? '发送中' : '发送'}
                accessibilityState={{ disabled: !canSend, busy: editor.sending }}
                disabled={!canSend}
                onPress={submit}
              >
                {editor.sending ? (
                  <ActivityIndicator size='small' color={_.colorMain} />
                ) : (
                  <Iconfont name='md-send' size={18} color={canSend ? _.colorMain : _.colorSub} />
                )}
              </Pressable>
            </View>
            {ui.url && (
              <View style={styles.row}>
                <TextInput
                  ref={ui.address}
                  style={styles.address}
                  value={address}
                  placeholder={mode === 'image' ? '图片地址' : '链接地址'}
                  placeholderTextColor={_.colorDisabled}
                  keyboardType='url'
                  autoCapitalize='none'
                  autoCorrect={false}
                  returnKeyType='done'
                  blurOnSubmit={false}
                  onChangeText={setAddress}
                  onSubmitEditing={insertAddress}
                />
                <Pressable
                  style={styles.action}
                  accessibilityRole='button'
                  accessibilityLabel={address.trim() ? '插入' : '插入标签'}
                  onPress={insertAddress}
                >
                  <Iconfont name='md-check' size={20} color={_.colorMain} />
                </Pressable>
                <Pressable
                  style={styles.action}
                  accessibilityRole='button'
                  accessibilityLabel='取消'
                  onPress={focus}
                >
                  <Iconfont name='md-close' size={22} color={_.colorSub} />
                </Pressable>
              </View>
            )}
            {ui.mode !== 'rest' && (
              <View style={[styles.row, ui.url && styles.hidden]}>
                <View style={styles.tools}>
                  <ToolScrollView
                    horizontal
                    showMask
                    maskWidth={32}
                    maskColors={_.select(_.colorPlainRaw, _._colorDarkModeLevel1Raw)}
                    keyboardShouldPersistTaps='always'
                  >
                    {source && (
                      <Pressable
                        style={styles.mark}
                        accessibilityRole='checkbox'
                        accessibilityLabel='宣传语'
                        accessibilityState={{ checked: prefs.showSource }}
                        onPress={() =>
                          configure(
                            prefs.showSource
                              ? { showSource: false }
                              : { showSource: true, showSourceText: true }
                          )
                        }
                      >
                        <View style={styles.badge}>
                          <Iconfont
                            name={prefs.showSource ? 'md-check-circle' : 'md-radio-button-off'}
                            color={_.colorSub}
                            size={14}
                          />
                          <Text style={_.ml.xs} type='sub' size={11}>
                            {prefs.showSource ? `[${sourceText}]` : '宣传语'}
                          </Text>
                        </View>
                      </Pressable>
                    )}
                    {marks?.slice(0, 10).map((mark: string) => (
                      <Pressable
                        key={mark}
                        accessibilityRole='button'
                        style={styles.mark}
                        onPress={() => editor.insert(mark)}
                      >
                        <View style={styles.badge}>
                          <Text type='sub' size={12}>
                            {mark}
                          </Text>
                        </View>
                      </Pressable>
                    ))}
                  </ToolScrollView>
                </View>
                <View style={styles.count}>
                  {!!editor.value && (
                    <Text type='sub' size={11} align='center'>
                      {editor.value.length}
                    </Text>
                  )}
                </View>
                <Pressable
                  style={styles.action}
                  accessibilityRole='button'
                  accessibilityLabel='收起'
                  onPress={ui.close}
                >
                  <Iconfont name='md-keyboard-arrow-down' size={30} color={_.colorSub} />
                </Pressable>
              </View>
            )}
          </View>
        ) : (
          <Pressable
            style={styles.entry}
            accessibilityRole='button'
            accessibilityLabel={editor.value ? `继续编辑：${editor.value}` : hint}
            onPress={focus}
          >
            {extraComponent ? (
              !!editor.value && <View style={styles.dot} />
            ) : (
              <>
                {!!editor.value && (
                  <Text style={styles.draft} type='main' size={12}>
                    草稿
                  </Text>
                )}
                <Text type={editor.value ? 'desc' : 'sub'} style={styles.fill} numberOfLines={1}>
                  {editor.value || hint}
                </Text>
                <Iconfont name='md-edit' color={_.colorSub} size={16} />
              </>
            )}
          </Pressable>
        )}
        {ui.panel ? (
          <View style={{ height: ui.inset, paddingBottom: ui.bottom }}>
            <Panel
              key={mode}
              {...records}
              prefs={prefs}
              configure={configure}
              history={mode === 'history'}
              insert={editor.insert}
              erase={editor.erase}
              focus={focus}
            />
          </View>
        ) : (
          <View style={{ height: editing ? ui.inset : ui.bottom }} />
        )}
      </>
    )
    return (
      <>
        {systemStore.blurInput ? (
          <BlurView
            style={[styles.dock, styles.blur]}
            fallbackStyle={styles.plain}
            tint={_.select(BLURVIEW_TINT_LIGHT, BLURVIEW_TINT_DARK)}
            intensity={100}
          >
            {body}
          </BlurView>
        ) : (
          <View style={[styles.dock, styles.plain]}>{body}</View>
        )}
        {!editing && extraComponent}
      </>
    )
  })
)

export const FixedTextarea = observer(
  forwardRef<FixedTextareaInstance, Props>(function FixedTextarea(
    props: Props,
    ref: React.ForwardedRef<FixedTextareaInstance>
  ) {
    if (WEB) return null
    return <Composer key={userStore.myId} {...props} ref={ref} />
  })
)

export default FixedTextarea
