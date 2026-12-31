/*
 * @Author: czy0729
 * @Date: 2022-01-20 11:42:01
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-13 22:00:00
 */
import { useCallback, useRef } from 'react'
import { observer } from 'mobx-react'
import { ActionSheet, Heatmap, SettingCollapse } from '@components'
import { ItemSetting } from '@_'
import { systemStore } from '@stores'
import { useBoolean } from '@utils/hooks'
import { getShows } from '../../utils'
import { IconLanguages } from '../icons'
import CnFirst from '../ui/cn-first'
import AppKatakana from './app-katakana'
import TranslateEngine from './translate-engine'
import { TEXTS } from './ds'

import type { ScrollTo } from '@components'
import type { WithFilterProps } from '../../types'

/** 翻译 (翻译引擎、片假名终结者) */
function Katakana({ filter }: WithFilterProps) {
  const { state, setTrue, setFalse } = useBoolean(false)
  const shows = getShows(filter, TEXTS)

  const scrollToRef = useRef<ScrollTo>(null)

  const handleForwardRef = useCallback((scrollTo: ScrollTo) => {
    scrollToRef.current = scrollTo
  }, [])
  const handleScrollIntoViewIfNeeded = useCallback((y: number) => {
    if (typeof scrollToRef.current === 'function') {
      scrollToRef.current({
        x: 0,
        y,
        animated: true
      })
    }
  }, [])

  if (!shows) return null

  return (
    <>
      <ItemSetting
        icon={<IconLanguages />}
        arrow
        highlight
        filter={filter}
        onPress={setTrue}
        {...TEXTS.other}
      >
        <Heatmap id='设置.切换' title='片假名终结者' />
      </ItemSetting>
      <ActionSheet
        size={filter ? 'auto' : 'large'}
        forwardRef={handleForwardRef}
        show={state}
        title={TEXTS.other.hd}
        onClose={setFalse}
      >
        {shows.engine && (
          <TranslateEngine
            filter={filter}
            onScrollIntoViewIfNeeded={handleScrollIntoViewIfNeeded}
          />
        )}
        {shows.katakana && <AppKatakana filter={filter} />}
        {shows.cnFirst && (
          <SettingCollapse expanded={systemStore.setting.katakana}>
            <CnFirst filter={filter} sub />
          </SettingCollapse>
        )}
      </ActionSheet>
    </>
  )
}

export default observer(Katakana)
