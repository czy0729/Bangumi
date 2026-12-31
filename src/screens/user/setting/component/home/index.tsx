/*
 * @Author: czy0729
 * @Date: 2022-01-22 15:04:07
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-24 17:31:26
 */
import { observer } from 'mobx-react'
import { ActionSheet, SettingCollapse } from '@components'
import { ItemSetting } from '@_'
import { systemStore, userStore } from '@stores'
import { useBoolean } from '@utils/hooks'
import { MODEL_SETTING_HOME_LAYOUT, MODEL_SETTING_HOME_SORTING, WEB } from '@constants'
import { getShows } from '../../utils'
import { IconStar } from '../icons'
import HomeAnimeInfoInline from './home-anime-info-inline'
import HomeCountView from './home-count-view'
import HomeCustom from './home-custom'
import HomeEpStartAtLast from './home-ep-start-at-last'
import HomeFilter from './home-filter'
import HomeGridCoverLayout from './home-grid-cover-layout'
import HomeGridEpAutoAdjust from './home-grid-ep-auto-adjust'
import HomeEpRepliedDot from './home-ep-replied-dot'
import HomeGridTitle from './home-grid-title'
import HomeHeatMap from './home-heat-map'
import HomeICS from './home-ics'
import HomeLayout from './home-layout'
import HomeListCompact from './home-list-compact'
import HomeListLimit from './home-list-limit'
import HomeOnair from './home-onair'
import HomeOrigin from './home-origin'
import HomeSortSink from './home-sort-sink'
import HomeSorting from './home-sorting'
import HomeTabs from './home-tabs'
import { TEXTS } from './ds'

import type { WithFilterProps } from '../../types'

/** 进度 */
function Home({ filter }: WithFilterProps) {
  const { state, setTrue, setFalse } = useBoolean(false)
  const shows = getShows(filter, TEXTS)

  if (WEB || !shows) return null

  const isList = systemStore.setting.homeLayout === MODEL_SETTING_HOME_LAYOUT.getValue('列表')
  const showSortSink =
    systemStore.setting.homeSorting !== MODEL_SETTING_HOME_SORTING.getValue('网页')

  return (
    <>
      <ItemSetting
        icon={<IconStar />}
        hd='进度'
        arrow
        highlight
        filter={filter}
        onPress={setTrue}
      />
      <ActionSheet size={filter ? 'auto' : 'large'} show={state} title='进度' onClose={setFalse}>
        {shows.homeCustom && <HomeCustom filter={filter} />}
        <HomeTabs filter={filter} />
        {shows.homeListLimit && <HomeListLimit filter={filter} />}
        {shows.homeLayout && <HomeLayout filter={filter} />}
        <SettingCollapse expanded>
          {isList ? (
            <>
              {shows.homeAnimeInfoInline && <HomeAnimeInfoInline filter={filter} />}
              {shows.homeListCompact && <HomeListCompact filter={filter} />}
            </>
          ) : (
            <>
              {shows.homeGridCoverLayout && <HomeGridCoverLayout filter={filter} />}
              {shows.homeGridTitle && <HomeGridTitle filter={filter} />}
              {shows.homeGridEpAutoAdjust && <HomeGridEpAutoAdjust filter={filter} />}
            </>
          )}
        </SettingCollapse>
        {shows.homeHeatMap && <HomeHeatMap filter={filter} />}
        {shows.homeEpRepliedDot && <HomeEpRepliedDot filter={filter} />}
        {shows.homeSorting && <HomeSorting filter={filter} />}
        {shows.homeSortSink && (
          <SettingCollapse expanded={showSortSink}>
            <HomeSortSink filter={filter} />
          </SettingCollapse>
        )}
        {shows.homeCountView && <HomeCountView filter={filter} />}
        {shows.homeOrigin && !userStore.isLimit && <HomeOrigin filter={filter} />}
        {shows.homeOnAir && <HomeOnair filter={filter} />}
        {shows.homeEpStartAtLastWathed && <HomeEpStartAtLast filter={filter} />}
        {/* {shows.showGame && <HomeShowGame filter={filter} />} */}
        {shows.homeFilter && <HomeFilter filter={filter} />}
        {shows.homeICS && <HomeICS filter={filter} />}
      </ActionSheet>
    </>
  )
}

export default observer(Home)
