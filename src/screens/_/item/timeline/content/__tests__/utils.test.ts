/*
 * @Author: czy0729
 * @Date: 2026-12-31 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 00:00:00
 *
 * 时间胶囊贴贴参数
 */
import { getLikesProps } from '../utils'

jest.mock('../../ds', () => ({ LIKES_OFFSETS: { x: 46 } }))

describe('getLikesProps', () => {
  it('带上贴贴操作凭证和偏移', () => {
    expect(
      getLikesProps({ mainId: 'topic', relatedId: 'reply', type: 3 } as never, 'mock-formhash')
    ).toEqual({
      show: true,
      topicId: 'topic',
      id: 'reply',
      formhash: 'mock-formhash',
      likeType: 3,
      offsets: { x: 46 }
    })
  })
})
