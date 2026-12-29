/*
 * @Author: czy0729
 * @Date: 2023-11-22 13:03:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-17 05:43:04
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Modal, SegmentedControl, Switch, Text } from '@components'
import { ItemSetting } from '@_'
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
      <View style={styles.body}>
        <Text style={_.mt.sm} type='sub' size={12} bold>
          UI
        </Text>

        <ItemSetting
          hd='布局'
          hdSize={14}
          ft={
            !!_loaded && (
              <SegmentedControl
                style={styles.segmentedControl}
                size={12}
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
          hdSize={14}
          ft={
            !!_loaded && (
              <SegmentedControl
                style={styles.segmentedControl}
                size={12}
                values={['2', '3', '4']}
                selectedIndex={Number(configs.layoutGridNums - 2)}
                onValueChange={$.onSwitchLayoutGridNums}
              />
            )
          }
        />

        <Text style={_.mt.md} type='sub' size={12} bold>
          视频菜单
          <Text type='sub' size={12}>
            {' '}
            (目前貌似只有弹弹Play是可用的)
          </Text>
        </Text>
        <ItemSetting
          hd={ACTION_DDPLAY}
          hdSize={14}
          information={URL_TEMPLATES[ACTION_DDPLAY]}
          ft={
            <Switch
              style={styles.switch}
              accessibilityLabel={ACTION_DDPLAY}
              testID='showDDPlay'
              checked={configs.showDDPlay}
              onChange={() => $.onSwitchConfig('showDDPlay')}
            />
          }
        />

        <ItemSetting
          style={_.mt._sm}
          hd={ACTION_POTPLAYER}
          hdSize={14}
          information={URL_TEMPLATES[ACTION_POTPLAYER]}
          ft={
            <Switch
              style={styles.switch}
              accessibilityLabel={ACTION_POTPLAYER}
              testID='showPotPlayer'
              checked={configs.showPotPlayer}
              onChange={() => $.onSwitchConfig('showPotPlayer')}
            />
          }
        />

        <ItemSetting
          style={_.mt._sm}
          hd={ACTION_VLC}
          hdSize={14}
          information={URL_TEMPLATES[ACTION_VLC]}
          ft={
            <Switch
              style={styles.switch}
              accessibilityLabel={ACTION_VLC}
              testID='showVLC'
              checked={configs.showVLC}
              onChange={() => $.onSwitchConfig('showVLC')}
            />
          }
        />

        <ItemSetting
          style={_.mt._sm}
          hd={ACTION_MPV}
          hdSize={14}
          information={URL_TEMPLATES[ACTION_MPV]}
          ft={
            <Switch
              style={styles.switch}
              accessibilityLabel={ACTION_MPV}
              testID='showMPV'
              checked={configs.showMPV}
              onChange={() => $.onSwitchConfig('showMPV')}
            />
          }
        />

        {WEB && (
          <>
            <Text style={_.mt.md} type='sub' size={12} bold>
              浏览器插件
            </Text>
            <ItemSetting
              hd='Local Explorer'
              hdSize={14}
              information='出于安全原因，浏览器不允许访问本地资源。若浏览器安装了此插件，即可通过外部调用方式使用本地资源管理器，直接打开文件夹。点击上方提示按钮进一步了解。'
              ft={
                <Switch
                  style={styles.switch}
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
      </View>
    </Modal>
  )
}

export default observer(Config)
