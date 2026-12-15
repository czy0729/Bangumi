/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * 人物联想结果
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Cover, Flex, Highlight, Iconfont, Text, Touchable } from '@components'
import { _ } from '@stores'
import { t } from '@utils/fetch'
import { HOST_BGM_STATIC, IMG_INFO_ONLY } from '@constants'
import { memoStyles } from './styles'

import type { MonoProps as Props } from './types'

/** 人物联想 */
function Mono({ value, navigation, onSubmit, result }: Props) {
  const styles = memoStyles()
  const isSubjectId = /\d+/.test(value)

  return (
    <View>
      {isSubjectId && (
        <>
          <Flex style={_.mt.md}>
            <Touchable
              style={styles.item}
              onPress={() => {
                const monoId = `character/${value}` as const
                navigation.push('Mono', {
                  monoId
                })

                t('搜索.人物直达', {
                  monoId
                })
              }}
            >
              <Text size={12} bold>
                虚拟人物 #{value}
              </Text>
            </Touchable>
          </Flex>
          <Flex style={_.mv.sm}>
            <Touchable
              style={styles.item}
              onPress={() => {
                const monoId = `person/${value}` as const
                navigation.push('Mono', {
                  monoId
                })

                t('搜索.人物直达', {
                  monoId
                })
              }}
            >
              <Text size={12} bold>
                现实人物 #{value}
              </Text>
            </Touchable>
          </Flex>
        </>
      )}
      {result.map(item => {
        const cover = item.c ? `${HOST_BGM_STATIC}/pic/crt/g/${item.c}.jpg` : ''
        return (
          <Flex key={item.i} style={styles.itemMono}>
            <View style={_.mr.sm}>
              <Cover src={cover || IMG_INFO_ONLY} size={32} radius />
            </View>
            <Flex.Item>
              <Touchable
                onPress={() => {
                  const monoId = `${item.p ? 'person' : 'character'}/${item.i}` as const
                  navigation.push('Mono', {
                    monoId,
                    _name: item.n,
                    _image: cover,
                    _count: item.r
                  })

                  t('搜索.模糊查询跳转', {
                    monoId
                  })
                }}
              >
                <Flex>
                  <Highlight bold value={value} numberOfLines={2}>
                    {`${item.n.slice(0, 16)}${item.n.length > 16 ? '...' : ''}`}
                  </Highlight>
                  {!!item.r && (
                    <Text style={_.ml.xs} type='main' size={12}>
                      +{item.r}
                    </Text>
                  )}
                </Flex>
              </Touchable>
            </Flex.Item>
            <Touchable
              style={styles.open}
              onPress={() => {
                onSubmit(item.n)

                t('搜索.模糊查询点击', {
                  text: item.n
                })
              }}
            >
              <Iconfont name='md-search' size={20} />
            </Touchable>
          </Flex>
        )
      })}
    </View>
  )
}

export default observer(Mono)
