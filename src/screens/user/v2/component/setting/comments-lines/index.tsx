/*
 * @Author: czy0729
 * @Date: 2026-04-25 22:04:22
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:28:59
 */
import { observer } from 'mobx-react'
import { Heatmap } from '@components'
import { ItemSetting, ItemSettingSegmented } from '@_'
import { t } from '@utils/fetch'
import { MODEL_USER_COMMENTS_LINES } from '@constants'
import { IconList } from '@screens/user/setting/component/icons'
import { TEXTS } from '../ds'
import { useAsyncSetSetting } from '@screens/user/setting/hooks'
import { DATA } from './ds'

import type { WithFilterProps } from '@screens/user/setting/types'

/** 评论默认展示行数 */
function UserCommentsLines({ filter }: WithFilterProps) {
  const { value, handleSet } = useAsyncSetSetting('userCommentsLines')

  const { hd } = TEXTS.userCommentsLines

  return (
    <ItemSetting
      icon={<IconList />}
      ft={
        <ItemSettingSegmented
          values={DATA}
          selectedIndex={DATA.findIndex(item => item === MODEL_USER_COMMENTS_LINES.getLabel(value))}
          onValueChange={label => {
            handleSet(MODEL_USER_COMMENTS_LINES.getValue(label))

            t('设置.切换', {
              title: hd,
              label
            })
          }}
        />
      }
      filter={filter}
      {...TEXTS.userCommentsLines}
    >
      <Heatmap id='设置.切换' title={hd} />
    </ItemSetting>
  )
}

export default observer(UserCommentsLines)
