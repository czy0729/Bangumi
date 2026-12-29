/*
 * @Author: czy0729
 * @Date: 2024-11-04 17:57:17
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 02:12:00
 *
 * 面板底部关闭入口
 */
import { observer } from 'mobx-react'
import { IOS } from '@constants'
import { Flex } from '../../flex'
import { SafeAreaBottom } from '../../safe-area-bottom'
import { Text } from '../../text'
import { Touchable } from '../../touchable'
import { memoStyles } from './styles'

import type { Props } from '../types'

function BtnClose({ onClose, closeColors }: Pick<Props, 'onClose' | 'closeColors'>) {
  const styles = memoStyles()

  return (
    <Touchable
      style={closeColors ? { backgroundColor: closeColors.backgroundColor } : styles.close}
      accessibilityRole='button'
      accessibilityLabel='收起'
      onPress={onClose}
    >
      <SafeAreaBottom
        style={IOS ? styles.btnContainer : undefined}
        type={IOS ? 'height' : 'paddingBottom'}
      >
        <Flex style={styles.btn} justify='center'>
          <Text size={15} bold type='sub' style={closeColors && { color: closeColors.color }}>
            收起
          </Text>
        </Flex>
      </SafeAreaBottom>
    </Touchable>
  )
}

export default observer(BtnClose)
