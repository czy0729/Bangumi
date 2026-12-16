/*
 * @Author: czy0729
 * @Date: 2025-01-27 15:33:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-16 22:23:29
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Image, Text } from '@components'
import { Popover } from '@_'
import { open } from '@utils'
import { useNavigation, useStableFn } from '@utils/hooks'
import { ASSETS_AWARDS, HOST, TEXT_ONLY } from '@constants'
import {
  TEXT_MENU_ENTER,
  TEXT_MENU_ENTER_TBA,
  TEXT_MENU_EXTERNAL_BROWSER,
  TEXT_MENU_EXTERNAL_BROWSER_TBA
} from '@constants/text'
import { URI } from './ds'
import { styles } from './styles'

/** 菜单项 */
const DATA = [
  TEXT_MENU_ENTER,
  TEXT_MENU_EXTERNAL_BROWSER,
  TEXT_MENU_ENTER_TBA,
  TEXT_MENU_EXTERNAL_BROWSER_TBA
] as const

/** TBA 地址 */
const WINNER_URI = `${HOST}/award/2024/winner`

function Award2024() {
  const navigation = useNavigation()

  const handleSelect = useStableFn((title?: string) => {
    if (title === TEXT_MENU_ENTER) {
      navigation.push('Award', { uri: URI })
      return
    }
    if (title === TEXT_MENU_EXTERNAL_BROWSER) {
      open(URI)
      return
    }
    if (title === TEXT_MENU_ENTER_TBA) {
      navigation.push('Award', { uri: WINNER_URI })
      return
    }
    if (title === TEXT_MENU_EXTERNAL_BROWSER_TBA) {
      open(WINNER_URI)
    }
  })

  return (
    <View style={styles.container}>
      <Popover data={DATA} onSelect={handleSelect}>
        <View>
          <View style={styles.item}>
            {!TEXT_ONLY && (
              <Image
                src={ASSETS_AWARDS[2024]}
                size={styles.body.width}
                height={styles.body.height}
                placeholder={false}
              />
            )}
          </View>

          <View style={styles.fixed}>
            <Text style={styles.tba} type='__plain__' size={11} bold>
              TBA
            </Text>
          </View>
        </View>
      </Popover>
    </View>
  )
}

export default observer(Award2024)
