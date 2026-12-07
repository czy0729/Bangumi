/*
 * @Author: czy0729
 * @Date: 2023-09-23 05:28:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 19:30:00
 */
import { getDirectoryContents } from '@utils/thirdParty/webdav'
import { alert, asc, desc, info, loading } from '@utils'
import { createLogger } from '@utils/dev'
import { queue } from '@utils/fetch'
import { getFileMediaType, matchTags } from './utils'

import type { SubjectId } from '@types'
import type { SMBListItem, SMBRawItem, WebDAVRawItem } from '../types'

type WebDAVClientOptions = {
  url: string
  username?: string
  password?: string
}

/** 连接后延迟扫描, 给客户端登录握手留时间 */
export const WEBDAV_CONNECT_DELAY = 1000

const { err } = createLogger('SMB/webdav', 'info')

let webDAVClientOptions: WebDAVClientOptions | null = null

/**
 * 使用 webDAV 服务获取文件夹信息
 * 直接把原始数据转换为 SMB 模式的数据, 走相同的逻辑
 * */
export function webDAVList(
  config: {
    ip?: any
    port?: any
    sharedFolder?: any
    username?: any
    password?: any
    path?: any
  } = {}
): Promise<SMBListItem[]> {
  return new Promise(async resolve => {
    webDAVClientOptions = null

    let host = String(config.ip)
    if (host.indexOf('http') !== 0) host = `http://${host}`

    if (config.port) host += `:${config.port}`
    const url = [host, config.sharedFolder].filter(item => !!item).join('/')

    webDAVClientOptions = {
      url,
      username: config.username,
      password: config.password
    }
    info('连接 webDAV...')

    setTimeout(async () => {
      const data: SMBListItem[] = []
      try {
        // path 缺失时 split 会抛错, 必须保证外层 Promise 一定 settle, 否则连接一直等待
        const _path = String(config.path || '')
          .split(',')
          .filter(Boolean)
        for (let i = 0; i < _path.length; i += 1) {
          const list = await _webDAVList(_path[i])
          if (list) data.push(...list)
        }
      } catch (error) {
        err('webDAVList', error)
      } finally {
        webDAVClientOptions = null
        resolve(data)
      }
    }, WEBDAV_CONNECT_DELAY)
  })
}

function _webDAVList(path = ''): Promise<SMBListItem[] | false> {
  return new Promise(async resolve => {
    if (!webDAVClientOptions) {
      resolve(false)
      return
    }

    const { url, username, password } = webDAVClientOptions

    try {
      const items = (await getDirectoryContents(url, {
        username,
        password,
        path
      })) as WebDAVRawItem[]
      if (!items?.length) {
        webDAVClientOptions = null

        alert('读取文件夹失败')
        resolve(false)
        return
      }

      const list: SMBListItem[] = items
        .map(item => webDAVToSMB(item))
        .filter(item => !item.hidden && item.isDirectory && item.name !== '.' && item.name !== '..')
        .map(item => ({
          name: item.name,
          lastModified: item.lastModified,
          path,

          // lazy
          list: [],
          ids: [],
          tags: []
        }))

      const hide = loading('扫描文件夹中...')
      await queue(
        list.map(
          item => () =>
            new Promise<void>(async rsl => {
              try {
                const items = (await getDirectoryContents(url, {
                  username,
                  password,
                  path: `/${path}${path ? '/' : ''}${item.name}`
                })) as WebDAVRawItem[]

                const list = items.map(item => webDAVToSMB(item))
                item.list = list
                  .filter(
                    item =>
                      !item.hidden &&
                      item.name !== '.' &&
                      item.name !== '..' &&
                      !item.name.includes('DS_Store')
                  )
                  .map(item => ({
                    name: item.name,
                    type: item.isDirectory ? 'folder' : getFileMediaType(item.name),
                    lastModified: item.lastModified
                  }))
                  .sort((a, b) => asc(a.name, b.name))

                // subjects
                let ids: SubjectId[] = []
                if (typeof item.name === 'string') {
                  const temp = item.name.toLocaleLowerCase().match(/bangumi-\d+/g)
                  if (temp) {
                    temp.forEach(item => {
                      const id = Number(item.replace('bangumi-', ''))
                      if (id && !ids.includes(id)) ids.push(id)
                    })
                  }
                }

                if (!ids.length) {
                  ids = list
                    .filter(item => /^\d+\.bgm(\.txt)?$/.test(item.name.toLocaleLowerCase()))
                    .sort((a, b) => desc(a.name, b.name))
                    .map(item =>
                      Number(item.name.toLocaleLowerCase().replace(/(\.bgm)|(\.txt)/g, ''))
                    )
                }

                item.ids = ids

                // tags
                item.tags = matchTags(`${item.name} ${list[0]?.name || ''}`)

                rsl()
              } catch (error) {
                rsl()
              }
            })
        )
      )
      hide()

      resolve(list)
    } catch {}
  })
}

function webDAVToSMB(item: WebDAVRawItem): SMBRawItem {
  const isDirectory = item.type === 'directory'
  return {
    size: isDirectory ? '0' : String(item.size),
    hidden: false,
    readOnly: false,
    createTime: '',
    shortName: '',
    isDirectory,
    lastModified: item.lastmod,
    name: item.basename
  }
}
