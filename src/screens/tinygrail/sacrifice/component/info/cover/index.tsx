/*
 * @Author: czy0729
 * @Date: 2024-03-07 05:28:03
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:49:13
 *
 * 圣殿封面，无圣殿封面时回落角色图
 */
import { observer } from 'mobx-react'
import { View } from 'react-native'
import { Text } from '@components'
import { useStore } from '@stores'
import { TempleCover } from '@tinygrail/ui'
import { COVER, memoStyles } from '../styles'

import type { Ctx } from '../../../types'

function Cover() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const cover = $.myTemple.cover || $.icon
  if (!cover) {
    return (
      <View style={styles.cover}>
        <Text style={styles.gold} size={30} align='center' bold>
          {$.name?.slice(0, 1) || '—'}
        </Text>
      </View>
    )
  }

  const { level, refine } = $.myTemple
  const framed = level != null || !!refine
  return (
    <TempleCover
      cover={cover}
      width={styles.cover.width}
      height={COVER.height}
      framed={framed}
      level={level}
      refine={refine}
      radius={styles.cover.borderRadius}
      style={styles.cover}
      event={{
        id: '资产重组.封面图查看',
        data: { monoId: $.monoId }
      }}
    />
  )
}

export default observer(Cover)
