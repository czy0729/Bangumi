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
import { info } from '@utils'
import { t } from '@utils/fetch'
import { TEXTS } from '../../ds'
import { memoStyles } from './styles'

import type { Props } from './types'

function Item({ filter, label, name, size, show, handleSet }: Props) {
  const styles = memoStyles()

  return (
    <Flex.Item>
      <Touchable
        animate
        onPress={() => {
          if (label === 'Home') {
            info('进度暂不允许关闭')
            return
          }

          if (label === 'User') {
            info('时光机暂不允许关闭')
            return
          }

          handleSet(systemStore.calcHomeRenderTabs(label))

          t('设置.切换', {
            title: '首页功能块',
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
            {TEXTS.blocks[label.toLocaleLowerCase()]}
          </SettingText>
          {!show && <View style={styles.disabledLine} />}
        </Flex>
      </Touchable>
    </Flex.Item>
  )
}

export default observer(Item)
