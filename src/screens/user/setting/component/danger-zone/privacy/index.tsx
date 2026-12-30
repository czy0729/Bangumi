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
import { IconEyeLock } from '../../icons'
import { TEXTS } from '../ds'

import type { WithFilterProps } from '../../../types'

/** 隐私 */
function Privacy({ filter }: WithFilterProps) {
  return (
    <ItemSetting
      icon={<IconEyeLock />}
      arrow
      arrowIcon='md-open-in-new'
      highlight
      filter={filter}
      onPress={() => {
        open(`${HOST}/settings/privacy`)
      }}
      {...TEXTS.privacy}
    />
  )
}

export default observer(Privacy)
