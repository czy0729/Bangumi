/*
 * @Author: czy0729
 * @Date: 2019-09-15 10:54:09
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 11:35:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { _ } from '@stores'
import { t } from '@utils/fetch'
import { useNavigation } from '@utils/hooks'
import { GrailCountBadge, GrailGlyph } from '@tinygrail/ui'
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
      <Touchable
        style={type ? styles.trade : styles.holding}
        onPress={onPress}
        accessibilityRole='button'
      >
        <Text type='tinygrailPlain' size={type ? 13 : 14} lineHeight={18} bold={!type}>
          {title}
        </Text>
        {!!type && <GrailCountBadge tone={type} count={props.count ?? 0} />}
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
        <GrailGlyph
          name={props.icon}
          size={38}
          color={_.colorTinygrailPrimary}
          strokeWidth={1.75}
        />
      </View>
      <Text
        overrideStyle={styles.label}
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
