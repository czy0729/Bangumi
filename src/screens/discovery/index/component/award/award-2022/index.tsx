/*
 * @Author: czy0729
 * @Date: 2023-01-22 06:05:17
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 14:12:08
 */
import { View } from 'react-native'
import { WebView } from 'react-native-webview'
import { observer } from 'mobx-react'
import { Squircle } from '@components'
import { Popover } from '@_'
import { systemStore } from '@stores'
import { stl } from '@utils'
import { useActive } from '@utils/hooks'
import { TEXT_ONLY } from '@constants'
import { AWARD_MENU_DATA, getAwardUri } from '../../../../yearbook/ds'
import { useAwardMenu } from '../../../../yearbook/hooks'
import { getHtml } from './utils'
import { styles } from './styles'

import type { Props } from './types'

function Award2022({ width, height }: Props) {
  const active = useActive()
  const { handleSelect } = useAwardMenu(getAwardUri(2022))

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
          {!TEXT_ONLY && (
            <View
              style={stl(styles.body, {
                width: width || styles.body.width,
                height: height || styles.body.height
              })}
              pointerEvents='none'
            >
              {active && (
                <WebView
                  style={stl(styles.body, {
                    width: width || styles.body.width,
                    height: height || styles.body.height
                  })}
                  source={{
                    html: getHtml(width || styles.body.width, height || styles.body.height)
                  }}
                  scrollEnabled={false}
                  showsVerticalScrollIndicator={false}
                  showsHorizontalScrollIndicator={false}
                  androidHardwareAccelerationDisabled
                  androidLayerType='software'
                />
              )}
            </View>
          )}
        </Squircle>
      </Popover>
    </View>
  )
}

export default observer(Award2022)
