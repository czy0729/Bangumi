/*
 * @Author: czy0729
 * @Date: 2021-12-25 05:18:46
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-05-06 00:23:27
 */
import { observer } from 'mobx-react'
import { ActionSheet, SettingCollapse } from '@components'
import { ItemSetting } from '@_'
import { systemStore } from '@stores'
import { useBoolean } from '@utils/hooks'
import { IOS, IS_BEFORE_ANDROID_10, WEB } from '@constants'
import { IconPalette } from '../icons'
import { getShows } from '../../utils'
import AndroidBlur from './android-blur'
import AndroidBlurLayout from './android-blur-layout'
import AppTheme from './app-theme'
import AutoColorScheme from './auto-color-scheme'
import LogoToggleTheme from './logo-toggle-theme'
import { TEXTS } from './ds'

import type { WithFilterProps } from '../../types'

/** 主题 */
function Theme({ filter }: WithFilterProps) {
  const { state, setTrue, setFalse } = useBoolean(false)
  const shows = getShows(filter, TEXTS)

  if (!shows) return null

  return (
    <>
      <ItemSetting
        icon={<IconPalette />}
        arrow
        highlight
        filter={filter}
        onPress={setTrue}
        {...TEXTS.theme}
      />
      <ActionSheet
        size={filter ? 'auto' : 'large'}
        show={state}
        title={TEXTS.theme.hd}
        onClose={setFalse}
      >
        {shows.theme && <AppTheme filter={filter} />}
        {!WEB && shows.logoToggleTheme && <LogoToggleTheme filter={filter} />}
        {!WEB && !IS_BEFORE_ANDROID_10 && shows.autoColorScheme && (
          <AutoColorScheme filter={filter} />
        )}
        {!IOS && !IS_BEFORE_ANDROID_10 && (
          <>
            {shows.androidBlur && <AndroidBlur filter={filter} />}
            <SettingCollapse expanded={systemStore.setting.androidBlur}>
              <AndroidBlurLayout shows={shows} filter={filter} />
            </SettingCollapse>
          </>
        )}
      </ActionSheet>
    </>
  )
}

export default observer(Theme)
