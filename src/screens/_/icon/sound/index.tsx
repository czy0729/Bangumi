/*
 * @Author: czy0729
 * @Date: 2025-11-20 14:05:35
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-20 04:36:06
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { Iconfont, Touchable } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { speak } from '@utils/ui'
import { styles } from './styles'

import type { Props as IconSoundProps } from './types'
export type { IconSoundProps }

export const IconSound = observer(({ style, text }: IconSoundProps) => {
  const handlePress = useCallback(() => {
    speak(text)
  }, [text])

  if (!text) return null

  return (
    <Touchable style={stl(styles.touch, style)} onPress={handlePress}>
      <Iconfont name='icon-sound' size={16} color={_.colorTitle} />
    </Touchable>
  )
})

export default IconSound
