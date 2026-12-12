// @rt-ignore-file
/*
 * @Author: czy0729
 * @Date: 2026-12-12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 20:18:16
 *
 * 开发者按钮与日志浮层
 */
import { Animated, View } from 'react-native'
import { runInAction } from 'mobx'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import { IOS } from '@constants'
import { Flex, flexStyle } from '../../flex'
import { Iconfont } from '../../iconfont'
import { ScrollView } from '../../scroll-view'
import { Text } from '../../text'
import { Touchable } from '../../touchable'
import { logs, showSystemDevMenu } from '../utils'
import { useDevButtonDrag } from './hooks'
import { styles } from './styles'

const DevFloat = observer(() => {
  const { pan, panHandlers } = useDevButtonDrag()

  return (
    <>
      {!!logs.length && (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
          {logs.map((item, index) => (
            <Flex key={`${index}|${item.date}`} style={_.mb.sm} align='start'>
              <Text type='sub' size={12} lineHeight={14}>
                {item.date.slice(3, 8)}
              </Text>
              <Flex.Item style={_.ml.sm}>
                <Text type='__plain__' size={12} lineHeight={14} selectable>
                  {item.data}
                </Text>
              </Flex.Item>
            </Flex>
          ))}
        </ScrollView>
      )}
      {!IOS && (
        <Animated.View style={stl(styles.float, { top: pan.y, left: pan.x })} {...panHandlers}>
          <Touchable
            style={stl(flexStyle({ justify: 'center' }), styles.touch, styles.icon)}
            onPress={showSystemDevMenu}
          >
            <Iconfont name='icon-setting' color='#fff' size={20} />
          </Touchable>
        </Animated.View>
      )}
      {!!logs.length && (
        <View style={styles.clear}>
          <Touchable
            style={stl(flexStyle({ justify: 'center' }), styles.clearTouch, styles.icon)}
            onPress={() => {
              runInAction(() => {
                logs.clear()
              })
            }}
          >
            <Iconfont name='md-close' color={_.__colorPlain__} size={20} />
          </Touchable>
        </View>
      )}
    </>
  )
})

export default DevFloat
