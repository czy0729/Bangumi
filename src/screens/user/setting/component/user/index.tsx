/*
 * @Author: czy0729
 * @Date: 2022-01-22 16:01:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 12:00:00
 */
import { observer } from 'mobx-react'
import { ActionSheet } from '@components'
import { ItemSetting } from '@_'
import { useBoolean } from '@utils/hooks'
import { WEB } from '@constants'
import { TEXTS, UserSettings } from '@screens/user/v2/component/setting'
import { getShows } from '../../utils'
import { IconUser } from '../icons'

import type { WithFilterProps } from '../../types'

/** 时光机 */
function User({ filter, open = false }: WithFilterProps<{ open: boolean }>) {
  const { state, setTrue, setFalse } = useBoolean(open)
  const shows = getShows(filter, TEXTS)

  if (WEB || !shows) return null

  const { hd } = TEXTS.user

  return (
    <>
      <ItemSetting icon={<IconUser />} hd={hd} arrow highlight filter={filter} onPress={setTrue} />
      <ActionSheet size='large' show={state} title={hd} onClose={setFalse}>
        <UserSettings filter={filter} />
      </ActionSheet>
    </>
  )
}

export default observer(User)
