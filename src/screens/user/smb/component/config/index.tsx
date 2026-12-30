/*
 * @Author: czy0729
 * @Date: 2023-11-22 13:03:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-17 05:43:04
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Modal, ScrollView, Switch } from '@components'
import { ItemSetting, ItemSettingSegmented, SettingText } from '@_'
import { _, useStore } from '@stores'
import { open } from '@utils'
import { HTML_SINGLE_DOC, WEB } from '@constants'
import {
  ACTION_DDPLAY,
  ACTION_MPV,
  ACTION_POTPLAYER,
  ACTION_VLC,
  URL_TEMPLATES
} from '../item/folder-ep/ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function Config() {
  const { $ } = useStore<Ctx>()

  const styles = memoStyles()

  const { _loaded, configVisible, configs } = $.state

  return (
    <Modal style={styles.modal} visible={configVisible} title='通用配置' onClose={$.onCloseConfig}>
      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
        <View style={_.mt.sm}>
          <SettingText role='heading'>UI</SettingText>
        </View>

        <ItemSetting
          hd='布局'
          ft={
            !!_loaded && (
              <ItemSettingSegmented
                values={['列表', '网格']}
                selectedIndex={configs.layoutList ? 0 : 1}
                onValueChange={label => {
                  if (
                    (configs.layoutList === false && label === '列表') ||
                    (configs.layoutList === true && label === '网格')
                  ) {
                    $.onSwitchConfig('layoutList')
                  }
                }}
              />
            )
          }
        />

        <ItemSetting
          show={!configs.layoutList}
          hd='列数'
          ft={
            !!_loaded && (
              <ItemSettingSegmented
                values={['2', '3', '4']}
                selectedIndex={Number(configs.layoutGridNums - 2)}
                onValueChange={$.onSwitchLayoutGridNums}
              />
            )
          }
        />

        <View style={_.mt.md}>
          <SettingText role='heading'>
            视频菜单 <SettingText role='description'>(目前貌似只有弹弹Play是可用的)</SettingText>
          </SettingText>
        </View>
        <ItemSetting
          switchRow
          hd={ACTION_DDPLAY}
          information={URL_TEMPLATES[ACTION_DDPLAY]}
          ft={
            <Switch
              accessibilityLabel={ACTION_DDPLAY}
              testID='showDDPlay'
              checked={configs.showDDPlay}
              onChange={() => $.onSwitchConfig('showDDPlay')}
            />
          }
        />

        <ItemSetting
          switchRow
          hd={ACTION_POTPLAYER}
          information={URL_TEMPLATES[ACTION_POTPLAYER]}
          ft={
            <Switch
              accessibilityLabel={ACTION_POTPLAYER}
              testID='showPotPlayer'
              checked={configs.showPotPlayer}
              onChange={() => $.onSwitchConfig('showPotPlayer')}
            />
          }
        />

        <ItemSetting
          switchRow
          hd={ACTION_VLC}
          information={URL_TEMPLATES[ACTION_VLC]}
          ft={
            <Switch
              accessibilityLabel={ACTION_VLC}
              testID='showVLC'
              checked={configs.showVLC}
              onChange={() => $.onSwitchConfig('showVLC')}
            />
          }
        />

        <ItemSetting
          switchRow
          hd={ACTION_MPV}
          information={URL_TEMPLATES[ACTION_MPV]}
          ft={
            <Switch
              accessibilityLabel={ACTION_MPV}
              testID='showMPV'
              checked={configs.showMPV}
              onChange={() => $.onSwitchConfig('showMPV')}
            />
          }
        />

        {WEB && (
          <>
            <View style={_.mt.md}>
              <SettingText role='heading'>浏览器插件</SettingText>
            </View>
            <ItemSetting
              switchRow
              hd='Local Explorer'
              information='出于安全原因，浏览器不允许访问本地资源。若浏览器安装了此插件，即可通过外部调用方式使用本地资源管理器，直接打开文件夹。点击上方提示按钮进一步了解。'
              ft={
                <Switch
                  accessibilityLabel='Local Explorer'
                  testID='showOpenLocalFolder'
                  checked={configs.showOpenLocalFolder}
                  onChange={() => $.onSwitchConfig('showOpenLocalFolder')}
                />
              }
              onInfoPress={() => {
                open(`${HTML_SINGLE_DOC('nogol0viqd1flhqt')}#DuNXM`)
              }}
            />
          </>
        )}
      </ScrollView>
    </Modal>
  )
}

export default observer(Config)
