/*
 * @Author: czy0729
 * @Date: 2025-12-16 03:31:45
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-23 07:25:46
 *
 * 关联图配置面板: 类型 / 平台 / 关系筛选与显示项开关
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { ActionSheet, Divider, Flex, Iconfont, Switch, Touchable } from '@components'
import { IconTouchable, ItemSetting, ItemSettingBlock, Notice, SettingText } from '@_'
import { _, systemStore, useStore } from '@stores'
import { info } from '@utils'
import { MODEL_SUBJECT_TYPE, WEB } from '@constants'
import { styles } from './styles'

import type { Ctx } from '../../types'

function Options() {
  const { $ } = useStore<Ctx>()

  const { hideTypes, hidePlatforms, hideRelates, trend } = $.state

  const renderFilterSection = (
    title: string,
    tip: string,
    items: { label: string | number; count: number }[],
    hiddenItems: (string | number)[],
    type: 'hideTypes' | 'hidePlatforms' | 'hideRelates',
    getLabelText?: (label: string | number) => string
  ) => (
    <ItemSettingBlock.Filters
      title={title}
      information={tip}
      labels={items.map(item => String(getLabelText?.(item.label) || item.label || 'N/A'))}
      counts={items.map(item => item.count)}
      selected={items.flatMap((item, index) => (hiddenItems.includes(item.label) ? [] : [index]))}
      onSelect={index => $.toggleHide(type, items[index].label)}
    />
  )

  return (
    <ActionSheet
      show={$.state.show}
      title='关联图'
      height={Math.floor(_.window.height * 0.76)}
      onClose={() => $.setOptions('show', false)}
    >
      {!WEB && (
        <View style={styles.theme}>
          <IconTouchable
            name={_.isDark ? 'moon' : 'sunny'}
            color={_.colorIcon}
            size={17}
            onPress={() => {
              setTimeout(() => {
                _.toggleMode()
              }, 40)
            }}
          />
        </View>
      )}

      {!!trend && (
        <Touchable
          style={styles.trend}
          onPress={() => {
            info(`${trend} 人次访问`)
          }}
        >
          <Flex>
            <Iconfont name='md-whatshot' size={17} color={_.colorIcon} />
            <View style={_.ml.xs}>
              <SettingText role='chip'>{trend}</SettingText>
            </View>
          </Flex>
        </Touchable>
      )}

      <Notice style={styles.notice}>
        点击关系线可指向目标，长按节点可跳转到条目页面。
        {$.params.extra
          ? '\n\n对于书籍、音乐等类型的关联，数据为广泛匹配结果，预期大概率不准确，仅供参考。'
          : ''}
      </Notice>
      <Divider />

      {renderFilterSection(
        '类型',
        '点击切换是否显示该类型的条目',
        $.typeCounts,
        hideTypes,
        'hideTypes',
        label => MODEL_SUBJECT_TYPE.getTitle(label)
      )}

      {renderFilterSection(
        '平台',
        '点击切换是否显示该平台的条目',
        $.platformCounts,
        hidePlatforms,
        'hidePlatforms'
      )}

      {renderFilterSection(
        '关联',
        '点击切换是否显示该类型的关系（实验性选项，通常情况下不应该更改此项；当有禁用值时，仅会在一个条目与其他没任何关系时，才会被过滤掉）',
        $.relateCounts,
        hideRelates,
        'hideRelates'
      )}

      <Divider />
      <ItemSetting
        switchRow
        hd='显示封面图'
        information='关闭则不显示背景图片'
        ft={
          <Switch
            accessibilityLabel='显示封面图'
            testID='subjectLinkCover'
            checked={systemStore.setting.subjectLinkCover}
            onChange={() => systemStore.switchSetting('subjectLinkCover')}
          />
        }
      />
      <ItemSetting
        switchRow
        hd='显示评分'
        information='关闭则不显示全站评分；若和封面图同时关闭，则不会在进入页面后，遍历请求每一条目的具体信息'
        ft={
          <Switch
            accessibilityLabel='显示评分'
            testID='subjectLinkRating'
            checked={systemStore.setting.subjectLinkRating}
            onChange={() => systemStore.switchSetting('subjectLinkRating')}
          />
        }
      />
      <ItemSetting
        switchRow
        hd='显示收藏状态'
        information='关闭则不会在进入页面后，遍历请求每一条目的具体收藏状态；因部分关联数据高达几百项，若不需要请慎重开启'
        ft={
          <Switch
            accessibilityLabel='显示收藏状态'
            testID='subjectLinkCollected'
            checked={systemStore.setting.subjectLinkCollected}
            onChange={() => systemStore.switchSetting('subjectLinkCollected')}
          />
        }
      />
      <ItemSetting
        switchRow
        hd='使用手机默认字体渲染页面'
        ft={
          <Switch
            accessibilityLabel='使用手机默认字体渲染页面'
            testID='subjectLinkCustomFontFamily'
            checked={systemStore.setting.subjectLinkCustomFontFamily}
            onChange={() => systemStore.switchSetting('subjectLinkCustomFontFamily')}
          />
        }
      />

      {/* <Divider />
        <View style={styles.container}>
          <Text size={16} bold>
            计算关系{' '}
          </Text>
          <BFS map={$.filterMap} />
        </View> */}
    </ActionSheet>
  )
}

export default observer(Options)
