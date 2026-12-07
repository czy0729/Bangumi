/*
 * @Author: czy0729
 * @Date: 2026-12-08 16:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 16:30:00
 *
 * searchEncore: devtools 场景按契约返回 null
 */
jest.mock('../../dom', () => ({
  isDevtoolsOpen: jest.fn()
}))

jest.mock('../../thirdParty', () => ({
  axios: jest.fn()
}))

import { isDevtoolsOpen } from '../../dom'
import { searchEncoreGroupTopics } from '../index'

describe('searchEncore', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('devtools 打开时返回 null 而不是 reject', async () => {
    ;(isDevtoolsOpen as jest.Mock).mockReturnValue(true)

    await expect(searchEncoreGroupTopics({ q: '测试' })).resolves.toBeNull()
  })
})
