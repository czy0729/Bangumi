/*
 * @Author: czy0729
 * @Date: 2021-01-17 01:25:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 02:14:31
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Link, Text } from '@components'
import { useStore } from '@stores'
import styles from './styles'

import type { Ctx } from '../../types'

function IconStaff() {
  const { $ } = useStore<Ctx>()

  const getParams = useCallback(() => ({ subjectId: $.subjectId, name: $.cn }), [$])
  const getEventData = useCallback(
    () => ({ to: 'Persons', from: '制作人员', subjectId: $.subjectId }),
    [$]
  )

  if (!$.showStaff[0]) return null

  return (
    <Link
      style={styles.touch}
      path='Persons'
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

export default observer(IconStaff)
