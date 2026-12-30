/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 *
 * 开关行的独立帮助与窄屏布局
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Touchable } from '@components'
import { syncS2T } from '@utils/async'
import { memoStyles as rowStyles } from '../styles'
import SettingText from '../text'
import { useSwitchRow } from './hooks'
import { styles } from './styles'

import type { Props } from './types'

function SwitchRow(props: Props) {
  const { hd, ft, children, onInfoPress } = props
  const { stacked, handleLayout, handleTailLayout } = useSwitchRow(props)
  const help = !!onInfoPress && (
    <Touchable
      style={stacked ? styles.helpText : rowStyles().touch}
      accessibilityRole='button'
      accessibilityLabel={syncS2T(`查看${typeof hd === 'string' ? hd : ''}说明`)}
      onPress={onInfoPress}
    >
      {stacked ? (
        <SettingText role='action' allowFontScaling>
          查看说明
        </SettingText>
      ) : (
        <Iconfont name='md-info-outline' size={14} />
      )}
    </Touchable>
  )

  return (
    <Flex
      direction={stacked ? 'column' : 'row'}
      align={stacked ? 'stretch' : 'center'}
      onLayout={handleLayout}
    >
      <Flex style={!stacked && styles.heading}>
        <View
          style={styles.title}
          aria-hidden
          accessibilityElementsHidden
          importantForAccessibility='no-hide-descendants'
        >
          {children}
        </View>
        {!stacked && help}
      </Flex>
      <Flex justify={stacked && onInfoPress ? 'between' : 'end'}>
        {stacked && help}
        <View style={styles.tail} onLayout={handleTailLayout}>
          {ft}
        </View>
      </Flex>
    </Flex>
  )
}

export default observer(SwitchRow)
