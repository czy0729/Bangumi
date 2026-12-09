/*
 * @Author: czy0729
 * @Date: 2019-05-01 20:14:08
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 00:00:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Divider, Expand, HeaderPlaceholder } from '@components'
import { useStore } from '@stores'
import Author from './author'
import Content from './content'
import DeleteTips from './delete-tips'
import Ep from './ep'
import GroupInfo from './group-info'
import Recommend from './recommend'
import SectionTitle from './section-title'
import Title from './title'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function Top() {
  const { $ } = useStore<Ctx>()

  const styles = memoStyles()

  return (
    <>
      <HeaderPlaceholder />
      <View style={styles.top}>
        <Title />
        <GroupInfo />
        {$.topicId.includes('group/') && <Author />}
        {$.state.filterPost ? (
          <Expand ratio={1.28}>
            <Content />
          </Expand>
        ) : (
          <Content />
        )}
        <DeleteTips />
        <Recommend />
      </View>
      <Divider />
      <Ep />
      <SectionTitle />
    </>
  )
}

export default observer(Top)
