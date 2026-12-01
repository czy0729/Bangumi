/*
 * @Author: czy0729
 * @Date: 2019-03-23 04:30:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:00:00
 *
 * 条目头部信息入口 (封面 / 标题 / 年份 / 时长)
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Component } from '@components'
import { _, useStore } from '@stores'
import { stl } from '@utils'
import Cover from '../cover'
import Series from '../series'
import { useCopyTitle, useHeadData, useHeadRef } from './hooks'
import Meta from './meta'
import Release from './release'
import Title from './title'
import { COMPONENT } from './ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'
import type { Props } from './types'

/** 条目头部信息 */
function Head({ onBlockRef }: Props) {
  const { $ } = useStore<Ctx>(COMPONENT)
  const blockRef = useHeadRef(onBlockRef)
  const handleCopyTitle = useCopyTitle(Number($.subject.id || $.subjectId))
  const {
    statusBarHeight,
    hideScore,
    pinnedGameDuration,
    year,
    gameDuration,
    top,
    bottom,
    topsString,
    size,
    topSize,
    showRelease,
    showSubtitle
  } = useHeadData($)
  const styles = memoStyles()

  const leftOffset = $.imageWidth + _.wind + _.device(12, 20)

  return (
    <Component id='screen-subject-head'>
      <View
        ref={blockRef}
        style={{
          paddingTop: _.r(statusBarHeight) + _.device(_.ios(2, 16), 24),
          marginTop: _.ios(_.r(statusBarHeight) + 48, -80)
        }}
      >
        {showRelease && <Release release={$.release} leftOffset={leftOffset} />}
        <View style={styles.topLine} />
        <View
          style={stl(styles.content, {
            minHeight: $.imageHeight - _.r(20),
            paddingLeft: leftOffset
          })}
        >
          <View style={{ minHeight: $.imageHeight - _.r(68) }}>
            <Title
              top={top}
              bottom={bottom}
              topsString={topsString}
              year={year}
              size={size}
              topSize={topSize}
              hasSeries={$.hasSeries}
              showSubtitle={showSubtitle}
              onCopy={handleCopyTitle}
            />
            <Series size={size} />
          </View>
          <Meta
            hideScore={hideScore}
            score={$.rating?.score ?? ''}
            duration={$.duration || ''}
            musicDuration={$.musicDuration || ''}
            gameDuration={gameDuration}
            pinnedGameDuration={pinnedGameDuration}
            nsfw={$.nsfw}
          />
        </View>
        <Cover />
      </View>
    </Component>
  )
}

export default observer(Head)
