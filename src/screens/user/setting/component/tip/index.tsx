/*
 * @Author: czy0729
 * @Date: 2022-01-22 16:17:33
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:31:27
 */
import { observer } from 'mobx-react'
import { Flex } from '@components'
import { SettingText } from '@_'
import { memoStyles } from './styles'

import type { PropsWithChildren } from 'react'

function Tip({ children }: PropsWithChildren<{}>) {
  const styles = memoStyles()

  return (
    <Flex style={styles.tip}>
      <Flex.Item>
        <SettingText role='subheading'>{children}</SettingText>
      </Flex.Item>
    </Flex>
  )
}

export default observer(Tip)
