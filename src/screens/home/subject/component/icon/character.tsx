/*
 * @Author: czy0729
 * @Date: 2021-01-16 20:00:30
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 02:14:27
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Link, Text } from '@components'
import { useStore } from '@stores'
import styles from './styles'

import type { Ctx } from '../../types'

function IconCharacter() {
  const { $ } = useStore<Ctx>()

  const getParams = useCallback(() => ({ subjectId: $.subjectId, name: $.cn }), [$])
  const getEventData = useCallback(
    () => ({ to: 'Characters', from: '角色', subjectId: $.subjectId }),
    [$]
  )

  if (!$.showCharacter[0]) return null

  return (
    <Link
      style={styles.touch}
      path='Characters'
      getParams={getParams}
      eventId='条目.跳转'
      getEventData={getEventData}
    >
      <Flex>
        <Text type='sub'>更多</Text>
        <Iconfont name='md-navigate-next' />
      </Flex>
    </Link>
  )
}

export default observer(IconCharacter)
