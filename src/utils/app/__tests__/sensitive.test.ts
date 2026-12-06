/*
 * @Author: czy0729
 * @Date: 2026-12-05 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 00:00:00
 *
 * 验证敏感词检测: 非字符串短路、命中全部词、解密失败后的可恢复性与懒加载只解密一次
 */
jest.mock('../../thirdParty/crypto', () => {
  const get = jest.fn(() => '["敏感词","另一个词"]')
  const set = jest.fn()

  return { __esModule: true, default: { get, set }, get, set }
})

import Crypto from '../../thirdParty/crypto'
import { detectSensitiveWords } from '../sensitive'

const mockGet = Crypto.get as jest.Mock

describe('detectSensitiveWords', () => {
  it('首次解密失败后允许重试', () => {
    // 独立加载一份模块实例, 不依赖「本文件首个执行」这一隐含条件
    jest.isolateModules(() => {
      const crypto = require('../../thirdParty/crypto') as { get: jest.Mock }
      const { detectSensitiveWords: detect } = require('../sensitive') as {
        detectSensitiveWords: (input: string) => string[]
      }

      // isolate 内 require 到的 mock 与外层是同一实例, 用完需恢复实现
      const original = crypto.get.getMockImplementation()
      crypto.get.mockImplementationOnce(() => {
        throw new Error('decrypt failed')
      })
      expect(detect('包含敏感词的文本')).toEqual([])

      crypto.get.mockReturnValue('["敏感词"]')
      expect(detect('包含敏感词的文本')).toEqual(['敏感词'])
      crypto.get.mockImplementation(original || (() => '["敏感词","另一个词"]'))
    })
  })

  it('返回命中的全部敏感词', () => {
    expect(detectSensitiveWords('敏感词与另一个词')).toEqual(['敏感词', '另一个词'])
  })

  it('成功加载后不再重复解密', () => {
    // 先确保词库已加载, 不依赖本用例之外的执行顺序
    detectSensitiveWords('先加载词库')
    const calls = mockGet.mock.calls.length
    detectSensitiveWords('再次包含敏感词')

    expect(mockGet.mock.calls.length).toBe(calls)
  })

  it('非字符串与空值短路, 且不触发解密', () => {
    // 必须在未加载词库的隔离实例里断言, 否则「先取词库再判断」的回归也会绿
    jest.isolateModules(() => {
      const crypto = require('../../thirdParty/crypto') as { get: jest.Mock }
      const { detectSensitiveWords: detect } = require('../sensitive') as {
        detectSensitiveWords: (input: string) => string[]
      }

      crypto.get.mockClear()
      expect(detect('')).toEqual([])
      expect(detect(undefined as unknown as string)).toEqual([])
      expect(detect(123 as unknown as string)).toEqual([])

      expect(crypto.get).not.toHaveBeenCalled()
    })
  })
})
