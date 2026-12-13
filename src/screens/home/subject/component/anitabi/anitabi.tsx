/*
 * @Author: czy0729
 * @Date: 2023-01-12 06:39:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:46:35
 */
import { useMemo } from 'react'
import { View } from 'react-native'
import { Flex, Heatmap, Iconfont, Image, Link, ScrollView, Squircle, Text } from '@components'
import { InView, PreventTouchPlaceholder } from '@_'
import { _ } from '@stores'
import { date, showImageViewer, stl } from '@utils'
import { memo } from '@utils/decorators'
import { useHorizontalLazy, useStableFn } from '@utils/hooks'
import { TITLE_ANITABI } from '../../ds'
import BlockTitle from '../block-title'
import { fixAnitabiImageUrl } from './utils'
import { COMPONENT_MAIN, DEFAULT_PROPS, THUMB_HEIGHT, THUMB_WIDTH } from './ds'

import type { AnitabiData } from '../../types'

const Anitabi = memo(
  ({
    styles,
    showAnitabi = true,
    subjectId = 0,
    data = {
      city: '',
      pointsLength: 0,
      imagesLength: 0,
      litePoints: []
    } as AnitabiData
  }) => {
    // DEFAULT_PROPS 的 data 为 {}, 运行期可能缺字段, 需要默认值兜底
    const { city = '', pointsLength = 0, imagesLength = 0, litePoints = [] } = data

    /**
     * 接口返回的点位图片地址缺 query 分隔符 (如 .../x.webp&plan=h160, 服务端 520), 统一纠正后再下发
     * 缩略图与「查看大图」列表 (h160 → h360) 共用同一份地址
     */
    const points = useMemo(
      () => litePoints.map(item => ({ ...item, image: fixAnitabiImageUrl(item.image) })),
      [litePoints]
    )

    const { list, onScroll } = useHorizontalLazy(
      points,
      Math.floor(_.window.contentWidth / THUMB_WIDTH) + 1
    )

    const memoThumbs = useMemo(
      () =>
        list
          .filter(item => item.image)
          .map(item => ({
            url: item?.image?.replace('h160', 'h360')
          })),
      [list]
    )

    const handlePress = useStableFn((index: number) => {
      showImageViewer(memoThumbs, Math.min(index, memoThumbs.length - 1))
    })
    const pressHandlers = useMemo(
      () => list.map((_item, index) => () => handlePress(index)),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [handlePress, list.length]
    )

    const elRight = useMemo(
      () =>
        showAnitabi && (
          <Link
            style={styles.touch}
            path={`https://anitabi.cn/map?bangumiId=${subjectId}`}
            eventId='条目.跳转'
            eventData={{
              to: 'anitabi.cn',
              from: TITLE_ANITABI,
              subjectId
            }}
          >
            <Flex>
              <Text type='sub'>巡礼地图</Text>
              <Iconfont style={_.ml.xs} name='md-open-in-new' size={17} />
            </Flex>
            <Heatmap id='条目.跳转' from={TITLE_ANITABI} />
          </Link>
        ),
      [showAnitabi, styles.touch, subjectId]
    )

    return (
      <InView keepMounted style={stl(styles.container, !showAnitabi && styles.containerNotShow)}>
        <BlockTitle
          layoutKey='showAnitabi'
          style={_.container.wind}
          right={elRight}
          icon={!showAnitabi && 'md-navigate-next'}
          splitStyles
        >
          {TITLE_ANITABI}
        </BlockTitle>
        {showAnitabi && (
          <>
            <Flex style={styles.desc}>
              <Text size={11}>取景城市: </Text>
              <Text size={11} bold>{`${city} `}</Text>
              <Text
                type='sub'
                size={11}
              >{` (${pointsLength} 个地标 、${imagesLength} 张截图)`}</Text>
            </Flex>
            <ScrollView
              style={_.mt.md}
              contentContainerStyle={_.container.wind}
              horizontal
              onScroll={onScroll}
            >
              {list.map((item, index: number) => (
                <View key={item.id} style={_.mr.sm}>
                  <Squircle width={THUMB_WIDTH} height={THUMB_HEIGHT} radius={_.radiusXs}>
                    {item.image ? (
                      <Image
                        style={styles.image}
                        src={item.image}
                        size={THUMB_WIDTH}
                        height={THUMB_HEIGHT}
                        onPress={pressHandlers[index]}
                      />
                    ) : (
                      <Flex style={styles.void} direction='column' justify='center'>
                        <Text type='sub' size={16} bold>
                          {index + 1}
                        </Text>
                        <Text style={_.mt.xs} type='sub' size={11} bold>
                          尚无截图
                        </Text>
                      </Flex>
                    )}
                  </Squircle>
                  <Text style={styles.title} size={11} bold numberOfLines={2}>
                    {item.cn || item.name}
                  </Text>
                  <Text style={styles.sub} type='sub' size={11} bold numberOfLines={1}>
                    {item.ep || item.s
                      ? `${item.ep ? `EP${item.ep} ` : ''}${item.s ? date('i:s', item.s) : ''} · #${
                          index + 1
                        }`
                      : `#${index + 1}`}
                  </Text>
                </View>
              ))}
            </ScrollView>
            <PreventTouchPlaceholder />
          </>
        )}
      </InView>
    )
  },
  DEFAULT_PROPS,
  COMPONENT_MAIN
)

export default Anitabi
