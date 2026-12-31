/*
 * @Author: czy0729
 * @Date: 2021-07-15 20:23:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 14:12:08
 *
 * 年鉴页面: 2022-2024 年鉴卡片 + 各年入口
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Component, HeaderPlaceholder, Page, ScrollView } from '@components'
import { _ } from '@stores'
import Award2022 from '../index/component/award/award-2022'
import Award2023 from './component/award-2023'
import Award2024 from './component/award-2024'
import Blocks from './component/blocks'
import Years from './component/years'
import Header from './header'
import { memoStyles } from './styles'

/** 年鉴 */
function Yearbook() {
  const styles = memoStyles()
  const { width, height } = styles.award2022

  return (
    <Component id='screen-yearbook'>
      <Page>
        <HeaderPlaceholder />
        <ScrollView contentContainerStyle={styles.container} scrollToTop>
          <Award2024 width={width} height={height} />
          <View style={_.mt.md}>
            <Award2023 width={width} height={height} />
          </View>
          <View style={_.mt.md}>
            <Award2022 width={width} height={height} />
          </View>
          <Blocks />
          <Years />
        </ScrollView>
      </Page>
      <Header />
    </Component>
  )
}

export default observer(Yearbook)
