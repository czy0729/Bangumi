/*
 * @Author: czy0729
 * @Date: 2019-03-25 05:52:24
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:48:29
 */
import { useMemo } from 'react'
import { View } from 'react-native'
import { Flex, Heatmap, Iconfont, ScrollView, Touchable } from '@components'
import { PreventTouchPlaceholder } from '@_'
import { _, systemStore } from '@stores'
import { stl } from '@utils'
import { memo } from '@utils/decorators'
import { useStableFn } from '@utils/hooks'
import { TITLE_TAGS } from '../../ds'
import BlockTitle from '../block-title'
import IconGame from '../icon/game'
import RecSegement from './rec-segment'
import TagsList from './tags-list'
import { COMPONENT_MAIN, DEFAULT_PROPS } from './ds'

const Tags = memo(
  ({
    styles,
    show = true,
    showTags = true,
    showTyperank = false,
    subjectTagsExpand = true,
    rank = 0,
    focusOrigin = false
  }) => {
    const elRight = useMemo(
      () =>
        showTags ? (
          <>
            {!focusOrigin && <IconGame />}
            {!!rank && <RecSegement />}
          </>
        ) : null,
      [focusOrigin, rank, showTags]
    )
    const handleToggleExpand = useStableFn(() => systemStore.switchSetting('subjectTagsExpand'))

    return (
      <View
        style={stl(
          styles.container,
          subjectTagsExpand && styles.containerExpand,
          !showTags && styles.containerNotShow
        )}
      >
        <BlockTitle
          layoutKey='showTags'
          style={_.container.wind}
          right={elRight}
          icon={!showTags && 'md-navigate-next'}
          splitStyles
        >
          {TITLE_TAGS}
        </BlockTitle>

        {show && (
          <>
            {subjectTagsExpand ? (
              <View style={styles.tags}>
                <Flex wrap='wrap' align='start'>
                  <TagsList showTyperank={showTyperank} />
                </Flex>
                <Heatmap id='条目.跳转' from={TITLE_TAGS} />
              </View>
            ) : (
              <ScrollView style={_.mt.md} contentContainerStyle={_.container.wind} horizontal>
                <TagsList showTyperank={showTyperank} />
              </ScrollView>
            )}
          </>
        )}

        {show && (
          <View style={styles.more}>
            <Touchable onPress={handleToggleExpand}>
              <Flex justify='center'>
                <Iconfont
                  name={subjectTagsExpand ? 'md-keyboard-arrow-up' : 'md-keyboard-arrow-down'}
                  size={_.device(24, 32)}
                />
              </Flex>
            </Touchable>
          </View>
        )}

        <PreventTouchPlaceholder />
      </View>
    )
  },
  DEFAULT_PROPS,
  COMPONENT_MAIN
)

export default Tags
