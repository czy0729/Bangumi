/*
 * @Author: czy0729
 * @Date: 2025-01-14 16:24:15
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:33:38
 */
import { observable } from 'mobx'
import Store from '@utils/store'
import { STATE } from './ds'

import type { Params } from '../types'

export default class State extends Store<typeof STATE> {
  params: Params

  state = observable(STATE)
}
