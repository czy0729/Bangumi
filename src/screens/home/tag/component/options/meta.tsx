/*
 * @Author: czy0729
 * @Date: 2024-10-18 03:24:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 *
 * 公共标签切换
 */
import { observer } from 'mobx-react'
import { Divider, Heatmap } from '@components'
import { ItemSettingBlock } from '@_'
import useStableFn from '@utils/hooks/useStableFn'
import { DATA_META } from '@constants'

import type { Ctx } from '../../types'

function Meta({ $ }: Pick<Ctx, '$'>) {
  const handleUser = useStableFn(() => $.setOption('meta', false))
  const handleSelect = useStableFn((index: number) =>
    $.setOption('meta', DATA_META[index] === '公共标签')
  )
  const meta = $.pendingOptions.get()?.meta ?? $.state.meta
  if (!meta && !$.state.meta && !$.tag.meta) return null

  return (
    <>
      <ItemSettingBlock.Filters
        title='标签类型'
        labels={DATA_META}
        selected={DATA_META.indexOf(meta ? '公共标签' : '用户标签')}
        onSelect={handleSelect}
        onReset={meta ? handleUser : undefined}
      />
      <Heatmap id='用户标签.公共标签' />
      <Divider />
    </>
  )
}

export default observer(Meta)
