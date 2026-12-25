/*
 * @Author: czy0729
 * @Date: 2024-03-10 03:40:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 06:30:00
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { HeaderV2 } from '@components'
import { _, useStore } from '@stores'
import { GrailHeaderIcon } from '@tinygrail/ui'
import { HM } from './ds'

import type { Ctx } from '../types'

function Header() {
  const { $ } = useStore<Ctx>()
  const { onToggleLogs } = $

  const headerRight = useCallback(
    () => <GrailHeaderIcon name='md-menu-open' last onPress={onToggleLogs} />,
    [onToggleLogs]
  )

  return (
    <HeaderV2
      title='通天塔'
      backgroundStyle={_.container.tinygrail}
      hm={HM}
      headerRight={headerRight}
    />
  )
}

export default observer(Header)
