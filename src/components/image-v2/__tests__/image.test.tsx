/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 03:30:00
 *
 * 图片加载批次、自动尺寸和失败回退
 */
import { Image as RNImage } from 'react-native'
import { withTiming } from 'react-native-reanimated'
import { systemStore } from '@stores'
import { getProxyImageHeaders } from '@utils/proxy'
import { act, render } from '@testing-library/react-native'
import { checkError404 } from '../../image/utils'
import { InViewContext } from '../../in-view/context'
import Image from '../index'

jest.mock('react-native', () => ({
  ...jest.requireActual('react-native'),
  View: 'View',
  Image: { getSizeWithHeaders: jest.fn() }
}))
jest.mock('expo-image', () => ({ Image: 'ExpoImage' }))
jest.mock('mobx-react', () => ({ observer: component => component }))
jest.mock('@src/config', () => ({ TEXT_ONLY: false }))
jest.mock('@constants', () => ({
  IOS: false,
  WEB: false,
  HOST: 'https://bgm.tv',
  HOST_BGM_STATIC: 'https://lain.bgm.tv'
}))
jest.mock('@stores', () => ({
  _: {
    flatten: styles => (Array.isArray(styles) ? Object.assign({}, ...styles) : styles),
    hairlineWidth: 1
  },
  systemStore: { devEvent: {}, setting: { imageFadeIn: false } }
}))
jest.mock('@utils', () => ({
  stl: (...styles) => styles,
  getStorage: jest.fn(),
  setStorage: jest.fn(),
  getCover400: uri => uri
}))
jest.mock('@utils/fetch', () => ({ t: jest.fn() }))
jest.mock('@utils/thirdParty/disk-image-cache', () => ({ invalidate: jest.fn() }))
jest.mock('@utils/throttle', () => jest.requireActual('@utils/throttle/timer'))
jest.mock('../../dev', () => ({ devLog: jest.fn() }))
jest.mock('../../skeleton/utils', () => ({ getSkeletonColor: () => 'silver' }))
jest.mock('../../image/styles', () => ({ memoStyles: () => ({}) }))
jest.mock('../../touchable', () => ({ Touchable: 'Touchable' }))
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: 'AnimatedView' },
  useSharedValue: value => ({ value }),
  useAnimatedStyle: getter => getter(),
  Easing: { linear: value => value },
  withTiming: jest.fn(value => value)
}))
jest.mock('../../image/text-only', () => 'TextOnly')
jest.mock('../../image/error', () => 'ImageError')
jest.mock('../../image/placeholder', () => 'Placeholder')
jest.mock('../../image/skeleton', () => 'Skeleton')

class FakeXMLHttpRequest {
  static list: FakeXMLHttpRequest[] = []
  method = ''
  url = ''
  headers: Record<string, string> = {}
  withCredentials = true
  status = 0
  onload?: () => void
  onerror?: () => void
  aborted = false
  open(method: string, url: string) {
    this.method = method
    this.url = url
  }
  setRequestHeader(key: string, value: string) {
    this.headers[key] = value
  }
  send() {
    FakeXMLHttpRequest.list.push(this)
  }
  abort() {
    this.aborted = true
  }
  respond(status: number) {
    this.status = status
    this.onload?.()
  }
}

const size = RNImage.getSizeWithHeaders as jest.Mock
const originalXHR = globalThis.XMLHttpRequest
const a = 'https://a.example/a.jpg'
const b = 'https://b.example/b.jpg'
const c = 'https://c.example/c.jpg'
const d = 'https://d.example/d.jpg'
const failed = { error: 'network error' }

beforeAll(() => {
  globalThis.XMLHttpRequest = FakeXMLHttpRequest as unknown as typeof XMLHttpRequest
})

afterAll(() => {
  globalThis.XMLHttpRequest = originalXHR
})

beforeEach(() => {
  jest.useFakeTimers()
  jest.clearAllMocks()
  FakeXMLHttpRequest.list = []
  ;(getProxyImageHeaders as jest.Mock).mockReset().mockReturnValue({})
})

afterEach(() => {
  systemStore.setting.imageFadeIn = false
  jest.useRealTimers()
})

describe('Image', () => {
  it('成功后切换交互、渐显与等价地址，保留图片实例且不重播', () => {
    systemStore.setting.imageFadeIn = true
    const uri = 'https://lain.bgm.tv/pic/cover/l/first.jpg?r=1'
    const onLoad = jest.fn()
    const view = render(<Image src={uri} onLoad={onLoad} />)
    const image = () => view.UNSAFE_getByProps({ recyclingKey: uri })
    const node = image()
    const source = node.props.source
    expect(node.props.transition).toBe(0)
    act(() => node.props.onLoad({}))
    view.rerender(<Image src={uri.slice(6)} imageViewer fadeDuration={0} onLoad={onLoad} />)
    expect(image()).toBe(node)
    expect(image().props.source).toBe(source)
    view.rerender(<Image src={uri} onLongPress={jest.fn()} withoutFeedback onLoad={onLoad} />)
    view.rerender(<Image src={uri} onLoad={onLoad} />)
    expect(image()).toBe(node)
    act(() => {
      image().props.onLoad({})
      image().props.onError(failed)
    })
    expect(image()).toBe(node)
    expect(withTiming).toHaveBeenCalledTimes(1)
    expect(onLoad).toHaveBeenCalledTimes(1)
    view.rerender(<Image src={uri.replace('r=1', 'r=2')} />)
    expect(view.UNSAFE_queryByProps({ recyclingKey: uri })).toBeNull()
  })

  it('已显示的图片改用自动尺寸时，等待测量和测量失败均保留原图', () => {
    const view = render(<Image src={a} size={80} />)
    const image = () => view.UNSAFE_getByProps({ recyclingKey: a })
    const node = image()
    act(() => node.props.onLoad({}))
    view.rerender(<Image src={a} size={80} autoSize={120} />)
    expect(image()).toBe(node)
    expect(image().props.style).toMatchObject({ width: 80, height: 80 })
    act(() => size.mock.calls[0][3]())
    expect(image()).toBe(node)
  })

  it('重试耗尽后换图立即恢复，旧请求不能回写', () => {
    const onLoadEnd = jest.fn()
    const onError = jest.fn()
    const props = { retryLimit: 0, errorToHide: true, onLoadEnd, onError }
    const view = render(<Image {...props} src={a} />)
    const old = view.UNSAFE_getByProps({ recyclingKey: a }).props
    act(() => old.onError(failed))
    expect(view.toJSON()).toBeNull()
    expect(onError).toHaveBeenCalledWith(expect.anything(), { willRetry: false })
    view.rerender(<Image {...props} src={b} />)
    act(() => {
      old.onLoad({})
      old.onError(failed)
    })
    expect(onLoadEnd).toHaveBeenCalledTimes(1)
    expect(onError).toHaveBeenCalledTimes(1)
    act(() => view.UNSAFE_getByProps({ recyclingKey: b }).props.onLoad({}))
    expect(onLoadEnd).toHaveBeenCalledTimes(2)
  })

  it('只在可见时测量，换图丢弃过期结果，修改目标宽度复用原图尺寸', () => {
    const picture = (src: string, width: number, visible = true) => (
      <InViewContext.Provider value={visible}>
        <Image src={src} autoSize={width} />
      </InViewContext.Provider>
    )
    const view = render(picture(a, 120, false))
    expect(size).not.toHaveBeenCalled()
    view.rerender(picture(a, 120))
    view.rerender(picture(b, 120))
    act(() => {
      size.mock.calls[1][2](400, 200)
      size.mock.calls[0][2](200, 400)
      size.mock.calls[0][3]()
    })
    expect(view.UNSAFE_getByProps({ recyclingKey: b }).props.style).toMatchObject({
      width: 120,
      height: 60
    })
    view.rerender(picture(b, 80))
    expect(view.UNSAFE_getByProps({ recyclingKey: b }).props.style).toMatchObject({
      width: 80,
      height: 40
    })
    expect(size).toHaveBeenCalledTimes(2)
  })

  it('跨域回退按目标地址重新计算请求头，失败只通知一次', () => {
    ;(getProxyImageHeaders as jest.Mock).mockReturnValueOnce({ 'x-proxy-key': 'test' })
    const onError = jest.fn()
    const view = render(
      <Image
        src={a}
        headers={{ Authorization: 'test' }}
        fallbackSrc={b}
        onError={onError}
        retryLimit={0}
      />
    )
    const first = view.UNSAFE_getByProps({ recyclingKey: a }).props
    expect(first.source.headers['x-proxy-key']).toBe('test')
    act(() => first.onError(failed))
    expect(onError).not.toHaveBeenCalled()
    const next = view.UNSAFE_getByProps({ recyclingKey: b }).props
    expect(next.source.headers).toEqual({ 'Cache-Control': 'max-age=31536000' })
    act(() => {
      next.onError(failed)
      next.onError(failed)
    })
    expect(onError).toHaveBeenCalledTimes(1)
  })

  it('退避中不提前结束，达到上限后终止', () => {
    const onLoadEnd = jest.fn()
    const onError = jest.fn()
    const view = render(<Image src={a} retryLimit={1} onError={onError} onLoadEnd={onLoadEnd} />)
    const fail = () => view.UNSAFE_getByProps({ recyclingKey: a }).props.onError(failed)
    act(fail)
    expect(onError.mock.calls[0][1].willRetry).toBe(true)
    expect(onLoadEnd).not.toHaveBeenCalled()
    act(() => {
      jest.advanceTimersByTime(1000)
    })
    act(fail)
    expect(onError.mock.calls[1][1].willRetry).toBe(false)
    expect(onLoadEnd).toHaveBeenCalledTimes(1)
    expect(jest.getTimerCount()).toBe(0)
  })

  it('CDN 探测超时回退，不记录 404，回退失败进入终态', () => {
    const src = `${a}/bgm_poster`
    const onError = jest.fn()
    const view = render(<Image src={src} fallbackSrc={b} retryLimit={0} onError={onError} />)
    act(() => view.UNSAFE_getByProps({ recyclingKey: src }).props.onError(failed))
    expect(FakeXMLHttpRequest.list[0].method).toBe('HEAD')
    act(() => {
      jest.advanceTimersByTime(3000)
    })
    expect(checkError404(src)).toBe(false)
    act(() => view.UNSAFE_getByProps({ recyclingKey: b }).props.onError(failed))
    expect(onError.mock.calls[0][1].willRetry).toBe(false)
  })

  it('切换图片取消进行中的 CDN 探测及退避', () => {
    const src = `${b}/bgm_poster`
    const view = render(<Image src={src} />)
    act(() => view.UNSAFE_getByProps({ recyclingKey: src }).props.onError(failed))
    const probe = FakeXMLHttpRequest.list[0]
    view.rerender(<Image src={a} />)
    expect(probe.aborted).toBe(true)
    act(() => probe.respond(404))
    expect(checkError404(src)).toBe(false)
    act(() => view.UNSAFE_getByProps({ recyclingKey: a }).props.onError(failed))
    view.rerender(<Image src={b} />)
    expect(jest.getTimerCount()).toBe(0)
    expect(view.UNSAFE_getByProps({ recyclingKey: b })).toBeTruthy()
  })

  it('CDN 探测成功后只刷新一次，保留查询参数，失败再回退', () => {
    const src = `${a}/bgm_poster?size=100`
    const view = render(<Image src={src} fallbackSrc={b} />)
    act(() => view.UNSAFE_getByProps({ recyclingKey: src }).props.onError(failed))
    act(() => FakeXMLHttpRequest.list[0].respond(200))
    act(() => {
      jest.advanceTimersByTime(1400)
    })
    const refreshed = `${src}&ts=${Math.floor(Date.now() / 1000)}`
    act(() => view.UNSAFE_getByProps({ recyclingKey: refreshed }).props.onError(failed))
    expect(view.UNSAFE_getByProps({ recyclingKey: b })).toBeTruthy()
    expect(checkError404(src)).toBe(false)
  })

  it('HEAD 不受支持时用 Range 只读首字节探测', () => {
    const src = `${d}/bgm_poster`
    const view = render(<Image src={src} fallbackSrc={b} retryLimit={0} />)
    act(() => view.UNSAFE_getByProps({ recyclingKey: src }).props.onError(failed))
    act(() => FakeXMLHttpRequest.list[0].respond(405))
    expect(FakeXMLHttpRequest.list).toHaveLength(2)
    expect(FakeXMLHttpRequest.list[1].method).toBe('GET')
    expect(FakeXMLHttpRequest.list[1].headers.Range).toBe('bytes=0-0')
    act(() => FakeXMLHttpRequest.list[1].respond(200))
    act(() => {
      jest.advanceTimersByTime(1400)
    })
    const refreshed = `${src}?ts=${Math.floor(Date.now() / 1000)}`
    expect(view.UNSAFE_getByProps({ recyclingKey: refreshed })).toBeTruthy()
  })

  it('会话内刷新失败后直接走回退，回退重试不再探测', () => {
    const src = `${c}/bgm_poster`
    const view = render(<Image src={src} fallbackSrc={b} retryLimit={1} />)
    act(() => view.UNSAFE_getByProps({ recyclingKey: src }).props.onError(failed))
    act(() => FakeXMLHttpRequest.list[0].respond(200))
    act(() => {
      jest.advanceTimersByTime(1400)
    })
    const refreshed = `${src}?ts=${Math.floor(Date.now() / 1000)}`
    act(() => view.UNSAFE_getByProps({ recyclingKey: refreshed }).props.onError(failed))
    view.unmount()

    const remount = render(<Image src={src} fallbackSrc={b} retryLimit={1} />)
    expect(remount.UNSAFE_getByProps({ recyclingKey: b })).toBeTruthy()
    expect(FakeXMLHttpRequest.list).toHaveLength(1)
    act(() => remount.UNSAFE_getByProps({ recyclingKey: b }).props.onError(failed))
    expect(jest.getTimerCount()).toBe(1)
    act(() => {
      jest.advanceTimersByTime(1000)
    })
    expect(remount.UNSAFE_getByProps({ recyclingKey: b })).toBeTruthy()
    expect(FakeXMLHttpRequest.list).toHaveLength(1)
  })

  it('尺寸测量失败继续加载原图，由引擎加载事件补齐尺寸', () => {
    const src = `${d}/bgm_poster?size=200`
    const onError = jest.fn()
    const view = render(<Image src={src} fallbackSrc={b} autoSize={100} onError={onError} />)
    act(() => size.mock.calls[0][3]())
    expect(onError).not.toHaveBeenCalled()
    expect(FakeXMLHttpRequest.list).toHaveLength(0)
    expect(view.UNSAFE_queryByProps({ recyclingKey: b })).toBeNull()

    const image = view.UNSAFE_getByProps({ recyclingKey: src })
    act(() => image.props.onLoad({ source: { width: 400, height: 200 } }))
    expect(view.UNSAFE_getByProps({ recyclingKey: src }).props.style).toMatchObject({
      width: 100,
      height: 50
    })
  })

  it('成功后重置重试计数，后续失败重新计次', () => {
    const onError = jest.fn()
    const view = render(<Image src={a} headers={{ A: '1' }} retryLimit={1} onError={onError} />)
    act(() => view.UNSAFE_getByProps({ recyclingKey: a }).props.onError(failed))
    expect(onError.mock.calls[0][1].willRetry).toBe(true)
    act(() => {
      jest.advanceTimersByTime(1000)
    })
    act(() => view.UNSAFE_getByProps({ recyclingKey: a }).props.onLoad({}))
    view.rerender(<Image src={a} headers={{ A: '2' }} retryLimit={1} onError={onError} />)
    act(() => view.UNSAFE_getByProps({ recyclingKey: a }).props.onError(failed))
    expect(onError.mock.calls[1][1].willRetry).toBe(true)
  })

  it('本地资源不测量，纯文字模式不挂载图片', () => {
    const view = render(<Image src={42} autoSize={100} />)
    expect(view.UNSAFE_getByProps({ contentFit: 'cover' }).props.source).toBe(42)
    view.rerender(<Image src={a} autoSize={100} textOnly />)
    expect(view.UNSAFE_queryByProps({ recyclingKey: a })).toBeNull()
    expect(size).not.toHaveBeenCalled()
  })

  it('同地址更新回调和缩放模式，成功只通知一次', () => {
    const old = jest.fn()
    const next = jest.fn()
    const view = render(<Image src={a} onLoad={old} />)
    view.rerender(<Image src={a} onLoad={next} resizeMode='stretch' imageViewer />)
    const image = view.UNSAFE_getByProps({ recyclingKey: a }).props
    expect(image.contentFit).toBe('fill')
    expect(image.cachePolicy).toBe('memory-disk')
    const event = { source: { width: 90, height: 120 } }
    act(() => {
      image.onLoad(event)
      image.onLoad(event)
    })
    expect(old).not.toHaveBeenCalled()
    expect(next).toHaveBeenCalledTimes(1)
    expect(next).toHaveBeenCalledWith({ nativeEvent: event })
  })
})
