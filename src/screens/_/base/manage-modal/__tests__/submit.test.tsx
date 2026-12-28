/*
 * @Author: czy0729
 * @Date: 2026-12-28 15:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 15:00:00
 *
 * 提交结果、翻面完成与关窗时序
 */
import { collectionStore, userStore } from '@stores'
import { feedback, info, timing } from '@utils'
import { useManageModal } from '../hooks'
import Submit from '../submit'

jest.mock('react-native', () => ({ ...jest.requireActual('react-native'), Pressable: 'Pressable' }))
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: 'AnimatedView' },
  Easing: { linear: jest.fn() },
  useSharedValue: (value: number) => jest.requireActual('react').useRef({ value }).current,
  useAnimatedStyle: (read: () => unknown) => read(),
  interpolateColor: (value: number, _range: number[], colors: string[]) => colors[value]
}))
jest.mock('mobx-react', () => ({ observer: (component: unknown) => component }))
jest.mock('@components', () => ({
  Button: 'Button',
  Flex: Object.assign(({ children }) => children, { Item: 'Item' }),
  Iconfont: 'Iconfont',
  Text: 'Text',
  ActivityIndicator: 'Spinner'
}))
jest.mock('@constants', () => ({
  IOS: true,
  COLLECTION_STATUS: [{ value: 'collect' }],
  MODEL_COLLECTION_STATUS: { getLabel: () => '看过' },
  MODEL_PRIVATE: { getLabel: () => '公开', getValue: () => '0' }
}))
jest.mock('@stores', () => ({
  _: {
    mt: {},
    colorMain: 'main',
    colorWarning: 'warning',
    select: (light: string) => light,
    device: (phone: number) => phone,
    r: (value: number) => value,
    create: (styles: object) => styles
  },
  collectionStore: {
    collection: jest.fn(),
    fetchCollection: jest.fn(),
    readCollectionV0: jest.fn().mockResolvedValue(null),
    removeCollection: jest.fn(),
    removeStatus: jest.fn()
  },
  subjectStore: {},
  systemStore: { setting: {} },
  userStore: { myUserId: 7, tags: () => ({}), removeCollection: jest.fn() }
}))
jest.mock('@utils/throttle', () => jest.requireActual('@utils/throttle/timer'))
jest.mock('@utils', () => ({
  timing: jest.fn((value: number) => value),
  feedback: jest.fn(),
  info: jest.fn(),
  getTimestamp: () => 1,
  setStorage: jest.fn(),
  HTMLDecode: (value: string) => value,
  getStorage: jest.fn(),
  getType: (label: string) => (label === '读过' ? 'warning' : 'main')
}))

const { create, act } = jest.requireActual('react-test-renderer')
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
const close = jest.fn()
const submit = jest.fn()
let renderer: any
function Probe({ flip, id }: { flip: boolean; id: string }) {
  const form = useManageModal({
    visible: true,
    subjectId: id,
    status: 'collect',
    action: '读',
    flipOnSubmit: flip,
    onSubmit: submit,
    onClose: close
  })
  return (
    <Submit
      disabled={form.submitting}
      flipKey={form.flipKey}
      flipLabel={form.flipLabel}
      privacy={form.privacy}
      onTogglePrivacy={form.handleTogglePrivacy}
      onFlipEnd={form.handleFlipEnd}
      onSubmit={form.handleSubmit}
    />
  )
}
const press = () => renderer.root.findByType('Pressable').props
async function render(flip: boolean = true, id: string = '1') {
  await act(async () => {
    const element = <Probe flip={flip} id={id} />
    if (renderer) renderer.update(element)
    else renderer = create(element)
  })
}

beforeEach(() => {
  jest.useFakeTimers()
  ;(collectionStore.fetchCollection as jest.Mock)
    .mockReset()
    .mockResolvedValueOnce({ code: 400, error: 'Nothing found' })
  submit.mockReset().mockResolvedValue(true)
})
afterEach(() => {
  if (renderer) act(() => renderer.unmount())
  renderer = undefined
  jest.clearAllMocks()
  jest.useRealTimers()
})

const current = {
  user: { id: 7 },
  status: { type: 'collect' },
  rating: 0,
  tag: [],
  comment: '',
  private: 0
}

it.each([
  undefined,
  {},
  { ...current, user: undefined },
  { ...current, user: { id: 8 } },
  { ...current, private: undefined },
  { ...current, tag: null },
  { ...current, rating: undefined },
  { ...current, comment: undefined },
  { code: 400, error: 'Bad request' }
])('回填不完整 %j 不清空本地数据且不阻止提交', async data => {
  ;(collectionStore.fetchCollection as jest.Mock).mockReset().mockResolvedValue(data)
  await render(false)
  await act(async () => press().onPress())
  expect(submit).toHaveBeenCalledTimes(1)
  expect(collectionStore.removeCollection).not.toHaveBeenCalled()
  expect(collectionStore.removeStatus).not.toHaveBeenCalled()
  expect(userStore.removeCollection).not.toHaveBeenCalled()
})

it('读取中按当前表单完整提交，迟到的未收藏响应不再清理缓存', async () => {
  let resolve: (data: unknown) => void
  ;(collectionStore.fetchCollection as jest.Mock).mockReset().mockReturnValue(
    new Promise(done => {
      resolve = done
    })
  )
  await render(false)
  await act(async () => press().onPress())
  expect(submit).toHaveBeenCalledWith({
    subjectId: '1',
    status: 'collect',
    rating: 0,
    tags: '',
    comment: '',
    privacy: '0'
  })
  await act(async () => resolve({ code: 400, error: 'Nothing found' }))
  expect(collectionStore.removeCollection).not.toHaveBeenCalled()
  expect(collectionStore.removeStatus).not.toHaveBeenCalled()
  expect(userStore.removeCollection).not.toHaveBeenCalled()
})

it('本人完整空字段可以提交', async () => {
  ;(collectionStore.fetchCollection as jest.Mock).mockReset().mockResolvedValue(current)
  await render(false)
  await act(async () => press().onPress())
  expect(submit).toHaveBeenCalledWith({
    subjectId: '1',
    status: 'collect',
    rating: 0,
    tags: '',
    comment: '',
    privacy: '0'
  })
})

it('明确未收藏可新建，提交回调缺少成功结果不关窗', async () => {
  submit.mockResolvedValueOnce(undefined)
  await render(false)
  await act(async () => press().onPress())
  expect(submit).toHaveBeenCalledTimes(1)
  expect(close).not.toHaveBeenCalled()
})

it('等待 v0 时提交完整预填值，提交失败后迟到的回填不改变重试内容', async () => {
  let resolve: (data: unknown) => void
  ;(collectionStore.collection as jest.Mock).mockReturnValueOnce({
    ...current,
    _loaded: 1,
    rating: 8,
    tag: ['A', 'B'],
    comment: '原文',
    private: 1
  })
  ;(collectionStore.fetchCollection as jest.Mock).mockReset().mockResolvedValue({ code: 404 })
  ;(collectionStore.readCollectionV0 as jest.Mock).mockReturnValueOnce(
    new Promise(done => {
      resolve = done
    })
  )
  submit.mockResolvedValueOnce(false)
  await render(false)
  await act(async () => press().onPress())
  const values = {
    subjectId: '1',
    status: 'collect',
    rating: 8,
    tags: 'A B',
    comment: '原文',
    privacy: '1'
  }
  expect(submit).toHaveBeenNthCalledWith(1, values)
  await act(async () => resolve(current))
  await act(async () => press().onPress())
  expect(submit).toHaveBeenNthCalledWith(2, values)
})

it('打开后切换账号禁止沿用旧表单提交', async () => {
  await render(false)
  Object.assign(userStore, { myUserId: 8 })
  try {
    await act(async () => press().onPress())
    expect(submit).not.toHaveBeenCalled()
  } finally {
    Object.assign(userStore, { myUserId: 7 })
  }
})

it('旧接口 404 且 v0 回查无结果时不清空本地数据且仍可提交', async () => {
  ;(collectionStore.fetchCollection as jest.Mock).mockReset().mockResolvedValue({
    code: 404,
    error: 'HTTP 404'
  })
  await render(false)
  await act(async () => press().onPress())
  expect(submit).toHaveBeenCalledTimes(1)
  expect(collectionStore.removeCollection).not.toHaveBeenCalled()
  expect(collectionStore.removeStatus).not.toHaveBeenCalled()
})

it('旧接口请求异常时仍可提交', async () => {
  ;(collectionStore.fetchCollection as jest.Mock).mockReset().mockRejectedValue(new Error('timeout'))
  await render(false)
  await act(async () => press().onPress())
  expect(submit).toHaveBeenCalledTimes(1)
})

it('旧接口响应无法识别时仍可提交', async () => {
  ;(collectionStore.fetchCollection as jest.Mock).mockReset().mockResolvedValue({})
  await render(false)
  await act(async () => press().onPress())
  expect(submit).toHaveBeenCalledTimes(1)
})

it('翻面成功展示回查状态，动画完成后停留再关窗', async () => {
  await render()
  ;(collectionStore.fetchCollection as jest.Mock).mockResolvedValueOnce({
    status: { type: 'collect' }
  })
  await act(async () => Promise.all([press().onPress(), press().onPress()]))
  expect(submit).toHaveBeenCalledTimes(1)
  expect(press().accessibilityLabel).toBe('读过')
  expect(press().disabled).toBe(true)
  expect(feedback).toHaveBeenCalledTimes(1)
  expect(renderer.root.findAllByType('Spinner')).toHaveLength(0)
  const finish = (timing as jest.Mock).mock.calls.find(([, , cb]) => cb)[2]
  act(() => jest.advanceTimersByTime(2000))
  expect(close).not.toHaveBeenCalled()
  act(() => finish(true))
  act(() => jest.advanceTimersByTime(719))
  expect(close).not.toHaveBeenCalled()
  act(() => jest.advanceTimersByTime(1))
  expect(close).toHaveBeenCalledTimes(1)
})

it('慢请求进入加载后成功翻面，更新文案立即复位', async () => {
  await render()
  let resolve: (result: boolean) => void
  submit.mockImplementationOnce(
    () =>
      new Promise(done => {
        resolve = done
      })
  )
  act(() => {
    void press().onPress()
  })
  act(() => jest.advanceTimersByTime(160))
  expect(renderer.root.findAllByType('Spinner')).toHaveLength(1)
  await act(async () => resolve(true))
  const before = renderer.root.findAllByType('AnimatedView')[1]
  const updateText = before.findByType('Text')
  expect(updateText.props.children).toBe('更新')
  expect(updateText.parent.props.style).toEqual({ opacity: 1 })
  expect(renderer.root.findAllByType('Spinner')).toHaveLength(0)
  expect(press().accessibilityLabel).toBe('已更新')
})

it('慢请求延迟展示加载，失败可重试，普通入口成功直接关闭', async () => {
  await render(false)
  let resolve: (result: boolean) => void
  submit.mockImplementationOnce(
    () =>
      new Promise(done => {
        resolve = done
      })
  )
  act(() => {
    void press().onPress()
  })
  act(() => jest.advanceTimersByTime(159))
  expect(renderer.root.findAllByType('Spinner')).toHaveLength(0)
  act(() => jest.advanceTimersByTime(1))
  expect(renderer.root.findAllByType('Spinner')).toHaveLength(1)
  await act(async () => resolve(false))
  expect(press().disabled).toBe(false)
  expect(info).toHaveBeenCalledWith('更新失败，请重试')
  expect(close).not.toHaveBeenCalled()
  await act(async () => press().onPress())
  expect(close).toHaveBeenCalledTimes(1)
  expect(feedback).not.toHaveBeenCalled()
})

it('未确认的结果不播放成功反馈，也不关闭弹窗', async () => {
  await render()
  submit.mockResolvedValueOnce('unknown')
  await act(async () => press().onPress())
  act(() => jest.advanceTimersByTime(2000))
  expect(press().disabled).toBe(false)
  expect(feedback).not.toHaveBeenCalled()
  expect(close).not.toHaveBeenCalled()
})

it('关闭动画时同步完成，保留成功提示的阅读时间', async () => {
  await render()
  ;(timing as jest.Mock).mockImplementationOnce((value, config, finish) => {
    expect(config.duration).toBe(300)
    finish(true)
    return value
  })
  await act(async () => press().onPress())
  expect(press().accessibilityLabel).toBe('已更新')
  expect(close).not.toHaveBeenCalled()
  act(() => jest.advanceTimersByTime(720))
  expect(close).toHaveBeenCalledTimes(1)
})

it('回查无状态用已更新，重开后不接收上一轮翻面回调', async () => {
  await render()
  await act(async () => press().onPress())
  expect(press().accessibilityLabel).toBe('已更新')
  const finish = (timing as jest.Mock).mock.calls.find(([, , cb]) => cb)[2]
  await render(true, '2')
  act(() => finish(true))
  act(() => jest.advanceTimersByTime(2000))
  expect(press().accessibilityLabel).toBe('更新')
  expect(close).not.toHaveBeenCalled()
})
