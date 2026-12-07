/*
 * @Author: czy0729
 * @Date: 2025-02-19 07:52:03
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 12:00:00
 */
import { Clipboard } from 'react-native'
import { copy, info, pick } from '@utils'
import { createLogger } from '@utils/dev'
import Fetch from './fetch'

import type { STATE } from './ds'

const { err } = createLogger('WebViewLog', 'info')

/** 可复制 / 粘贴的字段白名单 */
const KEYS: (keyof typeof STATE)[] = [
  'url',
  'url2',
  'navigate',
  'referer',
  'event',
  'authorization',
  'usersPrefixed',
  'infosPrefixed',
  'distance',
  'unitDay',
  'showName'
]

export default class Action extends Fetch {
  onToggleForm = () => {
    this.setState({
      show: !this.state.show
    })
  }

  onToggleStats = () => {
    this.setState({
      showStats: !this.state.showStats
    })
  }

  onChange = (key: keyof typeof STATE, value: string) => {
    this.setState({
      [key]: value
    })
    this.save()
  }

  onToggleDetail = (value: string) => {
    this.setState({
      detail: this.state.detail === value ? '' : value
    })
  }

  onToggleName = () => {
    this.setState({
      showName: !this.state.showName
    })
    this.save()
  }

  onToggleTour = () => {
    this.setState({
      showTour: !this.state.showTour
    })
    this.save()
  }

  onToggleDefault = () => {
    this.setState({
      showDefault: !this.state.showDefault
    })
    this.save()
  }

  onCopy = () => {
    copy(JSON.stringify(pick(this.state, KEYS)), '已复制')
  }

  onPaste = async () => {
    try {
      const content = await Clipboard.getString()
      if (content) {
        const state = pick(JSON.parse(content) as Partial<typeof STATE>, KEYS)
        if (Object.keys(state).length) {
          this.setState({
            ...state
          })
          this.save()
          info('应用成功')

          return
        }
      }
    } catch (error) {
      // 剪贴板内容可能是任意文本, 只记录解析失败本身
      err('onPaste', error)
    }

    info('应用失败')
  }
}
