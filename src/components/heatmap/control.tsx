/*
 * @Author: czy0729
 * @Date: 2022-05-06 17:51:17
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { _, systemStore } from '@stores'
import { useStableFn } from '@utils/hooks'
import { Text } from '../text'
import { memoStyles } from './styles'

function Control() {
  const handleGrid = useStableFn(() => systemStore.toggleDevEvent('grid'))
  const handleText = useStableFn(() => systemStore.toggleDevEvent('text'))
  const handleSum = useStableFn(() => systemStore.toggleDevEvent('sum'))
  const handleMini = useStableFn(() => systemStore.toggleDevEvent('mini'))
  const handleMode = useStableFn(() => _.toggleMode())

  const { enabled, grid, text, sum, mini } = systemStore.devEvent
  if (!enabled) return null

  const styles = memoStyles()

  return (
    <View style={styles.control} pointerEvents='none'>
      <Text
        style={styles.controlItem}
        type={grid ? 'warning' : '__plain__'}
        size={10}
        bold
        align='center'
        onPress={handleGrid}
      >
        Grid
      </Text>
      <Text
        style={styles.controlItem}
        type={text ? 'warning' : '__plain__'}
        size={10}
        bold
        align='right'
        onPress={handleText}
      >
        Text
      </Text>
      <Text
        style={styles.controlItem}
        type={sum ? 'warning' : '__plain__'}
        size={10}
        bold
        align='right'
        onPress={handleSum}
      >
        Sum
      </Text>
      <Text
        style={styles.controlItem}
        type={mini ? 'warning' : '__plain__'}
        size={10}
        bold
        align='right'
        onPress={handleMini}
      >
        Mini
      </Text>
      <Text
        style={styles.controlItem}
        type={_.select('__plain__', 'warning')}
        size={10}
        bold
        align='center'
        onPress={handleMode}
      >
        Dark
      </Text>
      <Text
        style={styles.controlItem}
        type={systemStore.dev ? 'warning' : '__plain__'}
        size={10}
        bold
        align='center'
        onPress={systemStore.toggleDev}
      >
        Dev
      </Text>
    </View>
  )
}

export default observer(Control)
