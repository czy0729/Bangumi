/*
 * @Author: czy0729
 * @Date: 2026-05-05 22:47:42
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:33:44
 */
import { observer } from 'mobx-react'
import { ItemSetting } from '@_'
import { open } from '@utils'
import { HOST } from '@constants'
import { IconLink } from '../../icons'
import { TEXTS } from '../ds'

import type { WithFilterProps } from '../../../types'

/** 网络服务 */
function NetworkServices({ filter }: WithFilterProps) {
  return (
    <ItemSetting
      icon={<IconLink />}
      arrow
      arrowIcon='md-open-in-new'
      highlight
      filter={filter}
      onPress={() => {
        open(`${HOST}/settings/network_services`)
      }}
      {...TEXTS.networdServices}
    />
  )
}

export default observer(NetworkServices)
