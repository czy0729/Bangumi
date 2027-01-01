/*
 * @Author: czy0729
 * @Date: 2025-08-26 01:07:02
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 12:00:00
 */
import { observer } from 'mobx-react'
import { Heatmap } from '@components'
import { ItemSettingBlock } from '@_'
import { t } from '@utils/fetch'
import { TEXT_MENU_LIST_FOOTER_REFRESH, TEXT_MENU_LIST_PAGINATION } from '@constants'
import { IconPagination } from '@screens/user/setting/component/icons'
import { TEXTS } from '../ds'
import { useAsyncSwitchSetting } from '@screens/user/setting/hooks'
import { getYuqueThumbs } from '@screens/user/setting/utils'

import type { WithFilterProps } from '@screens/user/setting/types'

type Props = WithFilterProps<{
  checked?: boolean
  onChange?: (value: boolean) => void
}>

const THUMB = getYuqueThumbs([
  '0/2025/png/386799/1756143357219-f163ddf8-8a80-4498-b7d4-d5c07537364b.png',
  '0/2025/png/386799/1756143376981-d5c3a099-8c23-48ca-ae4b-d6d8cd8eb4b4.png',
  '0/2025/png/386799/1756143791214-c9bb4c83-9706-4f46-8c6a-42f0c2e98bab.png'
])

/** 列表分页 */
function UserPagination({ filter, checked, onChange }: Props) {
  const { value, handleSwitch } = useAsyncSwitchSetting('userPagination')
  const { hd } = TEXTS.userPagination
  const current = checked ?? value

  const handleChange = (next: boolean) => {
    if (next === current) return

    if (onChange) {
      onChange(next)
      return
    }

    handleSwitch(next)

    t('设置.切换', {
      title: hd,
      checked: next
    })
  }

  return (
    <ItemSettingBlock
      icon={<IconPagination />}
      filter={filter}
      thumb={THUMB}
      title={hd}
      information={TEXTS.userPagination.information}
    >
      <ItemSettingBlock.Item
        preview='pagination'
        title={TEXT_MENU_LIST_PAGINATION}
        active={current}
        onPress={() => handleChange(true)}
      />
      <ItemSettingBlock.Item
        preview='continuous'
        title={TEXT_MENU_LIST_FOOTER_REFRESH}
        active={!current}
        onPress={() => handleChange(false)}
      />
      <Heatmap id='设置.切换' title={hd} />
    </ItemSettingBlock>
  )
}

export default observer(UserPagination)
