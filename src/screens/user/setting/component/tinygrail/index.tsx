/*
 * @Author: czy0729
 * @Date: 2022-01-19 15:14:57
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-24 21:12:53
 */
import { observer } from 'mobx-react'
import { ActionSheet, Text } from '@components'
import { ItemSetting } from '@_'
import { systemStore } from '@stores'
import { useBoolean } from '@utils/hooks'
import { WEB } from '@constants'
import { getShows } from '../../utils'
import HomeCustom from '../home/home-custom'
import { IconAnimation, IconSparkles, IconTrophy } from '../icons'
import ItemSettingSegmented from '../item-setting-segmented'
import ItemSettingSwitch from '../item-setting-switch'
import AppTinygrail from './app-tinygrail'
import AvatarAlertTinygrailAssets from './avatar-alert-tinygrail-assets'
import TinygrailAvatarRound from './tinygrail-avatar-round'
import TinygrailMode from './tinygrail-mode'
import { FIREWORKS_MODES, TEXTS } from './ds'

import type { Props } from './types'

/** 小圣杯 */
function Tinygrail({ filter, open = false }: Props) {
  const { state, setTrue, setFalse } = useBoolean(open)
  const shows = getShows(filter, TEXTS)

  if (WEB || !shows) return null

  return (
    <>
      <ItemSetting
        icon={<IconTrophy />}
        hd='小圣杯'
        ft={
          systemStore.setting.tinygrail && (
            <Text type='sub' bold>
              已开启
            </Text>
          )
        }
        arrow
        highlight
        filter={filter}
        onPress={setTrue}
      />
      <ActionSheet show={state} title='小圣杯' height={580} onClose={setFalse}>
        {shows.tinygrail && <AppTinygrail filter={filter} />}
        {shows.tinygrailMode && <TinygrailMode filter={filter} />}
        {shows.tinygrailAvatarRound && <TinygrailAvatarRound filter={filter} />}
        {shows.tinygrailRingAnimation && (
          <ItemSettingSwitch
            icon={<IconAnimation />}
            setting='tinygrailRingAnimation'
            filter={filter}
            {...TEXTS.tinygrailRingAnimation}
          />
        )}
        {shows.tinygrailFireworksMode && (
          <ItemSettingSegmented
            icon={<IconSparkles />}
            setting='tinygrailFireworksMode'
            values={FIREWORKS_MODES}
            filter={filter}
            {...TEXTS.tinygrailFireworksMode}
          />
        )}
        {shows.homeCustom && <HomeCustom filter={filter} />}
        {shows.avatarAlertTinygrailAssets && <AvatarAlertTinygrailAssets filter={filter} />}
      </ActionSheet>
    </>
  )
}

export default observer(Tinygrail)
