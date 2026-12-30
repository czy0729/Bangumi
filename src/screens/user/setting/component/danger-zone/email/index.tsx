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
import { IconMail } from '../../icons'
import { TEXTS } from '../ds'

import type { WithFilterProps } from '../../../types'

/** 邮箱 */
function Email({ filter }: WithFilterProps) {
  return (
    <ItemSetting
      icon={<IconMail />}
      arrow
      arrowIcon='md-open-in-new'
      highlight
      filter={filter}
      onPress={() => {
        open(`${HOST}/settings/email`)
      }}
      {...TEXTS.email}
    />
  )
}

export default observer(Email)
