/*
 * @Author: czy0729
 * @Date: 2026-12-04 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-04 05:36:38
 *
 * 验证小圣杯 advance 数据拉取: 请求地址、对象校验与异常兜底
 */

// HOST_DOGE 运行时来自加密配置, 测试固定域名
jest.mock('@constants/cdn', () => ({
  HOST_DOGE: 'https://doge.test'
}))

import { axios } from '@utils/thirdParty'
import { getData } from '../utils'

const mockAxios = axios as jest.Mock

beforeEach(() => {
  mockAxios.mockReset()
})

describe('getData', () => {
  it('返回对象时原样透出', async () => {
    const data = { 1: { name: 'A' } }
    mockAxios.mockResolvedValue({ data })

    await expect(getData()).resolves.toBe(data)
  })

  it('请求固定走 advance.json', async () => {
    mockAxios.mockResolvedValue({ data: {} })

    await getData()

    expect(mockAxios).toHaveBeenCalledWith({
      method: 'get',
      url: 'https://doge.test/advance.json'
    })
  })

  it('返回非对象时兜底为空对象', async () => {
    mockAxios.mockResolvedValue({ data: 'invalid' })

    await expect(getData()).resolves.toEqual({})
  })

  it('data 为 null 时兜底为空对象', async () => {
    mockAxios.mockResolvedValue({ data: null })

    await expect(getData()).resolves.toEqual({})
  })

  it('请求异常时兜底为空对象', async () => {
    mockAxios.mockRejectedValue(new Error('network'))

    await expect(getData()).resolves.toEqual({})
  })
})
