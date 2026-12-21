/*
 * @Author: czy0729
 * @Date: 2026-12-20 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 资产重组单页概览与折叠操作区
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { LinearGradient } from '@components'
import { _, useStore } from '@stores'
import { useMount, useStableFn } from '@utils/hooks'
import TinygrailScrollView from '@tinygrail/_/scroll-view'
import { Details, GrailSectionNav } from '@tinygrail/ui'
import { SECTIONS } from '../../ds'
import AuctionList from '../auction-list'
import Info from '../info'
import { TOOLS } from './ds'
import { useAnchors, useSummary } from './hooks'
import ToolHeader from './tool-header'
import { headerGradient, memoStyles } from './styles'

import type { Ctx } from '../../types'
import type { ToolTitle } from './types'

function Feature() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const { current, connect, locate, measure, onScroll, onScrollBeginDrag, onMomentumScrollEnd } =
    useAnchors()
  const { summaries } = useSummary()
  const toggleTool = useStableFn((title: ToolTitle) => {
    const tool = TOOLS.find(item => item.title === title)
    if (tool) tool.toggle($)
  })
  useMount(() => {
    $.fetchQueueUnique([$.fetchCharaTemple, $.fetchUsers, $.fetchCharaPool])
  })
  return (
    <>
      <GrailSectionNav
        sections={SECTIONS}
        current={current}
        dividerBefore={['献祭', '固定资产']}
        onSelect={section => {
          const tool = TOOLS.find(item => item.title === section)
          const opening = !!tool && !tool.expanded($)
          locate(section, opening)
          if (tool && opening) tool.toggle($)
        }}
      />
      <TinygrailScrollView
        forwardRef={connect}
        style={styles.scroll}
        contentContainerStyle={_.container.bottom}
        onRefresh={$.refreshAll}
        onScroll={onScroll}
        onScrollBeginDrag={onScrollBeginDrag}
        onMomentumScrollEnd={onMomentumScrollEnd}
      >
        <View style={styles.section}>
          <Info />
        </View>
        {TOOLS.map(tool => {
          const { title, Panel } = tool
          const expanded = tool.expanded($)
          return (
            <View key={title} style={styles.section} onLayout={event => measure(title, event)}>
              <View style={styles.card}>
                <LinearGradient {...headerGradient(expanded)}>
                  <ToolHeader
                    title={title}
                    summary={summaries[title]}
                    expanded={expanded}
                    onPress={toggleTool}
                  />
                </LinearGradient>
                {expanded && (
                  <View style={styles.panel}>
                    <Panel />
                    {title === '竞拍' && (
                      <Details title='上周竞拍公示'>
                        <AuctionList />
                      </Details>
                    )}
                  </View>
                )}
              </View>
            </View>
          )
        })}
      </TinygrailScrollView>
    </>
  )
}

export default observer(Feature)
