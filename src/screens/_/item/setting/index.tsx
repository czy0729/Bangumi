/*
 * @Author: czy0729
 * @Date: 2019-05-24 02:02:43
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 */
import React, { useContext } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Component, Flex, Hairline, HairlineContext, Iconfont, Touchable } from '@components'
import { _ } from '@stores'
import { navigationReference, showImageViewer, stl } from '@utils'
import useStableFn from '@utils/hooks/useStableFn'
import { WEB } from '@constants'
import { SETTING_TEXT } from './ds'
import SettingText from './text'
import { memoStyles } from './styles'
import SwitchRow from './switch-row'

import type { Props as ItemSettingProps } from './types'
export type { ItemSettingProps }
export { SettingText }
export { default as ItemSettingSegmented } from './segmented'

export const ItemSetting = observer(
  ({
    style,
    contentStyle,
    show = true,
    icon,
    hd,
    switchRow,
    switchStatus,
    switchError,
    ft,
    arrow,
    arrowIcon = 'md-navigate-next',
    arrowStyle = arrowIcon === 'md-open-in-new' ? _.mr.xxs : undefined,
    arrowSize = arrowIcon === 'md-open-in-new' ? 18 : 22,
    information,
    informationStyle,
    informationType,
    thumb,
    filter,
    sub,
    extra,
    children,
    onInfoPress,
    onPress,
    ...other
  }: ItemSettingProps) => {
    /** 处于分组卡片内时, 行顶部绘制细线 (卡片会裁掉第一行的细线) */
    const divided = useContext(HairlineContext)
    const handlePreview = useStableFn(() => {
      if (!thumb) return
      if (WEB) {
        const navigation = navigationReference()
        if (navigation) {
          navigation.push('Information', {
            title: String(hd),
            message: [information],
            images: thumb.map(item => item.url)
          })
          return
        }
      }

      showImageViewer(thumb, 0, true)
    })

    if (!show) return null

    const styles = memoStyles()
    const role = sub ? 'subheading' : 'heading'
    const heading = (
      <Flex>
        {!!icon && <View style={_.mr.sm}>{icon}</View>}
        <SettingText role={role} filter={filter} allowFontScaling={switchRow}>
          {hd}
        </SettingText>
        {!switchRow && !!thumb && (
          <Touchable style={styles.touch} onPress={handlePreview}>
            <Iconfont name='md-info-outline' size={14} />
          </Touchable>
        )}
        {!switchRow && !!onInfoPress && (
          <Touchable style={_.ml.xs} onPress={onInfoPress}>
            <Iconfont name='md-info-outline' size={16} />
          </Touchable>
        )}
      </Flex>
    )
    const content = (
      <View
        style={stl(styles.item, contentStyle, sub && styles.sub, !!extra && styles.itemWithExtra)}
      >
        {switchRow ? (
          <SwitchRow
            icon={icon}
            hd={hd}
            hdSize={SETTING_TEXT[role].size}
            ft={ft}
            switchError={switchError}
            onInfoPress={thumb ? handlePreview : onInfoPress}
          >
            {heading}
          </SwitchRow>
        ) : (
          <Flex>
            <Flex.Item>{heading}</Flex.Item>
            {typeof ft === 'string' ? <SettingText role='description'>{ft}</SettingText> : ft}
            {arrow && (
              <Iconfont style={stl(_.ml.xs, arrowStyle)} name={arrowIcon} size={arrowSize} />
            )}
          </Flex>
        )}
        {!!information && (
          <Flex>
            <View style={stl(styles.information, informationStyle)}>
              <SettingText
                role={informationType === 'success' ? 'success' : 'description'}
                filter={filter}
                allowFontScaling={switchRow}
              >
                {information}
              </SettingText>
            </View>
          </Flex>
        )}
        {switchRow && (
          <View accessibilityLiveRegion='polite'>
            {!!switchStatus && (
              <View style={styles.status}>
                <SettingText role='status' allowFontScaling>
                  {switchStatus}
                </SettingText>
              </View>
            )}
            {!!switchError && (
              <View style={styles.status}>
                <SettingText role='error' allowFontScaling>
                  {switchError}
                </SettingText>
              </View>
            )}
          </View>
        )}
        {children}
      </View>
    )

    let el: React.ReactNode

    if (onPress && !switchRow) {
      if (extra) {
        el = (
          <Component id='item-setting' data-type='press'>
            <Flex>
              <Flex.Item>
                <Touchable style={stl(styles.touchable, style)} onPress={onPress} {...other}>
                  {content}
                </Touchable>
              </Flex.Item>
              <View style={styles.split} />
              {extra}
            </Flex>
          </Component>
        )
      } else {
        el = (
          <Component id='item-setting' data-type='press'>
            <Touchable style={stl(styles.touchable, style)} onPress={onPress} {...other}>
              {content}
            </Touchable>
          </Component>
        )
      }
    } else {
      el = (
        <Component id='item-setting' style={stl(styles.touchable, style)} {...other}>
          {content}
        </Component>
      )
    }

    if (!divided) return el

    return (
      <>
        <Hairline />
        {el}
      </>
    )
  }
)

export default ItemSetting
