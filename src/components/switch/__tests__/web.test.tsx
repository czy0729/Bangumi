/*
 * @Author: czy0729
 * @Date: 2026-12-28 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 */
import { render } from '@testing-library/react-native'
import Switch, { Switch as NamedSwitch } from '../index.web'

import type { ReactElement } from 'react'

jest.mock('react-native', () => ({ ...jest.requireActual('react-native'), View: 'View' }))
jest.mock('@stores', () => ({ _: { select: light => light } }))
jest.mock('../styles.web.scss', () => ({}))

const common = {
  accessibilityLabel: '仅显示收藏',
  accessibilityHint: '筛选放送列表',
  testID: 'filter'
}

function mount(
  element: ReactElement,
  rect?: { left: number; right: number; top: number; bottom: number }
) {
  const screen = render(element)
  const button = () => screen.root.findByType('button').props
  let direction = 'ltr'
  const view = Object.assign(new EventTarget(), { getComputedStyle: () => ({ direction }) })
  const node = {
    ownerDocument: { defaultView: view },
    dataset: {} as Record<string, string>,
    style: { setProperty: jest.fn(), removeProperty: jest.fn() },
    setPointerCapture: jest.fn(),
    hasPointerCapture: () => true,
    releasePointerCapture: jest.fn(),
    ...(rect ? { getBoundingClientRect: () => rect } : {})
  }
  function down() {
    button().onPointerDown({
      currentTarget: node,
      pointerId: 1,
      isPrimary: true,
      button: 0,
      clientX: 0,
      clientY: 0
    })
  }
  function send(type: string, clientX: number = 0, clientY: number = 0) {
    view.dispatchEvent(Object.assign(new Event(type), { pointerId: 1, clientX, clientY }))
  }
  return {
    ...screen,
    button,
    node,
    down,
    send,
    click: (detail = 1) => button().onClick({ detail }),
    rtl: () => {
      direction = 'rtl'
    }
  }
}

describe('Switch Web', () => {
  it('原生按钮不提交表单，轻点和键盘点击只请求目标值，外部回写不触发事件', () => {
    expect(NamedSwitch).toBe(Switch)
    const onChange = jest.fn()
    const { button, down, send, click, rerender, node } = mount(
      <Switch {...common} onChange={onChange} />
    )
    expect(button()).toMatchObject({
      type: 'button',
      role: 'switch',
      'aria-label': common.accessibilityLabel,
      'aria-description': common.accessibilityHint,
      'aria-checked': false,
      'data-testid': common.testID,
      disabled: false
    })
    down()
    send('pointermove', 5, 5)
    send('pointerup', 4)
    expect(node.setPointerCapture).not.toHaveBeenCalled()
    expect(onChange).not.toHaveBeenCalled()
    click()
    expect(button()['aria-checked']).toBe(false)
    click(0)
    rerender(<Switch {...common} checked onChange={onChange} />)
    expect(button()['aria-checked']).toBe(true)
    click(0)
    expect(onChange.mock.calls).toEqual([[true], [true], [false]])
  })

  it('禁用、校验中和缺少回调时保留状态且不能开始手势', () => {
    const onChange = jest.fn()
    const props = { ...common, checked: true, onChange }
    const { button, click, down, node, rerender } = mount(<Switch {...props} busy />)
    expect(button()).toMatchObject({ disabled: true, 'aria-busy': true, 'aria-checked': true })
    down()
    expect(node.dataset).toEqual({})
    click(0)
    rerender(<Switch {...props} disabled />)
    expect(button()).toMatchObject({ disabled: true, 'aria-busy': false })
    click()
    rerender(<Switch {...common} />)
    expect(button().disabled).toBe(true)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('热区边缘轻点后指针移出按钮仍提交目标值', () => {
    const onChange = jest.fn()
    const { down, send, node } = mount(<Switch {...common} onChange={onChange} />, {
      left: 0,
      right: 44,
      top: 0,
      bottom: 44
    })
    down()
    send('pointermove', -5)
    send('pointerup', -5)
    expect(node.dataset).toEqual({})
    expect(onChange.mock.calls).toEqual([[true]])
  })

  it('横拖后父级拒绝会复位，仅拦截本次合成点击，不屏蔽后续键盘或轻点', () => {
    const onChange = jest.fn()
    const { button, down, send, click, node } = mount(<Switch {...common} onChange={onChange} />)
    down()
    send('pointermove', 14)
    expect(node.setPointerCapture).toHaveBeenCalledWith(1)
    expect(node.style.setProperty).toHaveBeenCalledWith('--switch-position', '0.7')
    expect(button()['aria-checked']).toBe(false)
    expect(onChange).not.toHaveBeenCalled()
    send('pointerup', 14)
    expect(node.dataset).toEqual({})
    expect(node.style.removeProperty).toHaveBeenCalledWith('--switch-position')
    click()
    expect(onChange.mock.calls).toEqual([[true]])
    down()
    send('pointerup', 14)
    click(0)
    down()
    send('pointerup')
    click()
    expect(onChange.mock.calls).toEqual([[true], [true], [true], [true]])
  })

  it.each(['中点', '拖回', '纵移', '多指', '系统取消', '丢失捕获', '窗口失焦', '方向变化'])(
    '%s 不提交且清除按压和预览',
    reason => {
      const onChange = jest.fn()
      const { down, send, click, button, node, rtl } = mount(
        <Switch {...common} onChange={onChange} />
      )
      down()
      if (reason === '纵移') send('pointermove', 6, 6)
      send('pointermove', 18)
      if (reason === '多指') send('pointerdown')
      if (reason === '系统取消') send('pointercancel')
      if (reason === '丢失捕获') button().onLostPointerCapture()
      if (reason === '窗口失焦') send('blur')
      if (reason === '方向变化') rtl()
      send('pointerup', reason === '中点' ? 10 : reason === '拖回' ? 0 : 18)
      click()
      expect(node.dataset).toEqual({})
      expect(onChange).not.toHaveBeenCalled()
    }
  )

  it('外部回写、按下后禁用和卸载取消活动手势', () => {
    const onChange = jest.fn()
    const props = { ...common, onChange }
    const { down, send, click, node, rerender, unmount } = mount(<Switch {...props} />)
    down()
    send('pointermove', 20)
    rerender(<Switch {...props} checked />)
    send('pointerup', 20)
    click()
    down()
    rerender(<Switch {...props} disabled checked />)
    rerender(<Switch {...props} checked />)
    send('pointerup', -20)
    click()
    down()
    unmount()
    send('pointerup', -20)
    expect(node.dataset).toEqual({})
    expect(onChange).not.toHaveBeenCalled()
  })

  it('尺寸变化时取消旧手势，保留键盘激活', () => {
    const onChange = jest.fn()
    const props = { ...common, checked: false, onChange }
    const { down, send, click, rerender, button } = mount(<Switch {...props} />)
    down()
    send('pointermove', 20)
    rerender(<Switch {...props} width={60} />)
    send('pointerup', 20)
    click()
    expect(onChange).not.toHaveBeenCalled()
    click(0)
    expect(onChange.mock.calls).toEqual([[true]])
    expect(button()['aria-checked']).toBe(false)
  })

  it('testID 变化不打断进行中的拖动', () => {
    const onChange = jest.fn()
    const props = { ...common, checked: false, onChange }
    const { down, send, click, rerender } = mount(<Switch {...props} />)
    down()
    send('pointermove', 20)
    rerender(<Switch {...props} testID='renamed' />)
    send('pointerup', 20)
    click()
    expect(onChange.mock.calls).toEqual([[true]])
  })

  it('自定义尺寸、颜色与滑块样式，RTL 按逻辑方向请求明确目标', () => {
    const onChange = jest.fn()
    const { button, rtl, down, send, click, node } = mount(
      <Switch
        {...common}
        checked
        width={64}
        height={24}
        backgroundActive='red'
        backgroundInactive='gray'
        circleColorActive='white'
        circleColorInactive='blue'
        circleStyle={{ opacity: 0.9 }}
        onChange={onChange}
      />
    )
    expect(button()['aria-checked']).toBe(true)
    expect(button().style).toMatchObject({
      '--switch-on': 'red',
      '--switch-off': 'gray',
      '--switch-thumb-on': 'white',
      '--switch-thumb-off': 'blue'
    })
    expect(button().children.props.style).toMatchObject({ width: 64, height: 24 })
    expect(button().children.props.children.props.style).toMatchObject({ width: 20, opacity: 0.9 })
    rtl()
    down()
    send('pointermove', 30)
    expect(node.style.setProperty).toHaveBeenCalledWith('--switch-position', '0.25')
    send('pointerup', 30)
    click()
    expect(onChange.mock.calls).toEqual([[false]])
  })
})
