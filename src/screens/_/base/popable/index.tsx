/*
 * @Author: czy0729
 * @Date: 2022-08-13 04:56:33
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 00:00:00
 */
import { memo } from 'react'
import Animated from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { Component, Portal } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { BlurView } from '../blur-view'
import Card from './card'
import { usePopable } from './hooks'
import { memoStyles } from './styles'

import type { Props as PopableProps } from './types'
export type { PopableProps }

const Content = observer((props: Omit<PopableProps, 'portalKey'>) => {
  const { mounted, top, animatedStyle } = usePopable(props)
  if (!mounted) return null

  const { subjectId, visible, x } = props
  const styles = memoStyles()
  const position =
    x >= _.window.width / 2 ? { top, right: _._wind } : { top, left: _._wind + 36 + _.sm }
  return (
    <Animated.View
      style={stl(styles.subject, position, animatedStyle)}
      pointerEvents={visible ? 'auto' : 'none'}
    >
      <BlurView style={styles.container} intensity={_.select(64, 80)} alwaysBlur>
        <Card key={subjectId} subjectId={subjectId} visible={visible} />
      </BlurView>
    </Animated.View>
  )
})

export const Popable = memo(({ portalKey, ...props }: PopableProps) => (
  <Component id='base-popable'>
    <Portal key={String(portalKey)}>{!!props.subjectId && <Content {...props} />}</Portal>
  </Component>
))

export default Popable
