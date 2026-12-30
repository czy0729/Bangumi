/*
 * @Author: czy0729
 * @Date: 2020-10-12 12:19:03
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:48:32
 */
import { useCallback, useState } from 'react'
import { observer } from 'mobx-react'
import {
  Component,
  Flex,
  flexStyle,
  Heatmap,
  Iconfont,
  ScrollViewHorizontal,
  Text,
  Touchable
} from '@components'
import { InView, PreventTouchPlaceholder } from '@_'
import { _, useStore } from '@stores'
import { findSubjectCn, openSearch, stl } from '@utils'
import { t } from '@utils/fetch'
import { useStableFn } from '@utils/hooks'
import { HOST_DB_REFERER } from '@constants'
import { TITLE_THUMBS } from '../../ds'
import BlockAnchor from '../block-anchor'
import BlockTitle from '../block-title'
import IconMore from '../icon/more'
import IconPic from '../icon/pic'
import IconThumbsRefresh from '../icon/refresh'
import Split from '../split'
import Preview from './preview'
import { prioritizeByKeywords } from './utils'
import Video from './video'
import { styles } from './styles'

import type { ReactNode } from '@types'
import type { Ctx } from '../../types'
import type { Props } from './types'

function Thumbs({ onBlockRef }: Props) {
  const { $, navigation } = useStore<Ctx>()

  const [scrolled, setScrolled] = useState(false)

  const handleScroll = useCallback(() => {
    if (!scrolled) setScrolled(true)
  }, [scrolled])
  const handleOpenSearch = useStableFn(() => openSearch($.thumbsReferenceUrl))
  const handleMore = useStableFn(() => {
    if ($.thumbsReference !== HOST_DB_REFERER) return
    navigation.push('Preview', {
      subjectId: $.subjectId,
      cn: $.cn,
      jp: $.jp,
      year: $.year,
      _images: JSON.stringify($.thumbsData || []),
      _headers: JSON.stringify($.state.epsThumbsHeader || {})
    })
    t('条目.跳转', { to: 'Preview', from: '预览', subjectId: $.subjectId })
  })

  if (!$.showThumbs[1]) {
    return (
      <Flex style={stl(_.container.wind, _.mt.sm)}>
        <Flex.Item>
          <IconPic />
        </Flex.Item>
      </Flex>
    )
  }

  const showThumbs = $.showThumbs[0]
  const { epsThumbsHeader, videos = [] } = $.state
  const { thumbsData, thumbsList, thumbsReference, thumbsTitle } = $

  // 右侧按钮
  const showMore = showThumbs && thumbsReference === HOST_DB_REFERER
  let elRight: ReactNode
  if (showMore) {
    elRight = <IconMore onMore={handleMore} />
  } else {
    elRight = null
  }

  const showTitle = $.type && $.type !== '动画'

  return (
    <Component id='screen-subject-thumbs'>
      <BlockAnchor title={TITLE_THUMBS} onBlockRef={onBlockRef} />

      <InView
        keepMounted
        style={stl(
          styles.container,
          showTitle && videos.length && styles.containerFull,
          !showThumbs && styles.containerNotShow
        )}
      >
        <BlockTitle
          layoutKey='showThumbs'
          style={_.container.wind}
          right={elRight}
          icon={!showThumbs && 'md-navigate-next'}
          splitStyles
        >
          {thumbsTitle}
        </BlockTitle>

        {showThumbs && (
          <ScrollViewHorizontal
            style={styles.scroll}
            contentContainerStyle={_.container.wind}
            onScroll={scrolled ? undefined : handleScroll}
            onMore={showMore ? handleMore : undefined}
          >
            {prioritizeByKeywords(videos, [
              $.artist,
              findSubjectCn($.subjectAnime?.title, $.subjectId)
            ]).map(item => (
              <Video
                key={item.cover || item.src || item.href}
                item={item}
                epsThumbsHeader={epsThumbsHeader}
                showTitle={showTitle}
              />
            ))}

            {thumbsData
              .filter((_item, index) => index <= (scrolled ? 12 : 4))
              .map((item, index) => (
                <Preview
                  key={item}
                  item={item}
                  index={index}
                  thumbs={thumbsList}
                  epsThumbsHeader={epsThumbsHeader}
                />
              ))}
          </ScrollViewHorizontal>
        )}

        {showThumbs && (
          <Flex style={stl(_.container.wind, _.mt.sm)}>
            <Flex.Item>
              <IconPic />
            </Flex.Item>
            <IconThumbsRefresh />
            {!!thumbsReference && (
              <Touchable
                style={stl(flexStyle(), {
                  marginTop: -2
                })}
                onPress={handleOpenSearch}
              >
                <Text type={_.select('sub', 'icon')} size={10} lineHeight={12} align='right'>
                  {`来源自 ${thumbsReference}`}
                </Text>
                <Iconfont
                  style={_.ml.xs}
                  name='md-open-in-new'
                  size={12}
                  lineHeight={12}
                  color={_.colorIcon}
                />
              </Touchable>
            )}
          </Flex>
        )}

        <PreventTouchPlaceholder />
        <Heatmap id='条目.预览' />
      </InView>

      <Split />
    </Component>
  )
}

export default observer(Thumbs)
