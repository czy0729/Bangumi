/*
 * @Author: czy0729
 * @Date: 2025-01-27 15:33:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 14:12:08
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Image, Text } from '@components'
import { Popover } from '@_'
import { stl } from '@utils'
import { ASSETS_AWARDS, TEXT_ONLY } from '@constants'
import { AWARD_MENU_DATA, AWARD_MENU_TBA_DATA, getAwardUri } from '../../ds'
import { useAwardMenu } from '../../hooks'
import { styles } from './styles'

import type { AwardCardProps } from '../types'

function Award2024({ width, height }: AwardCardProps) {
  const { handleSelect, handleSelectTba } = useAwardMenu(
    getAwardUri(2024),
    getAwardUri(2024, true)
  )

  return (
    <View
      style={stl(styles.container, {
        height: height || styles.container.height,
        marginRight: height ? 0 : styles.container.marginRight
      })}
    >
      <Popover data={AWARD_MENU_DATA} onSelect={handleSelect}>
        <View
          style={stl(styles.item, {
            width: width || styles.body.width,
            height: height || styles.body.height
          })}
        >
          {!TEXT_ONLY && (
            <Image
              src={ASSETS_AWARDS[2024]}
              size={width || styles.body.width}
              height={height || styles.body.height}
              placeholder={false}
            />
          )}
        </View>
      </Popover>

      {/* TBA 入口: 与卡片 Popover 同级, 绝对定位在右上角 */}
      <View style={styles.fixed} pointerEvents='box-none'>
        <Popover data={AWARD_MENU_TBA_DATA} onSelect={handleSelectTba}>
          <View style={styles.tba}>
            <Text style={styles.tbaText} type='__plain__' size={11} bold>
              TBA
            </Text>
          </View>
        </Popover>
      </View>
    </View>
  )
}

export default observer(Award2024)
