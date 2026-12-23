/*
 * @Author: czy0729
 * @Date: 2025-01-16 16:21:22
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 10:00:00
 */
import { observer } from 'mobx-react'
import { HeaderV2 } from '@components'
import { IconTouchable } from '@_'
import { _, useStore } from '@stores'
import { confirm } from '@utils'

import type { Ctx } from '../types'

function Header() {
  const { $ } = useStore<Ctx>()

  return (
    <HeaderV2
      backgroundStyle={_.container.tinygrail}
      title='我的委托'
      headerTitleAlign='left'
      alias='我的委托'
      hm={$.hm}
      headerRight={() => (
        <IconTouchable
          style={_.mr.xxs}
          name='md-cancel-presentation'
          color={_.colorTinygrailPlain}
          onPress={() => {
            confirm(
              `确定取消 (${$.canCancelCount}) 个 (${$.currentTitle})？`,
              () => $.onBatchCancel(),
              '小圣杯助手'
            )
          }}
        />
      )}
    />
  )
}

export default observer(Header)
