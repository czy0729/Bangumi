/*
 * @Author: czy0729
 * @Date: 2023-04-21 20:52:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-30 05:21:20
 */
import { observable } from 'mobx'
import { postTask, titleCase } from '@utils'
import { logger } from '@utils/dev'
import Store from '@utils/store'
import { LOADED, NAMESPACE, STATE } from './init'

type CacheKey = keyof typeof LOADED

export default class State extends Store<typeof STATE> {
  private _namespace = NAMESPACE
  private _loaded = LOADED

  state = observable(STATE)

  private reads = new Map<CacheKey, Promise<unknown>>()

  init = async (key: CacheKey, async?: boolean) => {
    if (!key) return false
    if (this._loaded[key]) return true
    const pending = this.reads.get(key)
    if (pending) return pending

    if (async) {
      postTask(() => this.init(key), 0)
      return false
    }

    const read = this.readStorage([key], NAMESPACE)
    this.reads.set(key, read)
    try {
      const result = await read
      this._loaded[key] = true
      return result
    } finally {
      this.reads.delete(key)
    }
  }

  save = (key: CacheKey) => {
    return this.setStorage(key, undefined, this._namespace)
  }

  log = (...arg: unknown[]) => {
    logger.log(`${titleCase(this._namespace)}Store`, ...arg)
  }

  error = (...arg: unknown[]) => {
    logger.error(`${titleCase(this._namespace)}Store`, ...arg)
  }
}
