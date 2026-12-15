/*
 * @Author: czy0729
 * @Date: 2024-07-15 14:56:05
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:17:03
 */
import { observer } from 'mobx-react'
import { HeaderV2Popover } from '@components'
import { _, rakuenStore } from '@stores'
import { appNavigate } from '@utils'
import { useStableFn, useStableValue } from '@utils/hooks'

import type { Props as IconBookmarksProps } from './types'
export type { IconBookmarksProps }

export const IconBookmarks = observer(({ navigation }: IconBookmarksProps) => {
  const data = useStableValue(
    rakuenStore.bookmarks.length ? rakuenStore.bookmarks.map(item => item.title) : ['(空书签)']
  )

  const handleSelect = useStableFn((title: string) => {
    const item = rakuenStore.bookmarks.find(item => item.title === title)
    if (item?.href) {
      appNavigate(item.href, navigation)
    }
  })

  return (
    <HeaderV2Popover
      style={_.mr.xs}
      data={data}
      name='md-bookmark-outline'
      size={20}
      onSelect={handleSelect}
    />
  )
})

export default IconBookmarks
