/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 03:34:52
 */
import { systemStore } from '@stores'
import { getSupporterConfig } from '@utils/kv/worker'
import { getProxyStrategy } from '@utils/proxy'
import { hmacSHA256 } from '@utils/thirdParty/crypto'
import {
  getHtml,
  getWrappedLive2DJqueryUrl,
  getWrappedLive2DResourceBaseUrl,
  getWrappedLive2DScriptUrl,
  MODEL_CONFIG
} from '../'

jest.mock('@utils/proxy', () => ({
  getProxyStrategy: jest.fn()
}))

jest.mock('@utils/kv/worker', () => ({
  getSupporterConfig: jest.fn()
}))

jest.mock('@utils/thirdParty/crypto', () => ({
  __esModule: true,
  default: { get: () => '[]', set: () => '' },
  get: () => '[]',
  set: () => '',
  hmacSHA256: jest.fn(() => '0123456789abcdef')
}))

const mockedStrategy = getProxyStrategy as jest.Mock
const mockedConfig = getSupporterConfig as jest.Mock
const originalLive2DModel = systemStore.setting.live2DModel
const originalLive2DVoice = systemStore.setting.live2DVoice

beforeEach(() => {
  mockedStrategy.mockReturnValue({ disabled: false, ech: false })
  mockedConfig.mockReturnValue({
    host: '',
    secret: '',
    lainHost: 'https://proxy.example.test',
    lainSecret: 'secret'
  })
})

afterEach(() => {
  ;(systemStore.setting as any).live2DModel = originalLive2DModel
  ;(systemStore.setting as any).live2DVoice = originalLive2DVoice
})

describe('Live2D 地址', () => {
  it('非直连模式全部走内置节点', () => {
    expect(getWrappedLive2DScriptUrl()).toBe(
      'https://proxy.example.test/wrapped/bgm/js/oml-cubism4.min.js?v=0123456789abcdef'
    )
    expect(getWrappedLive2DJqueryUrl()).toBe(
      'https://proxy.example.test/wrapped/pkg/jquery@3.6.0/dist/jquery.min.js?v=0123456789abcdef'
    )
    expect(getWrappedLive2DResourceBaseUrl()).toBe(
      'https://proxy.example.test/wrapped/live2d/0123456789abcdef'
    )
    expect(hmacSHA256).toHaveBeenCalledWith('/wrapped/bgm/js/oml-cubism4.min.js', 'secret')
    expect(hmacSHA256).toHaveBeenCalledWith(
      '/wrapped/pkg/jquery@3.6.0/dist/jquery.min.js',
      'secret'
    )
    expect(hmacSHA256).toHaveBeenCalledWith('/wrapped/live2d', 'secret')
  })

  it('ECH 模式同样走内置节点', () => {
    mockedStrategy.mockReturnValue({ disabled: true, ech: true })
    expect(getWrappedLive2DScriptUrl()).toBe(
      'https://proxy.example.test/wrapped/bgm/js/oml-cubism4.min.js?v=0123456789abcdef'
    )
    expect(getWrappedLive2DJqueryUrl()).toBe(
      'https://proxy.example.test/wrapped/pkg/jquery@3.6.0/dist/jquery.min.js?v=0123456789abcdef'
    )
    expect(getWrappedLive2DResourceBaseUrl()).toBe(
      'https://proxy.example.test/wrapped/live2d/0123456789abcdef'
    )
  })

  it('直连模式走原站', () => {
    mockedStrategy.mockReturnValue({ disabled: true, ech: false })
    expect(getWrappedLive2DScriptUrl()).toBe('https://bgm.tv/js/oml-cubism4.min.js?v3')
    expect(getWrappedLive2DJqueryUrl()).toBe('https://unpkg.com/jquery@3.6.0/dist/jquery.min.js')
    expect(getWrappedLive2DResourceBaseUrl()).toBe('https://bgm.tv')
  })

  it('非直连但未配置内置节点时走原站', () => {
    mockedConfig.mockReturnValue({ host: '', secret: '', lainHost: '', lainSecret: '' })
    expect(getWrappedLive2DScriptUrl()).toBe('https://bgm.tv/js/oml-cubism4.min.js?v3')
    expect(getWrappedLive2DJqueryUrl()).toBe('https://unpkg.com/jquery@3.6.0/dist/jquery.min.js')
    expect(getWrappedLive2DResourceBaseUrl()).toBe('https://bgm.tv')
  })
})

describe('Live2D 页面模板', () => {
  it('模型配置使用 bgm.tv 官方相对路径', () => {
    expect(MODEL_CONFIG.musume_classic.path).toBe('img/musume_2d/bangumi_musume_2d.model3.json?v3')
    expect(MODEL_CONFIG.musume_riff.path).toBe(
      'img/musume_2d_2026/bangumi_musume_2026_parts_grouped.model3.json?v3'
    )
    expect(MODEL_CONFIG.black_riff.path).toBe(
      'img/musume_2d_black_2026/bangumi_black_musume_2026_parts.model3.json?v3'
    )
  })

  it('仅内嵌当前模型和启用的经典款语音', () => {
    for (const [id, config] of Object.entries(MODEL_CONFIG)) {
      ;(systemStore.setting as any).live2DModel = id
      ;(systemStore.setting as any).live2DVoice = true
      const html = getHtml(210, 325)
      expect(html).not.toContain('<script src=')
      expect(html).toContain(`"/${config.path.split('?')[0]}"`)
      expect(html.match(/data:image\/webp;base64,/g)).toHaveLength(1)
      expect(html.match(/data:audio\/mp4;base64,/g) ?? []).toHaveLength(id === 'musume_classic' ? 17 : 0)
    }
    ;(systemStore.setting as any).live2DModel = 'musume_classic'
    ;(systemStore.setting as any).live2DVoice = false
    expect(getHtml(210, 325)).not.toContain('data:audio/')
  })
})
