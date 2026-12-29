/*
 * @Author: czy0729
 * @Date: 2024-01-31 17:53:10
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-29 00:00:00
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import { SegmentedControl, Switch } from '@components'
import { ItemSetting } from '@_'
import { _ } from '@stores'
import { t } from '@utils/fetch'
import {
  MODEL_RAKUEN_AUTO_LOAD_IMAGE,
  MODEL_RAKUEN_NEW_FLOOR_STYLE,
  MODEL_RAKUEN_SUB_EXPAND,
  RAKUEN_AUTO_LOAD_IMAGE,
  RAKUEN_NEW_FLOOR_STYLE,
  RAKUEN_SUB_EXPAND
} from '@constants'
import Block from '@screens/user/setting/component/block'
import {
  IconCollapse,
  IconExpandWidth,
  IconFold,
  IconImage,
  IconLayout,
  IconQuote,
  IconUser
} from '@screens/user/setting/component/icons'
import { styles } from '../styles'
import { useAsyncSetSetting, useAsyncSwitchSetting } from '../../hooks'
import { getYuqueThumbs } from '../utils'

/** 帖子 */
function Topic() {
  const { value: quote, handleSwitch: handleSwitchQuote } = useAsyncSwitchSetting('quote')
  const { value: quoteAvatar, handleSwitch: handleSwitchQuoteAvatar } =
    useAsyncSwitchSetting('quoteAvatar')
  const { value: showFixedToggleFloorBtn, handleSwitch: handleShowFixedToggleFloorBtn } =
    useAsyncSwitchSetting('showFixedToggleFloorBtn')
  const { value: wide, handleSwitch: handleSwitchWide } = useAsyncSwitchSetting('wide')
  const { value: autoLoadImageV2, handleSet: handleSetAutoLoadImageV2 } =
    useAsyncSetSetting('autoLoadImageV2')
  const { value: newFloorStyle, handleSet: handleSetNewFloorStyle } =
    useAsyncSetSetting('newFloorStyle')
  const { value: subExpand, handleSet: handleSetSubExpand } = useAsyncSetSetting('subExpand')

  /** 展开引用 */
  const elQuote = useMemo(
    () => (
      <ItemSetting
        icon={<IconQuote />}
        hd='展开引用'
        information='展开子回复中上一级的回复内容'
        ft={
          <Switch
            style={styles.switch}
            accessibilityLabel='展开引用'
            testID='quote'
            checked={quote}
            onChange={() => {
              handleSwitchQuote()

              t('超展开设置.切换', {
                title: '展开引用',
                checked: !quote
              })
            }}
          />
        }
        withoutFeedback
        thumb={getYuqueThumbs([
          '0/2022/png/386799/1661157694142-917c49b1-96f4-4d51-9cdc-a39ea80a4de5.png',
          '0/2022/png/386799/1661157697155-91a59c53-a075-423b-8116-717583a7f5f2.png'
        ])}
      />
    ),
    [handleSwitchQuote, quote]
  )

  /** 显示引用头像 */
  const elQuoteAvatar = useMemo(
    () => (
      <ItemSetting
        icon={<IconUser />}
        hd='显示引用头像'
        ft={
          <Switch
            style={styles.switch}
            accessibilityLabel='显示引用头像'
            testID='quoteAvatar'
            checked={quoteAvatar}
            onChange={() => {
              handleSwitchQuoteAvatar()

              t('超展开设置.切换', {
                title: '显示引用头像',
                checked: !quoteAvatar
              })
            }}
          />
        }
        withoutFeedback
        thumb={getYuqueThumbs([
          '0/2022/png/386799/1661157853356-0ecf0000-acd2-4faf-acfb-9804498ee85c.png',
          '0/2022/png/386799/1661157856095-60c6b420-8aba-406b-8c82-97a8360c84c1.png'
        ])}
        sub
      />
    ),
    [handleSwitchQuoteAvatar, quoteAvatar]
  )

  /** 长楼层收起按钮 */
  const elShowFixedToggleFloorBtn = useMemo(
    () => (
      <ItemSetting
        icon={<IconCollapse />}
        hd='长楼层收起按钮'
        information='当楼层展开后子楼层很多，整体处于屏幕中的时候，在底部显示收起楼层按钮'
        ft={
          <Switch
            style={styles.switch}
            accessibilityLabel='长楼层收起按钮'
            testID='showFixedToggleFloorBtn'
            checked={showFixedToggleFloorBtn}
            onChange={() => {
              handleShowFixedToggleFloorBtn()

              t('超展开设置.切换', {
                title: '长楼层收起按钮',
                checked: !showFixedToggleFloorBtn
              })
            }}
          />
        }
        withoutFeedback
      />
    ),
    [handleShowFixedToggleFloorBtn, showFixedToggleFloorBtn]
  )

  /** 楼层加宽展示 */
  const elWide = useMemo(
    () => (
      <ItemSetting
        icon={<IconExpandWidth />}
        hd='楼层加宽展示'
        ft={
          <Switch
            style={styles.switch}
            accessibilityLabel='楼层加宽展示'
            testID='wide'
            checked={wide}
            onChange={() => {
              handleSwitchWide()

              t('超展开设置.切换', {
                title: '加宽展示',
                checked: !wide
              })
            }}
          />
        }
        withoutFeedback
        thumb={getYuqueThumbs([
          '0/2022/png/386799/1661327786769-cd143b43-e267-4648-af34-179efbe052af.png',
          '0/2022/png/386799/1661327416446-79d19833-ed5c-4a44-a86e-06c00e83f12d.png'
        ])}
      />
    ),
    [handleSwitchWide, wide]
  )

  /** 图片自动加载 */
  const elAutoLoadImageV2 = useMemo(
    () => (
      <ItemSetting
        icon={<IconImage />}
        hd='图片自动加载'
        information='开启自动加载会强制加载所有图片，但因图床为用户自己选择，可能出现不稳定且图片体积大，导致加载失败或卡顿，建议谨慎开启自动加载。'
        ft={
          <SegmentedControl
            style={styles.segmentedControl}
            backgroundColor={_.select(_.colorBg, _.colorPlain)}
            size={12}
            values={RAKUEN_AUTO_LOAD_IMAGE.map(item => item.label)}
            selectedIndex={RAKUEN_AUTO_LOAD_IMAGE.findIndex(item => item.value === autoLoadImageV2)}
            onValueChange={title => {
              handleSetAutoLoadImageV2(MODEL_RAKUEN_AUTO_LOAD_IMAGE.getValue(title))

              t('超展开设置.切换', {
                title: '楼层中图片自动加载',
                value: title
              })
            }}
          />
        }
      />
    ),
    [autoLoadImageV2, handleSetAutoLoadImageV2]
  )

  /** 新楼层样式 */
  const elNewFloorStyle = useMemo(
    () => (
      <ItemSetting
        icon={<IconLayout />}
        hd='新楼层样式'
        ft={
          <SegmentedControl
            style={styles.segmentedControl}
            backgroundColor={_.select(_.colorBg, _.colorPlain)}
            size={12}
            values={RAKUEN_NEW_FLOOR_STYLE.map(item => item.label)}
            selectedIndex={RAKUEN_NEW_FLOOR_STYLE.findIndex(item => item.value === newFloorStyle)}
            onValueChange={title => {
              handleSetNewFloorStyle(MODEL_RAKUEN_NEW_FLOOR_STYLE.getValue(title))

              t('超展开设置.切换', {
                title: '新楼层样式',
                value: title
              })
            }}
          />
        }
        thumb={getYuqueThumbs([
          '0/2024/png/386799/1730186697184-5779f201-d45d-45e9-af24-75118288ad4a.png',
          '0/2024/png/386799/1730186711789-3fc50f2a-16b4-4d73-921d-aca7013ca73f.png',
          '0/2024/png/386799/1730186721241-645916b3-3ac6-46ad-a382-91a6d465f284.png'
        ])}
      />
    ),
    [handleSetNewFloorStyle, newFloorStyle]
  )

  /** 子楼层折叠 */
  const elSubExpand = useMemo(
    () => (
      <ItemSetting
        icon={<IconFold />}
        hd='子楼层折叠'
        information='子回复超过此值后折叠，需手动展开；0 代表一直折叠，因性能问题暂不提供不折叠'
        ft={
          <SegmentedControl
            style={styles.segmentedControl}
            backgroundColor={_.select(_.colorBg, _.colorPlain)}
            size={12}
            values={RAKUEN_SUB_EXPAND.map(item => item.label)}
            selectedIndex={RAKUEN_SUB_EXPAND.findIndex(item => item.value === subExpand)}
            onValueChange={title => {
              handleSetSubExpand(MODEL_RAKUEN_SUB_EXPAND.getValue(title))

              t('超展开设置.切换', {
                title: '子楼层折叠',
                value: title
              })
            }}
          />
        }
      />
    ),
    [handleSetSubExpand, subExpand]
  )

  return (
    <Block tip='帖子'>
      {elQuote}
      {quote && elQuoteAvatar}
      {elShowFixedToggleFloorBtn}
      {elWide}
      {elAutoLoadImageV2}
      {elNewFloorStyle}
      {elSubExpand}
    </Block>
  )
}

export default observer(Topic)
