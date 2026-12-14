/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * Content 对外传参: 贴贴操作凭证不能被漏传
 */
import React from 'react'
import Content from '../index'

const TestRenderer = jest.requireActual('react-test-renderer')

// React 19 要求显式声明 act 测试环境
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const mockLikesProps: { value?: { formhash?: string } } = {}

// 子组件与 store 依赖较重, 只保留与本次断言相关的 Likes
jest.mock('react-native', () => ({ View: 'View' }))
jest.mock('../../../../base', () => ({
  InView: ({ children }: { children?: React.ReactNode }) => children,
  Likes: (props: { formhash?: string }) => {
    mockLikesProps.value = props
    return null
  }
}))
jest.mock('../../desc', () => () => null)
jest.mock('../../images', () => () => null)
jest.mock('../../p', () => () => null)
jest.mock('../../ds', () => ({ LIKES_OFFSETS: { x: 46 } }))
const PROPS = {
  navigation: {} as never,
  image: [] as string[],
  p1: { text: '', url: '' },
  p2: { text: '' },
  p3: { text: [] as string[], url: [] as string[] },
  p4: { text: '' },
  subject: '',
  subjectId: 0,
  comment: '',
  reply: { count: '', url: '', content: '' },
  like: { mainId: '', relatedId: '', type: 0 } as never,
  userId: '',
  avatarSrc: '',
  type: '动画' as const,
  formhash: 'mock-formhash',
  index: 0,
  y: 1,
  onNavigate: () => {}
}

describe('Content', () => {
  it('贴贴带上 formhash', () => {
    TestRenderer.act(() => {
      TestRenderer.create(<Content {...PROPS} />)
    })

    expect(mockLikesProps.value?.formhash).toBe('mock-formhash')
  })
})
