/*
 * @Author: czy0729
 * @Date: 2023-07-29 04:25:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-10 00:44:50
 */
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import { useStableFn } from '@utils/hooks'
import { IOS } from '@constants'
import { Flex, flexStyle } from '../../flex'
import { Iconfont } from '../../iconfont'
import { SafeAreaBottom } from '../../safe-area-bottom'
import { TextareaItem } from '../../textarea-item'
import { Touchable } from '../../touchable'
import SourceText from './source-text'
import { memoStyles } from './styles'

import type { SafeAreaBottomProps } from '../../safe-area-bottom'
import type { Props } from './types'

function Textarea({
  forwardRef,
  simple,
  marks,
  source,
  placeholder,
  value,
  selection,
  editing,
  showSource,
  showSourceText,
  showTextarea,
  onFocus,
  onChange,
  onSelectionChange,
  onSubmit,
  onAddSymbolText,
  onToggleSource,
  onToggleSourceText
}: Props) {
  const { bottom } = useSafeAreaInsets()

  const styles = memoStyles()

  const Component = _.ios(View, SafeAreaBottom)
  const passProps: SafeAreaBottomProps = {
    style: styles.container
  }

  // 安卓带虚拟按键布局
  if (!IOS && bottom > 20) {
    passProps.style = editing ? styles.containerSpec : styles.containerSpecFixed
    passProps.type = 'paddingBottom'
  }

  const handleSubmit = useStableFn(() => {
    onSubmit?.(value)
  })

  return (
    <Component {...passProps}>
      <Flex align='start'>
        <Flex.Item style={editing ? styles.body : styles.fixed}>
          <TextareaItem
            ref={forwardRef}
            style={stl(styles.textarea, !simple && !editing && styles.hiddenText)}
            value={value}
            selection={selection}
            placeholder={simple || editing ? placeholder || '我要吐槽' : ''}
            placeholderTextColor={_.colorDisabled}
            rows={8}
            selectionColor={_.colorMain}
            clear
            onFocus={onFocus}
            onChange={onChange}
            /**
             * iOS 中直接点击这个布局会改变的 Input 会导致触发两次 focus 从而使键盘弹出收起再弹出
             * 使用下方占位块触发聚焦事件可以避免, 安卓不存在此问题
             */
            editable={IOS ? editing : undefined}
            onSelectionChange={onSelectionChange}
          />
        </Flex.Item>
        {IOS && !editing && <Touchable style={styles.placeholder} onPress={onFocus} />}
        {editing && (
          <Touchable
            style={stl(flexStyle({ justify: 'center' }), styles.touch, styles.send)}
            onPress={handleSubmit}
          >
            <Iconfont name='md-send' size={16} color={value !== '' ? _.colorMain : _.colorSub} />
          </Touchable>
        )}
        <SourceText
          source={source}
          marks={marks}
          value={value}
          showTextarea={showTextarea}
          showSource={showSource}
          showSourceText={showSourceText}
          onAddSymbolText={onAddSymbolText}
          onToggleSource={onToggleSource}
          onToggleSourceText={onToggleSourceText}
        />
      </Flex>
    </Component>
  )
}

export default observer(Textarea)
