/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 *
 * Input V2：单行原生居中，多行按行高排版
 */
import { forwardRef, useImperativeHandle, useMemo } from 'react'
import { TextInput, TouchableWithoutFeedback, View } from 'react-native'
import { observer } from 'mobx-react'
import { _, systemStore } from '@stores'
import { stl } from '@utils'
import { s2t } from '@utils/thirdParty/open-cc'
import { IOS, WEB } from '@constants'
import { Component } from '../component'
import { Iconfont } from '../iconfont'
import { Touchable } from '../touchable'
import '../input/styles'
import { useInput } from './hooks'
import { getInputLayout } from './utils'
import { memoStyles } from './styles'

import type { InputInstance, Props } from './types'
export type { InputInstance, Props as InputProps } from './types'

const Input = observer(
  forwardRef<InputInstance, Props>(function Input(
    {
      style,
      inputStyle,
      multiline = false,
      numberOfLines = 1,
      showClear,
      colorClear,
      editable,
      autoFocus,
      placeholder,
      selection,
      value,
      defaultValue,
      onChange,
      onChangeText,
      onFocus,
      onBlur,
      onSubmitEditing,
      onScrollIntoViewIfNeeded,
      ...other
    }: Props,
    ref: React.ForwardedRef<InputInstance>
  ) {
    const styles = memoStyles()
    const nativeClear = IOS && !multiline
    const customClear = !!showClear && !nativeClear && editable !== false && !other.readOnly
    const fontSize = _.fontSize14.fontSize
    const lineHeightRatio = _.lineHeightRatio
    const { container, text, clearTop } = useMemo(
      () =>
        getInputLayout({
          style,
          inputStyle,
          multiline,
          numberOfLines,
          fontSize,
          lineHeightRatio,
          customClear
        }),
      [style, inputStyle, multiline, numberOfLines, fontSize, lineHeightRatio, customClear]
    )
    const {
      inputRef,
      focus,
      showIcon,
      handleChange,
      handleClear,
      handleFocus,
      handleBlur,
      handleSubmit
    } = useInput({
      autoFocus,
      customClear,
      multiline,
      value,
      defaultValue,
      onChange,
      onChangeText,
      onFocus,
      onBlur,
      onSubmitEditing,
      onScrollIntoViewIfNeeded
    })

    useImperativeHandle(
      ref,
      () => ({
        get inputRef() {
          return inputRef.current
        }
      }),
      [inputRef]
    )

    return (
      <Component id='component-input' data-editable={editable} style={_.container.block}>
        <TouchableWithoutFeedback
          accessible={false}
          disabled={editable === false || other.readOnly}
          onPress={focus}
        >
          <View style={stl(styles.frame, container)}>
            <TextInput
              ref={inputRef}
              autoCapitalize='none'
              autoCorrect={false}
              underlineColorAndroid='transparent'
              placeholderTextColor={_.colorDisabled}
              selectionColor={_.colorMain}
              cursorColor={_.colorMain}
              {...other}
              style={stl(styles.text, text)}
              editable={editable}
              allowFontScaling={false}
              multiline={multiline}
              numberOfLines={numberOfLines}
              clearButtonMode={nativeClear && showClear ? 'while-editing' : 'never'}
              placeholder={systemStore.setting.s2t && placeholder ? s2t(placeholder) : placeholder}
              selection={selection?.start === 0 && selection?.end === 0 ? undefined : selection}
              value={value}
              defaultValue={defaultValue}
              onChange={handleChange}
              onChangeText={onChangeText}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onSubmitEditing={handleSubmit}
            />
            {showIcon && (
              <Touchable
                {...(WEB ? { onMouseDown: preventBlur } : {})}
                style={stl(styles.clear, multiline ? { top: clearTop } : styles.center)}
                accessibilityRole='button'
                accessibilityLabel='清空输入'
                delay={false}
                hitSlop={4}
                onPress={handleClear}
              >
                <Iconfont name='md-close' size={16} color={colorClear || _.colorSub} />
              </Touchable>
            )}
          </View>
        </TouchableWithoutFeedback>
      </Component>
    )
  })
)

function preventBlur(event: React.MouseEvent) {
  event.preventDefault()
}

export { Input }
export default Input
