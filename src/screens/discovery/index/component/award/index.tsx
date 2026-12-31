/*
 * @Author: czy0729
 * @Date: 2019-05-29 16:08:10
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 14:12:08
 */
import { useCallback, useState } from 'react'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import Award2025 from './award-2025'
import Award2026 from './award-2026'
import More from './more'
import ScrollViewHorizontal from './scroll-view-horizontal'
import { memoStyles } from './styles'

import type { ScrollEvent } from '@types'

function Award() {
  const [scrolled, setScrolled] = useState(_.isPad)

  const handleScroll = useCallback((evt: ScrollEvent) => {
    const { x } = evt.nativeEvent.contentOffset
    if (x >= 20) setScrolled(true)
  }, [])

  const styles = memoStyles()

  return (
    <ScrollViewHorizontal
      contentContainerStyle={styles.container}
      onScroll={scrolled ? undefined : handleScroll}
    >
      <Award2026 />
      <Award2025 />
      {scrolled && <More />}
    </ScrollViewHorizontal>
  )
}

export default observer(Award)
