/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * 条目联想结果
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Highlight, Iconfont, Text, Touchable } from '@components'
import { t } from '@utils/fetch'
import { memoStyles } from './styles'

import type { SubjectProps as Props } from './types'

/** 条目联想 */
function Subject({ value, navigation, onSubmit, result, substrings }: Props) {
  const styles = memoStyles()
  const isSubjectId = /\d+/.test(value)

  return (
    <View>
      {/* 条目 ID 直达 */}
      {isSubjectId && (
        <Flex style={styles.itemId}>
          <Touchable
            style={styles.item}
            onPress={() => {
              navigation.push('Subject', {
                subjectId: value
              })

              t('搜索.条目直达', {
                subjectId: value
              })
            }}
          >
            <Text size={12} bold>
              #{value}
            </Text>
          </Touchable>
        </Flex>
      )}

      {/* 模糊联想列表 */}
      {!!value &&
        result.map(item => {
          return (
            <Flex key={item} style={styles.item}>
              <Flex.Item>
                <Touchable
                  onPress={() => {
                    // 此时依据最新的安全时序，无论是否就绪，都能稳定拿到 subjectId
                    const subjectId = substrings.current[item]
                    navigation.push('Subject', {
                      subjectId,
                      _cn: item
                    })

                    t('搜索.模糊查询跳转', {
                      subjectId
                    })
                  }}
                >
                  <Highlight bold value={value} numberOfLines={2}>
                    {item}
                  </Highlight>
                </Touchable>
              </Flex.Item>

              {/* 填入搜索框二次确认按钮 */}
              <Touchable
                style={styles.open}
                onPress={() => {
                  onSubmit(item)

                  t('搜索.模糊查询点击', {
                    text: item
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

export default observer(Subject)
