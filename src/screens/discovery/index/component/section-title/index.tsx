/*
 * @Author: czy0729
 * @Date: 2020-11-19 11:05:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-21 21:22:05
 */
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text, Touchable } from '@components'
import { SectionTitle as SectionTitleComp } from '@_'
import { _ } from '@stores'
import { t } from '@utils/fetch'
import { useNavigation, useStableFn } from '@utils/hooks'
import { memoStyles } from './styles'

import type { Props } from './types'

function SectionTitle({ title, type }: Props) {
  const navigation = useNavigation()

  const styles = memoStyles()

  const handlePress = useStableFn(() => {
    navigation.push('Channel', {
      type
    })

    t('发现.跳转', {
      to: 'Channel',
      title,
      from: 'SectionTitle'
    })
  })

  return (
    <SectionTitleComp
      style={styles.section}
      right={
        <Touchable style={styles.touch} onPress={handlePress}>
          <Flex>
            <Text>　　</Text>
            <Iconfont name='md-navigate-next' color={_.colorTitle} />
          </Flex>
        </Touchable>
      }
    >
      {title}
    </SectionTitleComp>
  )
}

export default observer(SectionTitle)
