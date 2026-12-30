/*
 * @Author: czy0729
 * @Date: 2024-04-21 20:39:19
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:31:27
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Touchable } from '@components'
import { SettingText } from '@_'
import { _, systemStore } from '@stores'
import { t } from '@utils/fetch'
import { TEXTS } from '../../ds'
import { memoStyles } from './styles'

import type { Props } from './types'

function Item({ filter, label, name, size, active, handleSet }: Props) {
  const styles = memoStyles()

  const { homeRenderTabs } = systemStore.setting
  const show = homeRenderTabs.includes(label)

  return (
    <Flex.Item>
      <Touchable
        animate
        onPress={() => {
          handleSet(label)

          t('设置.切换', {
            title: '启动页',
            label
          })
        }}
      >
        <Flex style={styles.tab} justify='center' direction='column'>
          <View style={styles.icon}>
            <Iconfont name={name} color={show ? _.colorDesc : _.colorIcon} size={size} />
          </View>
          <SettingText
            role='chip'
            tone={show ? undefined : 'disabled'}
            align='center'
            filter={filter}
          >
            {TEXTS.initialPage[label.toLocaleLowerCase()]}
          </SettingText>
        </Flex>
      </Touchable>
      <Flex style={styles.activeBar} justify='center'>
        {active && <View style={styles.activeLine} />}
      </Flex>
    </Flex.Item>
  )
}

export default observer(Item)
