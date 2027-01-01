/*
 * @Author: czy0729
 * @Date: 2023-12-26 07:20:17
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-21 20:34:26
 */
import { observer } from 'mobx-react'
import { Flex, Squircle, Text, Touchable } from '@components'
import { _ } from '@stores'
import { t } from '@utils/fetch'
import { useNavigation, useStableFn } from '@utils/hooks'
import { BANNER_RADIUS } from '../styles'
import { memoStyles } from './styles'

function More() {
  const navigation = useNavigation()

  const styles = memoStyles()
  const { width, height } = styles.more

  const handlePress = useStableFn(() => {
    navigation.push('Yearbook')

    t('发现.跳转', {
      to: 'Yearbook',
      from: 'Award'
    })
  })

  return (
    <Touchable style={_.container.touch} animate onPress={handlePress}>
      <Squircle width={width} height={height} radius={BANNER_RADIUS} exactRadius>
        <Flex style={styles.more} justify='center' direction='column'>
          <Text type='__plain__' size={18} bold>
            更多
          </Text>
          <Text type='__plain__' size={18} bold>
            年鉴
          </Text>
        </Flex>
      </Squircle>
    </Touchable>
  )
}

export default observer(More)
