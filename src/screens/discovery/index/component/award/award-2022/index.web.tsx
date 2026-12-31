/*
 * @Author: czy0729
 * @Date: 2023-04-11 10:44:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 14:12:08
 */
import { useEffect, useRef } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Squircle } from '@components'
import { Popover } from '@_'
import { systemStore } from '@stores'
import { stl } from '@utils'
import { useActive } from '@utils/hooks'
import { AWARD_MENU_DATA, getAwardUri } from '../../../../yearbook/ds'
import { useAwardMenu } from '../../../../yearbook/hooks'
import { getHtml } from './utils'
import { styles } from './styles'

import type { Props } from './types'

function Award2022({ width, height }: Props) {
  const ref = useRef(null)

  const active = useActive()
  const { handleSelect } = useAwardMenu(getAwardUri(2022))

  useEffect(() => {
    if (!active) return

    // 项目未启用 DOM lib, 用最小结构描述宿主元素
    const el = ref.current as { innerHTML: string } | null
    if (!el) return

    el.innerHTML = getHtml(width || styles.body.width, height || styles.body.height)
  }, [active, height, width])

  const w = width || styles.item2022.width
  const h = height || styles.item2022.height

  return (
    <View
      style={stl(styles.container, {
        height: height || styles.container.height,
        marginRight: height ? 0 : styles.container.marginRight
      })}
    >
      <Popover data={AWARD_MENU_DATA} onSelect={handleSelect}>
        <Squircle width={w} height={h} radius={systemStore.coverRadius}>
          <View style={stl(styles.item2022, { width: w, height: h })}>
            <View ref={ref} />
          </View>
        </Squircle>
      </Popover>
    </View>
  )
}

export default observer(Award2022)
