/*
 * @Author: czy0729
 * @Date: 2025-04-20 16:38:46
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-04-22 05:04:12
 */
import { observer } from 'mobx-react'
import { Page } from '@components'
import { _, useStore } from '@stores'
import { stl } from '@utils'
import { useInsets } from '@utils/hooks'

import type { Loaded } from '@types'
import type { Props } from './types'

function TinygrailPage({ loading, header = true, style, children }: Props) {
  const { $ } = useStore<{ $: { state?: { _loaded?: Loaded } } }>()

  const { headerStyle } = useInsets()

  return (
    <Page
      style={stl(_.container.tinygrail, header && headerStyle, style)}
      loaded={$?.state?._loaded}
      loadingColor={_.colorTinygrailText}
      loading={loading}
    >
      {children}
    </Page>
  )
}

export default observer(TinygrailPage)
