/*
 * @Author: czy0729
 * @Date: 2022-05-11 19:23:35
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-25 05:15:48
 */
import { observable } from 'mobx'
import Store from '@utils/store'
import { createSubjectThrottle } from '../throttle'
import { STATE } from './ds'

import type { Params } from '../types'

export default class State extends Store<typeof STATE> {
  /** 路由参数 */
  params: Params

  /** 页面状态 */
  state = observable(STATE)

  /** 当前页面进入标识 */
  protected entry = 0

  /** 条目页节流 (冷却与配额) */
  protected throttle = createSubjectThrottle()
}
