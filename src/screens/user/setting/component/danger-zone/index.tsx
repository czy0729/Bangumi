/*
 * @Author: czy0729
 * @Date: 2022-01-22 18:08:53
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:31:27
 */
import { observer } from 'mobx-react'
import { ActionSheet, Heatmap } from '@components'
import { ItemSetting, SettingText } from '@_'
import { _ } from '@stores'
import { useBoolean } from '@utils/hooks'
import { WEB } from '@constants'
import { IconShield } from '../icons'
import { getShows } from '../../utils'
import Email from './email'
import Logout from './logout'
import NetworkServices from './network-services'
import Password from './password'
import Privacy from './privacy'
import Settings from './settings'
import ShowNSFWSubject from './show-nsfw-subject'
import { TEXTS } from './ds'

import type { WithFilterProps } from '../../types'

/** 谨慎操作 */
function DangerZone({ filter }: WithFilterProps) {
  const { state, setTrue, setFalse } = useBoolean(false)
  const shows = getShows(filter, TEXTS)

  if (WEB || !shows) return null

  return (
    <>
      <ItemSetting
        icon={<IconShield color={_.colorDanger} />}
        arrow
        highlight
        filter={filter}
        onPress={setTrue}
        {...TEXTS.dangerZone}
        hd={
          <SettingText role='heading' tone='danger' filter={filter}>
            {TEXTS.dangerZone.hd}
          </SettingText>
        }
      >
        <Heatmap id='设置.退出登陆' />
      </ItemSetting>
      <ActionSheet
        size={filter ? 'auto' : 'large'}
        show={state}
        title={TEXTS.dangerZone.hd}
        onClose={setFalse}
      >
        {shows.settings && <Settings filter={filter} />}
        {shows.networdServices && <NetworkServices filter={filter} />}
        {shows.showNSFWSubject && <ShowNSFWSubject filter={filter} />}
        {shows.privacy && <Privacy filter={filter} />}
        {shows.password && <Password filter={filter} />}
        {shows.email && <Email filter={filter} />}

        {/* 危险操作固定放最下方 */}
        {shows.logout && <Logout filter={filter} setFalse={setFalse} />}
      </ActionSheet>
    </>
  )
}

export default observer(DangerZone)
