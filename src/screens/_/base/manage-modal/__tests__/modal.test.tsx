/*
 * @Author: czy0729
 * @Date: 2026-12-28 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 15:00:00
 *
 * 收藏管理与居中弹窗的开合、缓存预填和异步回填
 */
import { collectionStore, subjectStore } from '@stores'
import { isAnimationDisabled, timing } from '@utils'
import { ManageModal } from '..'
import CommentInput from '../comment-input'
import Tags from '../tags'
import TagItem from '../tags/item'

const mockScrollY = { value: 0 }

jest.mock('@react-native-masked-view/masked-view', () => 'MaskedView')

jest.mock('react-native', () => ({
  ...jest.requireActual('react-native'),
  View: 'View',
  Pressable: 'Pressable',
  BackHandler: { addEventListener: () => ({ remove: jest.fn() }) },
  TouchableWithoutFeedback: 'Mask'
}))
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: 'AnimatedView', createAnimatedComponent: () => 'Blur' },
  Easing: { bezier: jest.fn(), out: jest.fn(), in: jest.fn() },
  useAnimatedRef: () => jest.fn(),
  useScrollViewOffset: () => mockScrollY,
  useSharedValue: (value: number) => jest.requireActual('react').useRef({ value }).current,
  useAnimatedStyle: (read: () => unknown) => read(),
  useAnimatedProps: (read: () => unknown) => read()
}))
jest.mock('expo-blur', () => ({ BlurView: 'BlurView' }))
jest.mock('mobx-react', () => ({ observer: (component: unknown) => component }))
jest.mock('@constants/env', () => ({ IOS: true }))
jest.mock('@constants/device', () => ({ PAD: false }))
jest.mock('@constants', () => ({
  IOS: true,
  H: 3600,
  COLLECTION_STATUS: [{ value: 'collect' }],
  MODEL_PRIVATE: { getValue: () => '0' },
  MODEL_SUBJECT_TYPE: { getLabel: () => 'anime' }
}))
jest.mock('@utils', () => ({
  isAnimationDisabled: jest.fn(() => false),
  timing: jest.fn((value: number) => value),
  feedback: jest.fn(),
  stl: jest.requireActual('@utils/utils/stl').stl,
  getStorage: jest.fn(),
  setStorage: jest.fn(),
  getTimestamp: () => 1,
  HTMLDecode: (text: string) => text,
  t2s: (text: string) => text,
  detectSensitiveWords: () => ['提示一', '提示二']
}))
jest.mock('@utils/throttle', () => jest.requireActual('@utils/throttle/timer'))
jest.mock('@utils/hooks', () => ({
  useKeyboardHide: jest.fn(),
  useStableFn: jest.requireActual('@utils/hooks/useStableFn').default
}))
jest.mock('@utils/async', () => ({
  syncSystemStore: () => ({ blurModal: true }),
  syncThemeStore: () => ({ select: (light: string) => light })
}))
jest.mock('@stores', () => ({
  _: {
    mt: {},
    ml: {},
    sm: 8,
    xs: 4,
    wind: 16,
    fontSizeAdjust: 0,
    window: { width: 375, maxWidth: 375 },
    memoStyles: (factory: () => unknown) => factory,
    r: (value: number) => value,
    device: (phone: number) => phone,
    select: (light: unknown) => light
  },
  collectionStore: { collection: jest.fn(), fetchCollection: jest.fn() },
  systemStore: { setting: { showTags: true } },
  subjectStore: { type: () => '2', subjectFormHTML: jest.fn(() => ({})) },
  userStore: { myUserId: 7, tags: () => ({ _loaded: 1, list: ['我的标签'] }) }
}))
jest.mock('@components', () => ({
  Component: 'Component',
  LinearGradient: 'LinearGradient',
  Flex: Object.assign(
    ({ children, ...props }) => jest.requireActual('react').createElement('Flex', props, children),
    { Item: 'Item' }
  ),
  Input: 'Input',
  Touchable: 'Touchable',
  ScrollView: 'ScrollView',
  Iconfont: 'Iconfont',
  Text: 'Text',
  Modal: jest.requireActual('@components/modal').Modal
}))
jest.mock('@components/portal', () => ({ Portal: 'Portal' }))
jest.mock('@components/modal/fixed', () => ({}))
jest.mock('@components/modal/styles', () => ({ styles: {} }))
jest.mock('@components/modal/blur-view/styles', () => ({
  memoStyles: () => ({ view: {}, blurView: {} })
}))
jest.mock('@components/flex', () => ({
  Flex: Object.assign(({ children }) => children, { Item: 'Item' }),
  flexStyle: jest.fn()
}))
jest.mock('@components/iconfont', () => ({ Iconfont: 'Iconfont' }))
jest.mock('@components/text', () => ({ Text: 'Text' }))
jest.mock('@components/text/utils', () => ({ computedLineHeight: () => 16 }))
jest.mock('@components/touchable', () => ({ Touchable: 'Touchable' }))
jest.mock('../../star-group', () => ({ StarGroup: 'Stars' }))
jest.mock('../tags-input/styles', () => ({ styles: {} }))
jest.mock('../comment-history', () => 'History')
jest.mock('../status', () => 'Status')
jest.mock('../submit', () => 'Submit')

const { create, act } = jest.requireActual('react-test-renderer')
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
const cached = {
  _loaded: 1,
  user: { id: 7 },
  status: { type: 'collect' },
  rating: 8,
  tag: ['A', 'B'],
  comment: '原文',
  private: 1
}
const layout = { nativeEvent: { layout: { width: 320, height: 480 } } }
let renderer: any
const node = (name: string | typeof CommentInput | typeof Tags) => renderer.root.findByType(name)
const tagsInput = () => renderer.root.findByProps({ placeholder: '标签' })
const requests: ((data: unknown) => void)[] = []
const render = async (visible: boolean, id = '1') => {
  await act(async () => {
    const element = <ManageModal subjectId={id} visible={visible} title={visible ? id : ''} />
    if (renderer) renderer.update(element)
    else renderer = create(element)
  })
}

const renderTags = () => {
  ;(subjectStore.subjectFormHTML as jest.Mock).mockReturnValue({
    _loaded: 1,
    tags: [{ name: 'A' }]
  })
  return render(true)
}

beforeEach(() => {
  mockScrollY.value = 0
  ;(collectionStore.collection as jest.Mock).mockImplementation(id => (id === '1' ? cached : {}))
  ;(collectionStore.fetchCollection as jest.Mock).mockImplementation(
    () => new Promise(resolve => requests.push(resolve))
  )
})

afterEach(() => {
  if (renderer) act(() => renderer.unmount())
  renderer = undefined
  requests.length = 0
  ;(isAnimationDisabled as jest.Mock).mockReturnValue(false)
  ;(subjectStore.subjectFormHTML as jest.Mock).mockReturnValue({})
  jest.useRealTimers()
  jest.clearAllMocks()
})

it('标签和评论提示异步出现时保留首帧占位，长列表在区域内滚动', async () => {
  jest.useFakeTimers()
  await render(true, '2')
  const heights = () => [
    node(Tags).parent.props.style.height,
    node(CommentInput).findAllByType('Flex')[1].props.style.height
  ]
  const initial = heights()
  const [tagsHeight, hintHeight] = initial
  const viewport = tagsHeight - 2 * 12 - 16 - 12
  expect(viewport - 8).toBeGreaterThanOrEqual(3 * (16 + 2 * 4 + 7))
  expect(hintHeight).toBe(24)
  expect(renderer.root.findAllByType('ScrollView')).toHaveLength(0)
  ;(subjectStore.subjectFormHTML as jest.Mock).mockReturnValue({
    _loaded: 1,
    tags: Array.from({ length: 40 }, (_, i) => ({ name: `标签${i}` }))
  })
  await act(async () => requests[0](cached))
  expect(node(Tags).findAllByType(TagItem)).toHaveLength(40)
  expect(node(Tags).findByType('ScrollView').props.style.flex).toBe(1)
  expect(heights()).toEqual(initial)
  act(() => jest.advanceTimersByTime(300))
  expect(node(CommentInput).findByType('ScrollView').props.horizontal).toBe(true)
  expect(heights()).toEqual(initial)
})

it('标签遮罩只包滚动内容，按上下剩余距离渐隐，短列表两端均清晰', async () => {
  await renderTags()
  const scroll = node('MaskedView').findByType('ScrollView')
  expect(node('MaskedView').findAllByType('Pressable')).toHaveLength(1)
  expect(scroll.props.keyboardShouldPersistTaps).toBe('handled')
  const fills = (height: number, offset: number) => {
    scroll.props.onContentSizeChange(260, height)
    mockScrollY.value = offset
    // 测试替身在渲染时读取共享值，触发一次独立的表单更新。
    act(() => tagsInput().props.onChangeText(`${height}:${offset}`))
    const [top, , bottom] = node('MaskedView').props.maskElement.props.children
    return [top, bottom].map(edge => edge.props.children.props.style[1].opacity)
  }
  expect(fills(200, 0)).toEqual([1, 1])
  scroll.props.onLayout({ nativeEvent: { layout: { height: 80 } } })
  expect(fills(60, 0)).toEqual([1, 1])
  expect(fills(200, 0)).toEqual([1, 0])
  expect(fills(200, 6)).toEqual([0.5, 0])
  expect(fills(200, 60)).toEqual([0, 0])
  expect(fills(200, 116)).toEqual([0, 0.5])
  expect(fills(200, 120)).toEqual([0, 1])
  expect(fills(60, 120)).toEqual([1, 1])
})

it('Android 渐隐按物理像素传入，网页保持普通滚动', async () => {
  const platform = jest.requireMock('@constants')
  try {
    platform.IOS = false
    await renderTags()
    expect(renderer.root.findAllByType('MaskedView')).toHaveLength(0)
    expect(node('ScrollView').props.fadingEdgeLength).toBe(8 * 3)
    expect(node('ScrollView').props.keyboardShouldPersistTaps).toBe('handled')
    platform.WEB = true
    act(() => tagsInput().props.onChangeText('B'))
    expect(node('ScrollView').props.fadingEdgeLength).toBeUndefined()
    expect(node(Tags).findAllByType('AnimatedView')).toHaveLength(0)
  } finally {
    platform.IOS = true
    platform.WEB = false
  }
})

it('标签来源切换后重置滚动区，快速切回忽略旧动画回调', async () => {
  await renderTags()
  const scroll = node('ScrollView')
  const [recent, user] = node(Tags).findAllByType('Touchable')
  act(() => user.props.onPress())
  const first = (timing as jest.Mock).mock.calls[0]
  expect(first[0]).toBe(0)
  expect(node('ScrollView')).toBe(scroll)
  act(() => recent.props.onPress())
  act(() => first[2](true))
  expect(node('ScrollView')).toBe(scroll)
  act(() => user.props.onPress())
  const next = (timing as jest.Mock).mock.lastCall
  act(() => next[2](true))
  expect(node('ScrollView')).not.toBe(scroll)
  expect(node(Tags).findByType(TagItem).props.name).toBe('我的标签')
  expect(timing).toHaveBeenLastCalledWith(1, expect.any(Object))
})

it('标签首击立即选中，过渡结束前再次点击可取消', async () => {
  await renderTags()
  const item = node(Tags).findByType(TagItem)
  await act(async () => requests[0]({ ...cached, tag: ['B'] }))
  expect(item.props.isSelected).toBe(false)
  expect(timing).not.toHaveBeenCalled()
  const touch = item.findByType('Pressable')
  expect(touch.props.style.overflow).not.toBe('hidden')
  expect(touch.props.onPressIn).toBeUndefined()
  act(() => touch.props.onPress())
  expect(tagsInput().props.value).toBe('B A')
  expect(touch.props.accessibilityState.checked).toBe(true)
  expect(item.findAllByType('Text')[0].props.type).toBe('primary')
  const finish = (timing as jest.Mock).mock.lastCall[2]
  act(() => touch.props.onPress())
  act(() => finish(true))
  expect(tagsInput().props.value).toBe('B')
  expect(touch.props.accessibilityState.checked).toBe(false)
  act(() => (timing as jest.Mock).mock.lastCall[2](true))
  expect(item.findAllByType('AnimatedView')).toHaveLength(0)
})

it('同一批输入与连续点选按最新标签计算', async () => {
  await renderTags()
  const touch = node(Tags).findByType('Pressable')
  act(() => {
    tagsInput().props.onChangeText('')
    touch.props.onPress()
  })
  expect(tagsInput().props.value).toBe('A')
  act(() => {
    touch.props.onPress()
    touch.props.onPress()
  })
  expect(tagsInput().props.value).toBe('A')
})

it('关闭动画时立即选中标签和切换来源', async () => {
  ;(isAnimationDisabled as jest.Mock).mockReturnValue(true)
  await renderTags()
  const [, user] = node(Tags).findAllByType('Touchable')
  const item = node(Tags).findByType('Pressable')
  expect(item.props.onPressIn).toBeUndefined()
  act(() => item.props.onPress())
  expect(tagsInput().props.value).toBe('B')
  act(() => user.props.onPress())
  expect(node(Tags).findByType(TagItem).props.name).toBe('我的标签')
  expect(timing).not.toHaveBeenCalled()
})

it('首帧预填当前用户的收藏，正文和材质均从透明开始，退场保留到遮罩结束', async () => {
  await render(true)
  expect(node('Stars').props.value).toBe(8)
  expect(tagsInput().props.value).toBe('A B')
  expect(node(CommentInput).props.comment).toBe('原文')
  expect(node('Submit').props.privacy).toBe('1')
  expect(node('Blur').props.animatedProps.intensity).toBe(0)
  const views = renderer.root.findAllByType('AnimatedView')
  expect(views[1].props.style[0].opacity).toBeUndefined()
  expect(views[2].props.style[2].opacity).toBe(0)
  expect(views[3].props.style.opacity).toBe(0)
  expect(timing).not.toHaveBeenCalled()
  act(() => views[1].props.onLayout(layout))
  await render(false)
  expect(node(CommentInput).props.comment).toBe('原文')
  expect(renderer.root.findByProps({ children: '1' })).toBeTruthy()
  const close = (timing as jest.Mock).mock.calls.find(([target, , cb]) => target === 0 && cb)
  act(() => close[2](true))
  expect(renderer.root.findAllByType('Portal')).toHaveLength(0)
})

it('快速切换条目时不串值，旧请求和当前回填均不覆盖新评论', async () => {
  await render(false)
  await render(true)
  act(() => renderer.root.findAllByType('AnimatedView')[1].props.onLayout(layout))
  await render(false)
  await render(true, '2')
  expect(node('Stars').props.value).toBe(0)
  expect(tagsInput().props.value).toBe('')
  expect(node(CommentInput).props.comment).toBe('')
  act(() => node(CommentInput).props.onChangeText('编辑中'))
  expect(node('Mask').props.onPress).toBeUndefined()
  await act(async () => requests[0](cached))
  expect(node('Stars').props.value).toBe(0)
  await act(async () => requests[1]({ ...cached, rating: 6, tag: ['C'], comment: '服务器' }))
  expect(node('Stars').props.value).toBe(6)
  expect(tagsInput().props.value).toBe('C')
  expect(node(CommentInput).props.comment).toBe('编辑中')
})

it('回填未完成时提交当前编辑值和其余可见字段', async () => {
  const submit = jest.fn().mockResolvedValue(true)
  await act(async () => {
    renderer = create(<ManageModal subjectId='1' visible onSubmit={submit} />)
  })
  act(() => {
    node('Status').props.onSelect('do')
    node('Stars').props.onChange(0)
    node(CommentInput).props.onChangeText('')
  })
  await act(async () => node('Submit').props.onSubmit())
  expect(submit).toHaveBeenCalledWith({
    subjectId: '1',
    status: 'do',
    rating: 0,
    tags: 'A B',
    comment: '',
    privacy: '1'
  })
})

it('回填只更新未编辑字段，保留本轮评分和标签', async () => {
  await render(true)
  act(() => {
    node('Stars').props.onChange(9)
    tagsInput().props.onChangeText('自选')
  })
  await act(async () => requests[0]({ ...cached, rating: 5, tag: ['C'], comment: '新评论' }))
  expect(node('Stars').props.value).toBe(9)
  expect(tagsInput().props.value).toBe('自选')
  expect(node(CommentInput).props.comment).toBe('新评论')
})

it('评分和标签改回初始值后仍保留，未编辑字段继续回填', async () => {
  await render(true)
  act(() => {
    node('Stars').props.onChange(9)
    node('Stars').props.onChange(8)
    tagsInput().props.onChangeText('')
    tagsInput().props.onChangeText('A B')
  })
  await act(async () => requests[0]({ ...cached, rating: 5, tag: ['C'], comment: '新评论' }))
  expect(node('Stars').props.value).toBe(8)
  expect(tagsInput().props.value).toBe('A B')
  expect(node(CommentInput).props.comment).toBe('新评论')
})

it('关闭动画时直接挂卸表单，不显示其他用户的缓存', async () => {
  ;(isAnimationDisabled as jest.Mock).mockReturnValue(true)
  ;(collectionStore.collection as jest.Mock).mockReturnValue({ ...cached, user: { id: 8 } })
  await render(true)
  expect(node(CommentInput).props.comment).toBe('')
  expect(renderer.root.findAllByType('Blur')).toHaveLength(0)
  await render(false)
  expect(renderer.root.findAllByType('Portal')).toHaveLength(0)
  expect(timing).not.toHaveBeenCalled()
})
