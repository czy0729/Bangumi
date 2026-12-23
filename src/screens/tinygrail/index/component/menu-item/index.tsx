/*
 * @Author: czy0729
 * @Date: 2019-09-15 10:54:09
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 11:35:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont, Text, Touchable } from '@components'
import { stl } from '@utils'
import { t } from '@utils/fetch'
import { useNavigation } from '@utils/hooks'
import { memoStyles } from './styles'

import type { Props } from './types'

function MenuItem(props: Props) {
  const { pathname, title } = props
  const navigation = useNavigation()
  const styles = memoStyles()
  const config = props.kind === 'trade' ? props.config : undefined

  function onPress() {
    navigation.push(pathname as any, config)
    t('小圣杯.跳转', { to: pathname, ...config })
  }

  if (props.kind === 'trade') {
    const type = config?.type
    const countStyle = type === 'bid' ? styles.bid : type === 'asks' ? styles.asks : styles.auction
    return (
      <Touchable
        style={type ? styles.trade : styles.holding}
        onPress={onPress}
        accessibilityRole='button'
      >
        <Text type='tinygrailPlain' size={type ? 13 : 14} lineHeight={18} bold={!type}>
          {title}
        </Text>
        {type && (
          <Text
            style={stl(styles.count, countStyle)}
            size={11}
            lineHeight={13}
            numberOfLines={1}
            adjustsFontSizeToFit
            bold
          >
            {props.count ?? 0}
          </Text>
        )}
      </Touchable>
    )
  }

  return (
    <Touchable
      style={styles.discover}
      onPress={onPress}
      accessibilityRole='button'
      accessibilityLabel={title}
    >
      <View style={styles.watermark} pointerEvents='none' accessible={false}>
        <Iconfont style={styles.watermarkIcon} name={props.icon} size={40} />
      </View>
      <Text
        type='tinygrailPlain'
        size={14}
        lineHeight={18}
        numberOfLines={1}
        adjustsFontSizeToFit
        bold
      >
        {title}
      </Text>
    </Touchable>
  )
}

export default observer(MenuItem)
