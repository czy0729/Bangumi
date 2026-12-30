/*
 * @Author: czy0729
 * @Date: 2022-01-19 06:36:33
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Component, Flex, Iconfont, Touchable } from '@components'
import { _ } from '@stores'
import { navigationReference, open, showImageViewer, stl } from '@utils'
import { WEB } from '@constants'
import SettingText from '../setting/text'
import Chip from './chip'
import Filters, { Section } from './filters'
import Item from './item'
import { memoStyles } from './styles'

import type { IItemSettingBlock, ItemSettingBlockItemProps, ItemSettingBlockProps } from './types'
export type { IItemSettingBlock, ItemSettingBlockProps, ItemSettingBlockItemProps }

const ItemSettingBlock: IItemSettingBlock = observer(
  ({
    style,
    show = true,
    icon,
    title,
    information,
    filter,
    sub,
    subStyle,
    thumb,
    url,
    align,
    compact,
    vertical,
    children
  }) => {
    if (!show) return null

    const styles = memoStyles()

    return (
      <Component
        id='item-setting-block'
        data-key={title}
        style={stl(styles.container, style, sub && styles.sub, sub && subStyle)}
      >
        {!!title && (
          <Flex>
            {!!icon && <View style={_.mr.sm}>{icon}</View>}
            <SettingText role={sub ? 'subheading' : 'heading'} filter={filter}>
              {title}
            </SettingText>
            {!!thumb && (
              <Touchable
                style={styles.icon}
                onPress={() => {
                  if (WEB) {
                    const navigation = navigationReference()
                    if (navigation) {
                      navigation.push('Information', {
                        title,
                        message: [information],
                        images: thumb.map(item => item.url)
                      })
                      return
                    }
                  }

                  showImageViewer(thumb, 0, true)
                }}
              >
                <Iconfont name='md-info-outline' size={14} />
              </Touchable>
            )}
            {!!url && (
              <Touchable
                style={styles.icon}
                onPress={() => {
                  open(url)
                }}
              >
                <Iconfont name='md-open-in-new' size={16} />
              </Touchable>
            )}
          </Flex>
        )}
        {!!information && (
          <View style={_.mt.xs}>
            <SettingText role='description' filter={filter} selectable>
              {information}
            </SettingText>
          </View>
        )}
        <Flex
          direction={vertical ? 'column' : 'row'}
          style={stl(_.mt.md, compact ? styles.compact : styles.choices)}
          align={align ?? 'stretch'}
        >
          {children}
        </Flex>
      </Component>
    )
  }
)

ItemSettingBlock.Item = Item
ItemSettingBlock.Chip = Chip
ItemSettingBlock.Filters = Filters
ItemSettingBlock.Section = Section

export { ItemSettingBlock }
export default ItemSettingBlock
