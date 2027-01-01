/*
 * @Author: czy0729
 * @Date: 2026-12-31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31
 *
 * 章节首次测量、复用与箭头同步
 */
import { withTiming } from 'react-native-reanimated'
import Collapsible from '../collapsible'
import Container from '../container'
import CountVideo from '../count-video'

jest.mock('react-native', () => ({ ...jest.requireActual('react-native'), View: 'View' }))
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: 'AnimatedView' },
  Easing: { out: jest.fn() },
  useSharedValue: (value: number) => jest.requireActual('react').useRef({ value }).current,
  useAnimatedStyle: (read: () => unknown) => read,
  withTiming: jest.fn(() => 0.5)
}))
jest.mock('mobx-react', () => ({ observer: (component: unknown) => component }))
jest.mock('@components', () => ({ Flex: 'Flex', Text: 'Text', Iconfont: 'Iconfont' }))
jest.mock('@stores', () => ({
  _: {},
  systemStore: { setting: {} },
  useStore: () => ({
    $: { isItemExpanded: () => mockExpanded, countFixed: jest.fn(), countRight: jest.fn() }
  })
}))
jest.mock('../container/styles', () => ({ memoStyles: () => ({}) }))
jest.mock('../count-video/styles', () => ({ styles: {} }))
jest.mock('../eps', () => 'Eps')

const { act, create } = jest.requireActual('react-test-renderer')
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
let mockExpanded = false
let renderer: any

function render(expanded: boolean) {
  mockExpanded = expanded
  const element = (
    <Container subjectId={1}>
      <CountVideo subjectId={1} epStatus={0} />
      <Collapsible subjectId={1} isFirst={false} />
    </Container>
  )
  act(() => {
    if (renderer) renderer.update(element)
    else renderer = create(element)
  })
  return renderer.root
}

describe('Collapsible', () => {
  afterEach(() => {
    act(() => renderer.unmount())
    renderer = undefined
    jest.clearAllMocks()
  })

  it('首次测高后箭头与高度同步，收起和反向展开复用章节', () => {
    const root = render(false)
    expect(root.findAllByType('Eps')).toHaveLength(0)
    expect(root.findAllByType('AnimatedView')).toHaveLength(0)
    render(true)
    const eps = root.findByType('Eps')
    expect(eps.props.progressive).toBe(true)
    expect(withTiming).not.toHaveBeenCalled()
    const layout = eps.parent.props.onLayout
    act(() => layout({ nativeEvent: { layout: { height: 120 } } }))
    const [arrow, panel] = root.findAllByType('AnimatedView')
    expect(arrow.props.style[1]().transform).toEqual([{ rotate: '45deg' }])
    expect(panel.props.style().height).toBe(60)
    act(() => layout({ nativeEvent: { layout: { height: 180 } } }))
    expect(panel.props.style().height).toBe(90)
    render(false)
    expect(panel.props.pointerEvents).toBe('none')
    render(true)
    expect(root.findByType('Eps')).toBe(eps)
    expect((withTiming as jest.Mock).mock.calls.map(([target]) => target)).toEqual([1, 0, 1])
  })

  it('恢复已展开条目时直接显示全部章节和展开箭头', () => {
    const root = render(true)
    expect(root.findByType('Eps').props.progressive).toBe(false)
    const [arrow, panel] = root.findAllByType('AnimatedView')
    expect(arrow.props.style[1]().transform).toEqual([{ rotate: '90deg' }])
    expect(panel.props.style).toBeUndefined()
  })
})
