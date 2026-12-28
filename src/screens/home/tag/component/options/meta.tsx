/*
 * @Author: czy0729
 * @Date: 2024-10-18 03:24:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 22:00:00
 *
 * 公共标签切换
 */
import { Pressable } from 'react-native'
import { observer } from 'mobx-react'
import { Divider, Flex, Heatmap, Text, Touchable } from '@components'
import { ItemSetting } from '@_'
import { _ } from '@stores'
import { stl } from '@utils'
import useStableFn from '@utils/hooks/useStableFn'
import { DATA_META } from '@constants'
import { LABEL_SIZE, memoStyles } from './styles'

import type { Ctx } from '../../types'

function Meta({ $ }: Pick<Ctx, '$'>) {
  const handleUser = useStableFn(() => $.setOption('meta', false))
  const handlePublic = useStableFn(() => $.setOption('meta', true))
  const meta = $.pendingOptions.get()?.meta ?? $.state.meta
  if (!meta && !$.state.meta && !$.tag.meta) return null

  const styles = memoStyles()
  return (
    <>
      <ItemSetting
        hd='标签类型'
        ft={
          meta && (
            <Touchable hitSlop={12} accessibilityRole='button' onPress={handleUser}>
              <Text type='main' size={LABEL_SIZE}>
                重置
              </Text>
            </Touchable>
          )
        }
      />
      <Flex style={styles.chips}>
        {DATA_META.map(label => {
          const isPublic = label === '公共标签'
          const active = meta === isPublic
          return (
            <Pressable
              key={label}
              style={stl(styles.chip, active && styles.selected)}
              hitSlop={_.sm / 2}
              accessibilityRole='radio'
              accessibilityState={{ checked: active }}
              onPress={isPublic ? handlePublic : handleUser}
            >
              <Text type={active ? 'main' : 'desc'} size={LABEL_SIZE} bold={active}>
                {label}
              </Text>
            </Pressable>
          )
        })}
      </Flex>
      <Heatmap id='用户标签.公共标签' />
      <Divider />
    </>
  )
}

export default observer(Meta)
