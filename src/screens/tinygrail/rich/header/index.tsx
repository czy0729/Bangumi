/*
 * @Author: czy0729
 * @Date: 2024-03-11 10:49:06
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 23:50:00
 *
 * 番市首富页头
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import { feedback } from '@utils'
import { t } from '@utils/fetch'
import { useNavigation } from '@utils/hooks'
import TinygrailHeader from '@tinygrail/_/header'
import { GrailHeaderIcon } from '@tinygrail/ui'
import { HM } from './ds'

import type { Ctx } from '../types'

function Header() {
  const { $ } = useStore<Ctx>()
  const navigation = useNavigation()
  const handleLocate = useCallback(() => {
    feedback(true)
    $.locate()
  }, [$])
  const handleHeaderRight = useCallback(
    () => (
      <>
        <GrailHeaderIcon name='md-radio-button-on' onPress={handleLocate} />
        <GrailHeaderIcon
          name='md-insert-chart-outlined'
          last
          onPress={() => {
            t('番市首富.跳转', {
              to: 'TinygrailTreeRich'
            })
            navigation.push('TinygrailTreeRich')
          }}
        />
      </>
    ),
    [handleLocate, navigation]
  )

  return <TinygrailHeader title='番市首富' hm={HM} headerRight={handleHeaderRight} />
}

export default observer(Header)
