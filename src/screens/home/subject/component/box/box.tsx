/*
 * @Author: czy0729
 * @Date: 2019-03-23 09:16:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:46:29
 */
import { useCallback, useMemo, useRef } from 'react'
import { View } from 'react-native'
import { Flex, Heatmap, Link, Text } from '@components'
import { SectionTitle } from '@_'
import { _ } from '@stores'
import { appNavigate } from '@utils'
import { memo } from '@utils/decorators'
import { useStableFn } from '@utils/hooks'
import { FROZEN_ARRAY, FROZEN_FN, SHARE_MODE } from '@constants'
import { TITLE_BOX } from '../../ds'
import IconClose from '../icon/close'
import IconFolder from '../icon/folder'
import IconWordCloud from '../icon/word-cloud'
import Comment from './comment'
import Extra from './extra'
import FlipBtn from './flip-btn'
import { COMPONENT_MAIN, DEFAULT_PROPS } from './ds'

import type { RatingStatus } from '@types'

const Box = memo(
  ({
    styles,
    navigation,
    isLogin = false,
    status = FROZEN_ARRAY,
    url = '',
    showCount = true,
    showManageModel = FROZEN_FN,
    toRating = FROZEN_FN,
    outdate = false
  }) => {
    const statusSize = status[status.length - 1]?.text.length >= 6 ? 11 : 12

    const elRight = useMemo(
      () => (
        <>
          <IconWordCloud />
          <IconFolder />
          <IconClose />
        </>
      ),
      []
    )

    const handlePress = useCallback(() => {
      if (isLogin) {
        showManageModel()
        return
      }

      if (SHARE_MODE) {
        appNavigate(url)
        return
      }

      navigation.push('LoginV2')
    }, [isLogin, navigation, showManageModel, url])

    const handleRating = useStableFn((statusText: '' | RatingStatus) => {
      toRating(navigation, '收藏', statusText)
    })
    const ratingHandlersRef = useRef(new Map<string, () => void>())
    const getRatingHandler = (statusText: '' | RatingStatus) => {
      const handlers = ratingHandlersRef.current
      let handler = handlers.get(statusText)
      if (!handler) {
        handler = () => handleRating(statusText)
        handlers.set(statusText, handler)
      }
      return handler
    }

    return (
      <View style={styles.container}>
        <SectionTitle style={styles.sectionTitle} right={elRight} splitStyles>
          {TITLE_BOX}
        </SectionTitle>

        <Flex style={styles.btn}>
          <Flex.Item>
            <FlipBtn onPress={handlePress} />
            <Heatmap id='条目.管理收藏' />
            <Heatmap right={56} transparent id='条目.显示收藏管理' />
          </Flex.Item>
          <Extra />
        </Flex>

        <View style={styles.bottom}>
          {showCount && !!status.length && (
            <View style={_.mt.md}>
              <Text size={statusSize} type='sub'>
                {status.map((item, index) => (
                  <Text
                    key={item.status}
                    size={statusSize}
                    type='sub'
                    onPress={getRatingHandler(item.status)}
                  >
                    {`${index ? ' / ' : ''}${item.text}`}
                  </Text>
                ))}
              </Text>
              <Heatmap id='条目.跳转' from='收藏' />
            </View>
          )}

          {outdate && (
            <Link style={styles.outdate} path='LoginV2'>
              <Text type={_.select('sub', 'icon')} size={11} bold>
                登录状态已过期，点击重新登录
              </Text>
            </Link>
          )}

          <Comment />
        </View>
      </View>
    )
  },
  DEFAULT_PROPS,
  COMPONENT_MAIN
)

export default Box
