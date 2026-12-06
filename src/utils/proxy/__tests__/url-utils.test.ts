/*
 * @Author: czy0729
 * @Date: 2026-12-07 11:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 11:00:00
 *
 * 代理地址纯字符串工具: 域名提取、域名替换与签名参数清理
 */
import { getDomain, getPathname, removeSign, replaceDomain } from '../url-utils'

describe('getDomain', () => {
  it('取域名, 忽略端口与路径', () => {
    expect(getDomain('https://lain.bgm.tv:8080/a.jpg?x=1')).toBe('lain.bgm.tv')
    expect(getDomain('//lain.bgm.tv/a.jpg')).toBe('lain.bgm.tv')
  })

  it('空值与非法地址返回空串', () => {
    expect(getDomain('')).toBe('')
    expect(getDomain('/a.jpg')).toBe('')
  })
})

describe('getPathname', () => {
  it('去掉域名与查询串', () => {
    expect(getPathname('https://lain.bgm.tv/pic/cover/l/1.jpg?a=1#h')).toBe('/pic/cover/l/1.jpg')
  })

  it('相对路径原样返回', () => {
    expect(getPathname('/a.jpg')).toBe('/a.jpg')
  })
})

describe('replaceDomain', () => {
  it('只替换开头的域名, 路径里的同名字符串不动', () => {
    expect(
      replaceDomain('https://bgm.tv/bgm.tv/a.jpg', 'bgm.tv', 'https://proxy.example.com')
    ).toBe('https://proxy.example.com/bgm.tv/a.jpg')
  })

  it('域名不匹配时不替换', () => {
    expect(replaceDomain('https://other.tv/a.jpg', 'bgm.tv', 'https://proxy.example.com')).toBe(
      'https://other.tv/a.jpg'
    )
  })

  it('替换域名时一并去掉原端口', () => {
    expect(
      replaceDomain('https://bgm.tv:8080/a.jpg?x=1', 'bgm.tv', 'https://proxy.example.com')
    ).toBe('https://proxy.example.com/a.jpg?x=1')
  })

  it('域名里的点按字面量匹配', () => {
    expect(replaceDomain('https://bgmXtv/a.jpg', 'bgm.tv', 'https://proxy.example.com')).toBe(
      'https://bgmXtv/a.jpg'
    )
  })
})

describe('removeSign', () => {
  it('只去掉 v 参数, 保留其它参数与 hash', () => {
    expect(removeSign('https://x/a.jpg?a=1&v=2&b=3#h')).toBe('https://x/a.jpg?a=1&b=3#h')
  })

  it('参数大小写不敏感', () => {
    expect(removeSign('https://x/a.jpg?V=2')).toBe('https://x/a.jpg')
  })

  it('没有查询串时原样返回', () => {
    expect(removeSign('https://x/a.jpg')).toBe('https://x/a.jpg')
    expect(removeSign('https://x/a.jpg#h')).toBe('https://x/a.jpg#h')
  })
})
