/*
 * @Author: czy0729
 * @Date: 2026-12-03 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-04 00:54:38
 *
 * 验证个人签名编辑: 镜像站域名归一、avatar / bg 标签替换与追加、空标签清理
 */
jest.mock('@stores', () => ({
  _: { window: { height: 667 } },
  systemStore: {
    setting: {
      workerProxyDisabled: false,
      workerProxy: ''
    }
  }
}))

import { systemStore } from '@stores'
import { buildSign, normalizeSign } from '../utils'

const setting = systemStore.setting

beforeEach(() => {
  setting.workerProxyDisabled = false
  setting.workerProxy = ''
})

describe('normalizeSign', () => {
  it('关闭代理时原样返回', () => {
    setting.workerProxyDisabled = true
    setting.workerProxy = 'https://proxy.example.com'

    expect(normalizeSign('[bg]https://proxy.example.com/a.png[/bg]')).toBe(
      '[bg]https://proxy.example.com/a.png[/bg]'
    )
  })

  it('未配置代理时原样返回', () => {
    expect(normalizeSign('[bg]https://proxy.example.com/a.png[/bg]')).toBe(
      '[bg]https://proxy.example.com/a.png[/bg]'
    )
  })

  it('把代理域名替换成主站域名, 忽略域名后的路径', () => {
    setting.workerProxy = 'https://proxy.example.com/api'

    expect(normalizeSign('[bg]https://proxy.example.com/a.png[/bg]')).toBe(
      '[bg]https://bgm.tv/a.png[/bg]'
    )
  })

  it('保留链接原有协议', () => {
    setting.workerProxy = 'https://proxy.example.com'

    expect(normalizeSign('[bg]http://proxy.example.com/a.png[/bg]')).toBe(
      '[bg]http://bgm.tv/a.png[/bg]'
    )
  })

  it('带端口的代理地址整体替换', () => {
    setting.workerProxy = 'http://proxy.example.com:8080/api'

    expect(normalizeSign('[bg]https://proxy.example.com:8080/a.png[/bg]')).toBe(
      '[bg]https://bgm.tv/a.png[/bg]'
    )
  })

  it('主机名中的正则元字符按字面匹配', () => {
    setting.workerProxy = 'https://proxy.example.com'

    // 未转义时 '.' 会匹配任意字符, 把 proxyXexample.com 也替换掉
    expect(normalizeSign('[bg]https://proxyXexample.com/a.png[/bg]')).toBe(
      '[bg]https://proxyXexample.com/a.png[/bg]'
    )
  })

  it('代理地址只有协议时原样返回', () => {
    setting.workerProxy = 'https://'

    expect(normalizeSign('[bg]https://proxy.example.com/a.png[/bg]')).toBe(
      '[bg]https://proxy.example.com/a.png[/bg]'
    )
  })

  it('正文里出现同一域名时保持原样', () => {
    setting.workerProxy = 'https://proxy.example.com'

    expect(normalizeSign('我的域名是 proxy.example.com')).toBe('我的域名是 proxy.example.com')
  })
})

describe('buildSign', () => {
  it('没有标签时追加 avatar / bg 块', () => {
    expect(buildSign('', 'a.png', 'b.png')).toEqual({
      newbio:
        '[color=#444444][size=0][avatar]a.png[/avatar][/size][/color][color=#444444][size=0][bg]b.png[/bg][/size][/color]',
      bg: 'b.png'
    })
  })

  it('已有标签时替换内容并保留其他文本', () => {
    const result = buildSign('[avatar]old.png[/avatar] hi [bg]old.png[/bg]', 'a.png', 'b.png')

    expect(result.newbio).toBe('[avatar]a.png[/avatar] hi [bg]b.png[/bg]')
    expect(result.bg).toBe('b.png')
  })

  it('未包裹的 size=0 块补上 color 包裹', () => {
    const result = buildSign('[size=0][avatar]old.png[/avatar][/size]', 'a.png', 'b.png')

    expect(result.newbio).toBe(
      '[color=#444444][size=0][avatar]a.png[/avatar][/size][/color][color=#444444][size=0][bg]b.png[/bg][/size][/color]'
    )
  })

  it('清理空的 avatar / bg 标签块', () => {
    expect(
      buildSign('[color=#444444][size=0][avatar][/avatar][/size][/color]', 'a.png', 'b.png')
    ).toEqual({
      newbio:
        '[color=#444444][size=0][avatar]a.png[/avatar][/size][/color][color=#444444][size=0][bg]b.png[/bg][/size][/color]',
      bg: 'b.png'
    })
  })

  it('pixiv 缩略图路径去掉尺寸后缀', () => {
    const result = buildSign('[bg]old.png[/bg]', '', 'https://i.pixiv.re/c/540x540_70/img/1.png')

    expect(result.bg).toBe('https://i.pixiv.re/img/1.png')
    expect(result.newbio).toBe('[bg]https://i.pixiv.re/img/1.png[/bg]')
  })

  it('写入前先归一镜像站域名', () => {
    setting.workerProxy = 'https://proxy.example.com'

    // 正文里的镜像站地址不在 [bg] / [avatar] 替换范围内, 才能观察到 normalizeSign 的效果
    const result = buildSign('封面 https://proxy.example.com/a.png', '', 'b.png')

    expect(result.newbio).toContain('https://bgm.tv/a.png')
    expect(result.newbio).not.toContain('proxy.example.com')
  })
})
