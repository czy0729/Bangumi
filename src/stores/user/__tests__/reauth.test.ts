/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 自动授权的会话校验和并发控制
 */
jest.mock('../computed', () => ({ __esModule: true, default: class {} }))
jest.mock('../common', () => ({}))
jest.mock('../init', () => ({}))
jest.mock('../../ds', () => ({}))
jest.mock('../../rakuen', () => ({}))
jest.mock('@constants', () => ({ M1: 60 }))
jest.mock('@utils/kv', () => ({}))
jest.mock('@utils/request', () => ({}))
jest.mock('@utils/fetch.v0', () => ({}))
jest.mock('@utils/thirdParty', () => ({}))
jest.mock('@utils/throttle', () => ({
  createCooldown: () => ({ cooling: jest.fn(async () => false), mark: jest.fn() })
}))
jest.mock('@utils', () => ({
  getFormhash: () => 'form',
  getTimestamp: () => 1,
  info: jest.fn(),
  loading: () => jest.fn(),
  urlStringify: () => ''
}))
jest.mock('@utils/proxy', () => ({
  axiosWithProxy: jest.fn(),
  axiosWithProxyRedirect: jest.fn(async () => ({ redirectUrl: 'redirect' })),
  parseOAuthCode: () => 'code'
}))

import { axiosWithProxy } from '@utils/proxy'
import Action from '../action'

const request = axiosWithProxy as jest.Mock
const valid = { access_token: 'new', token_type: 'Bearer', user_id: 1 }

function setup() {
  const user: any = new Action()
  user.myUserId = 1
  user.userCookie = { cookie: 'session' }
  user.accessToken = { ...valid, access_token: 'old' }
  user.clearState = jest.fn()
  user.setState = jest.fn(patch => Object.assign(user, patch))
  user.save = jest.fn()
  user.setOutdate()
  request.mockReset().mockResolvedValueOnce({ data: 'html' })
  return user
}

describe('reOauth', () => {
  it('并发授权只交换一次令牌，成功后按账号冷却', async () => {
    const user = setup()
    request.mockResolvedValueOnce({ status: 200, data: valid })
    await expect(Promise.all([user.reOauth(), user.reOauth()])).resolves.toEqual([true, true])
    expect(request).toHaveBeenCalledTimes(2)
    expect(user.tokenExpired).toBe(false)
    expect(user.oauthCooldown.mark).toHaveBeenCalledWith(1)
    user.oauthCooldown.cooling.mockResolvedValueOnce(true)
    await expect(user.reOauth()).resolves.toBe(false)
    expect(request).toHaveBeenCalledTimes(2)
  })

  it.each([{}, { ...valid, user_id: 2 }, { ...valid, access_token: '' }])(
    '无效或其他用户的响应不更新当前授权 %p',
    async data => {
      const user = setup()
      request.mockResolvedValueOnce({ status: 200, data })
      await expect(user.reOauth()).resolves.toBe(false)
      expect(user.accessToken.access_token).toBe('old')
      expect(user.save).not.toHaveBeenCalled()
      expect(user.oauthCooldown.mark).not.toHaveBeenCalled()
    }
  )

  it('等待授权时切换用户丢弃旧结果', async () => {
    const user = setup()
    request.mockImplementationOnce(async () => {
      user.accessToken = { access_token: 'another', user_id: 2 }
      return { status: 200, data: valid }
    })
    await expect(user.reOauth()).resolves.toBe(false)
    expect(user.save).not.toHaveBeenCalled()
  })
})
