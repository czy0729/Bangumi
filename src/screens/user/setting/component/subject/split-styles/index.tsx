/*
 * @Author: czy0729
 * @Date: 2025-04-10 23:31:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:33:44
 */
import { useCallback, useRef } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Heatmap, ScrollView, Text } from '@components'
import { ItemSettingBlock } from '@_'
import { _ } from '@stores'
import { stl } from '@utils'
import { t } from '@utils/fetch'
import { useAsyncSetSetting, useMount } from '@utils/hooks'
import { MODEL_SETTING_SUBJECT_SPLIT_STYLES, SETTING_SUBJECT_SPLIT_STYLES } from '@constants'
import { TEXTS } from '../ds'
import { IconDivider } from '../../icons'
import { ITEM_WIDTH } from './ds'
import { memoStyles } from './styles'
import commonStyles from '../../../styles'

import type { ScrollTo } from '@components'
import type { SettingSubjectSplitStyles } from '@types'
import type { WithFilterProps } from '../../../types'

/** 条目版块分割线样式 */
function SplitStyles({ filter }: WithFilterProps) {
  const { value, handleSet } = useAsyncSetSetting('subjectSplitStyles')
  const scrollToRef = useRef<ScrollTo>(null)
  const handleForwardRef = useCallback((scrollTo: ScrollTo) => {
    scrollToRef.current = scrollTo
  }, [])

  useMount(() => {
    setTimeout(() => {
      if (value && typeof scrollToRef.current === 'function') {
        scrollToRef.current({
          x: SETTING_SUBJECT_SPLIT_STYLES.findIndex(item => item.value === value) * ITEM_WIDTH,
          y: 0,
          animated: false
        })
      }
    }, 0)
  })

  const styles = memoStyles()

  const label = MODEL_SETTING_SUBJECT_SPLIT_STYLES.getLabel(value)

  const styleMap: Record<
    SettingSubjectSplitStyles,
    {
      lineStyle?: object
      titleStyle?: object
      underlineStyle?: object
    }
  > = {
    off: { lineStyle: styles.off },
    'line-1': { lineStyle: styles.line1 },
    'line-2': { lineStyle: styles.line2 },
    'title-main': { titleStyle: styles.titleMain },
    'title-warning': { titleStyle: styles.titleWarning },
    'title-primary': { titleStyle: styles.titlePrimary },
    'title-success': { titleStyle: styles.titleSuccess },
    'underline-main': { underlineStyle: styles.underlineMain },
    'underline-warning': { underlineStyle: styles.underlineWarning },
    'underline-primary': { underlineStyle: styles.underlinePrimary },
    'underline-success': { underlineStyle: styles.underlineSuccess }
  }

  const renderBlock = (text: string, ts?: object, us?: object) => (
    <View>
      {!!us && <View style={stl(styles.underline, us)} />}
      <Flex justify='center'>
        {!!ts && <View style={stl(styles.title, ts)} />}
        <Text size={12} bold align='center' shadow>
          {text}
        </Text>
      </Flex>
    </View>
  )

  return (
    <ItemSettingBlock
      style={commonStyles.previewBlock}
      icon={<IconDivider />}
      filter={filter}
      {...TEXTS.splitStyles.setting}
    >
      <ScrollView
        forwardRef={handleForwardRef}
        contentContainerStyle={commonStyles.previewScroll}
        horizontal
        maskColors={_.select(_.colorPlainRaw, _._colorDarkModeLevel1Raw)}
      >
        {SETTING_SUBJECT_SPLIT_STYLES.map(item => {
          const { value } = item
          const { title = '' } = TEXTS.splitStyles[value] || {}
          const { titleStyle, lineStyle, underlineStyle } = styleMap[value] || {}
          return (
            <ItemSettingBlock.Item
              key={value}
              style={commonStyles.previewItem}
              itemStyle={styles.item}
              active={label === title}
              filter={filter}
              onPress={() => {
                if (label === title) return

                handleSet(MODEL_SETTING_SUBJECT_SPLIT_STYLES.getValue(title))

                t('设置.切换', {
                  title: '条目分割线',
                  label
                })
              }}
              {...TEXTS.splitStyles[value]}
            >
              <View style={styles.container}>
                {renderBlock('版块 1', titleStyle, underlineStyle)}
                <View style={lineStyle || styles.off} />
                {renderBlock('版块 2', titleStyle, underlineStyle)}
              </View>
            </ItemSettingBlock.Item>
          )
        })}
      </ScrollView>
      <Heatmap id='设置.切换' title='切页动画' />
    </ItemSettingBlock>
  )
}

export default observer(SplitStyles)
