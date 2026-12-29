/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:59:00
 *
 * 场景与偏好预览卡
 */
import { useCallback, useMemo } from 'react'
import { Pressable, View } from 'react-native'
import { observer } from 'mobx-react'
import { Grid, Text } from '@components'
import { _ } from '@stores'
import { feedback, stl } from '@utils'
import { syncS2T } from '@utils/async'
import { useStableFn } from '@utils/hooks'
import { SPACE } from '@tinygrail/ui'
import { DAY_SCENES, NIGHT_SCENES } from '../scroll/ds'
import Preview from './preview'
import Scenery from './scenery'
import { LABEL_SIZE, memoStyles } from './styles'

import type { GridRenderInfo } from '@components'
import type { Scene } from '../scroll/types'
import type { ChoiceProps, GalleryProps, Illustration } from './types'

function isScene(kind: Illustration): kind is Scene {
  return kind in DAY_SCENES || kind in NIGHT_SCENES
}

function Choice<T extends Illustration>({ kind, title, active, onSelect }: ChoiceProps<T>) {
  const styles = memoStyles()
  const handlePress = useStableFn(() => {
    if (active) return
    feedback(true)
    onSelect(kind)
  })
  const scene = isScene(kind)

  return (
    <Pressable
      style={scene ? undefined : stl(styles.option, active && styles.active)}
      accessibilityRole='radio'
      accessibilityLabel={syncS2T(title)}
      accessibilityState={{ checked: active }}
      onPress={handlePress}
    >
      {scene ? (
        <View style={styles.picture} pointerEvents='none'>
          <Scenery scene={kind} />
          <View style={stl(styles.outline, active && styles.active)} />
        </View>
      ) : (
        <Preview kind={kind} />
      )}
      <Text
        style={scene ? styles.caption : styles.text}
        size={scene ? LABEL_SIZE : 13}
        bold={active}
        align='center'
      >
        {title}
      </Text>
    </Pressable>
  )
}

const ObservedChoice = observer(Choice) as typeof Choice

function Gallery<T extends Illustration>({ title, choices, value, onSelect }: GalleryProps<T>) {
  const styles = memoStyles()
  const keys = useMemo(() => Object.keys(choices) as T[], [choices])
  const renderItem = useCallback(
    ({ item }: GridRenderInfo<T>) => (
      <ObservedChoice
        kind={item}
        title={choices[item] ?? ''}
        active={item === value}
        onSelect={onSelect}
      />
    ),
    [choices, value, onSelect]
  )
  const scene = isScene(value)
  const fontSize = (scene ? LABEL_SIZE : 13) + _.fontSizeAdjust + _.device(0, _.padIncrease)
  return (
    <View>
      <Text style={styles.title} size={14} bold>
        {title}
      </Text>
      <Grid
        data={keys}
        minItemWidth={Math.max(80, 4 * fontSize + SPACE.page)}
        maxColumns={scene ? 3 : 2}
        gap={SPACE.block}
        renderItem={renderItem}
      />
    </View>
  )
}

export default observer(Gallery) as typeof Gallery
