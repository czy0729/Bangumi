/*
 * @Author: czy0729
 * @Date: 2026-12-31 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 12:00:00
 *
 * 时光机设置项 (设置页与页内面板共用)
 */
import { observer } from 'mobx-react'
import { Switch } from '@components'
import { ItemSetting, ItemSettingBlock } from '@_'
import { systemStore } from '@stores'
import { feedback } from '@utils'
import { syncS2T } from '@utils/async'
import { t } from '@utils/fetch'
import { TEXT_MENU_GRID, TEXT_MENU_LIST } from '@constants'
import { getShows } from '@screens/user/setting/utils'
import UserCommentsFull from './comments-full'
import UserCommentsLines from './comments-lines'
import { TEXTS } from './ds'
import UserGridNum from './grid-num'
import UserPagination from './pagination'
import UserShowManage from './show-manage'

import type { WithFilterProps } from '@screens/user/setting/types'

type Props = WithFilterProps<{
  list?: boolean
  showYear?: boolean
  pagination?: boolean
  onListChange?: (value: boolean) => void
  onShowYearChange?: (value: boolean) => void
  onPaginationChange?: (value: boolean) => void
}>

function UserSettings({
  filter,
  list,
  showYear,
  pagination,
  onListChange,
  onShowYearChange,
  onPaginationChange
}: Props) {
  const shows = getShows(filter, TEXTS)
  if (!shows) return null

  const currentList = list ?? systemStore.setting.userList
  const currentShowYear = showYear ?? systemStore.setting.userShowYear

  const handleList = (next: boolean) => {
    if (next === currentList) return

    if (onListChange) {
      onListChange(next)
      return
    }

    feedback(true)
    systemStore.switchSetting('userList')
    t('我的.布局选择', { list: next })
  }

  const handleShowYear = (next: boolean) => {
    if (next === currentShowYear) return

    if (onShowYearChange) {
      onShowYearChange(next)
      return
    }

    feedback(true)
    systemStore.switchSetting('userShowYear')
  }

  return (
    <>
      {shows.userLayout && (
        <ItemSettingBlock title={TEXTS.userLayout.hd}>
          <ItemSettingBlock.Item
            preview='list'
            title={TEXT_MENU_LIST}
            active={currentList}
            onPress={() => handleList(true)}
          />
          <ItemSettingBlock.Item
            preview='grid'
            title={TEXT_MENU_GRID}
            active={!currentList}
            onPress={() => handleList(false)}
          />
        </ItemSettingBlock>
      )}
      {shows.userPagination && (
        <UserPagination filter={filter} checked={pagination} onChange={onPaginationChange} />
      )}
      {(!currentList || !!filter) && shows.userShowYear && (
        <ItemSetting
          switchRow
          filter={filter}
          hd={TEXTS.userShowYear.hd}
          ft={
            <Switch
              testID='user.showYear'
              accessibilityLabel={syncS2T(TEXTS.userShowYear.hd)}
              checked={currentShowYear}
              onChange={handleShowYear}
            />
          }
        />
      )}
      {shows.userGridNum && <UserGridNum filter={filter} />}
      {shows.userShowManage && <UserShowManage filter={filter} />}
      {shows.userCommentsFull && <UserCommentsFull filter={filter} />}
      {shows.userCommentsLines && <UserCommentsLines filter={filter} />}
    </>
  )
}

export default observer(UserSettings)
