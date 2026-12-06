/*
 * @Author: czy0729
 * @Date: 2024-12-31 00:46:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:34:42
 */
import { observable } from 'mobx'
import Store from '@utils/store'
import { STATE } from './ds'

import type { Params } from '../types'

export default class State extends Store<typeof STATE> {
  params: Params

  state = observable(STATE)
}
