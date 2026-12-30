/*
 * @Author: czy0729
 * @Date: 2026-06-03 15:36:01
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:33:44
 */
import { observer } from 'mobx-react'
import { ItemSetting } from '@_'
import { open } from '@utils'
import { HOST } from '@constants'
import { IconEye } from '../../icons'
import { TEXTS } from '../ds'

import type { WithFilterProps } from '../../../types'

/** 受限内容 */
function ShowNSFWSubject({ filter }: WithFilterProps) {
  return (
    <ItemSetting
      icon={<IconEye />}
      arrow
      arrowIcon='md-open-in-new'
      highlight
      filter={filter}
      onPress={() => {
        open(`${HOST}/settings`)
      }}
      {...TEXTS.showNSFWSubject}
    />
  )
}

export default observer(ShowNSFWSubject)
