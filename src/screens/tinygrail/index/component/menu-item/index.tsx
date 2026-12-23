/*
 * @Author: czy0729
 * @Date: 2019-09-15 10:54:09
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-04-20 17:56:56
 */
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
    return (
      <Touchable style={type ? styles.trade : styles.holding} onPress={onPress} accessibilityRole='button'>
        <Text type='tinygrailPlain' size={type ? 13 : 14} lineHeight={18} bold={!type}>
          {title}
        </Text>
        {!!props.count && type && (
          <Text
            style={stl(styles.count, styles[type])}
            size={11}
            lineHeight={13}
            numberOfLines={1}
            adjustsFontSizeToFit
            bold
          >
            {props.count}
          </Text>
        )}
      </Touchable>
    )
  }

  if (props.kind === 'search') {
    return (
      <Touchable style={styles.search} accessibilityRole='button' onPress={onPress}>
        <Iconfont name='md-search' size={16} color={styles.icon.color} />
        <Text style={styles.hint} size={12}>{title}</Text>
      </Touchable>
    )
  }

  if (props.kind === 'discover') {
    return (
      <Touchable style={styles.discover} onPress={onPress} accessibilityRole='button' accessibilityLabel={title}>
        <Iconfont style={styles.watermark} name={props.icon} size={60} />
        <Text type='tinygrailPlain' size={17} lineHeight={22} numberOfLines={1} adjustsFontSizeToFit bold>
          {title}
        </Text>
      </Touchable>
    )
  }

  return (
    <Touchable style={styles.tool} onPress={onPress} accessibilityRole='button'>
      <Iconfont name={props.icon} size={18} color={styles.icon.color} />
      <Text style={styles.label} type='tinygrailPlain' size={13} numberOfLines={1} adjustsFontSizeToFit>
        {title}
      </Text>
    </Touchable>
  )
}

export default observer(MenuItem)
