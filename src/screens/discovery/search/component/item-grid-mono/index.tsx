/*
 * @Author: czy0729
 * @Date: 2026-12-14 07:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 15:58:19
 *
 * 搜索人物网格布局条目: 方形头像 + 名称 + 讨论数
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import { Component, Cover, Highlight, Text, Touchable } from '@components'
import { getCoverSrc } from '@components/cover/utils'
import { InView } from '@components/in-view'
import { _, useStore } from '@stores'
import { appNavigate, cnjp, stl } from '@utils'
import { useStableFn } from '@utils/hooks'
import { EVENT } from '../item/ds'
import { ITEM_GRID_MONO_INVIEW_TEXT_HEIGHT } from './ds'

import type { Ctx } from '../../types'
import type { Props } from './types'

function ItemGridMono({
  index,
  id = '',
  name = '',
  nameCn = '',
  cover = '',
  comments = '',
  highlight = '',
  highlightSplit
}: Props) {
  const { $, navigation } = useStore<Ctx>()

  const numColumns = $.numColumns
  const { width, marginLeft } = _.grid(numColumns)
  const inViewStyle = useMemo(
    () => ({
      minWidth: width,
      minHeight: width
    }),
    [width]
  )

  // 网格下 index 为条目序号, 需按列数换算到行
  const y = InView.y(index, width + ITEM_GRID_MONO_INVIEW_TEXT_HEIGHT, 0, numColumns)

  const handlePress = useStableFn(() => {
    appNavigate(
      String(id),
      navigation,
      {
        _jp: name,
        _cn: nameCn,
        _image: getCoverSrc(cover, width)
      },
      EVENT
    )
  })

  const text = cnjp(nameCn, name)

  return (
    <Component
      id='item-search-grid-mono'
      data-key={id}
      style={stl(
        {
          width,
          marginBottom: marginLeft + _.xs,
          marginLeft
        },
        (_.isPad || _.isLandscape) && !(index % numColumns) && _.container.left
      )}
    >
      <Touchable animate onPress={handlePress}>
        <InView style={inViewStyle} y={y}>
          <Cover
            src={cover}
            placeholder={false}
            width={width}
            height={width}
            cdn
            priority={index < numColumns ? 'high' : 'normal'}
            radius
          />
        </InView>

        {highlight ? (
          <Highlight
            style={_.mt.sm}
            size={11}
            lineHeight={13}
            numberOfLines={3}
            bold
            align='center'
            value={highlight}
            split={highlightSplit}
          >
            {text}
          </Highlight>
        ) : (
          <Text style={_.mt.sm} size={11} lineHeight={13} numberOfLines={3} bold align='center'>
            {text}
          </Text>
        )}

        {!!comments && (
          <Text style={_.mt.xs} size={10} lineHeight={12} type='main' bold align='center'>
            {comments}
          </Text>
        )}
      </Touchable>
    </Component>
  )
}

export default observer(ItemGridMono)
