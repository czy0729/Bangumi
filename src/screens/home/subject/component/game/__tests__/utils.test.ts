/*
 * @Author: czy0729
 * @Date: 2026-12-18 08:10:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 08:10:00
 */
jest.mock('@utils/thirdParty/dlsite-vndb', () => ({
  __esModule: true,
  isNsfwScreenshot: (item: { sexual: number; violence: number }) =>
    item.sexual >= 2 || item.violence >= 2
}))

import { buildGalleryImageMap, getGalleryView } from '../externalThumbs/utils'

import type { GallerySource } from '../ds'
import type { GalleryImage } from '../externalThumbs/types'

const VNDB_SHOT = {
  id: '1',
  url: 'https://cdn.vndb.org/sf.t/1.jpg',
  dims: [1920, 1080] as [number, number],
  sexual: 2,
  violence: 0,
  thumbnail: 'https://cdn.vndb.org/sf.t/1-thumb.jpg',
  thumbnail_dims: [256, 144] as [number, number]
}

function image(url: string, nsfw: boolean = false): GalleryImage {
  return { url, fullUrl: url, nsfw }
}

function fullMap(
  overrides: Partial<Record<GallerySource, GalleryImage[]>> = {}
): Record<GallerySource, GalleryImage[]> {
  return {
    vndb: overrides.vndb ?? [],
    dlsite: overrides.dlsite ?? [],
    steam: overrides.steam ?? [],
    getchu: overrides.getchu ?? []
  }
}

describe('buildGalleryImageMap', () => {
  it('统一各来源字段与 NSFW 标记', () => {
    const map = buildGalleryImageMap(
      {
        vndb: [VNDB_SHOT],
        dlsite: [{ url: 'https://dl/1.jpg' }, { url: 'https://dl/2.jpg' }],
        getchu: [{ thumbnail: 'https://getchu/t.jpg', url: 'https://getchu/full.jpg' }],
        steam: [{ thumbnail: 'https://steam/t.jpg', url: 'https://steam/full.jpg' }]
      },
      true
    )

    expect(map.vndb[0]).toEqual({
      url: VNDB_SHOT.thumbnail,
      fullUrl: 'https://cdn.vndb.org/sf/1.jpg',
      nsfw: true
    })
    expect(map.dlsite.map(item => item.nsfw)).toEqual([false, true])
    expect(map.getchu[0]).toEqual({
      url: 'https://getchu/t.jpg',
      fullUrl: 'https://getchu/full.jpg',
      nsfw: false
    })
    expect(map.steam[0]).toEqual({
      url: 'https://steam/t.jpg',
      fullUrl: 'https://steam/full.jpg',
      nsfw: false
    })
  })

  it('非 NSFW 条目所有来源均不标记 NSFW', () => {
    const map = buildGalleryImageMap(
      {
        dlsite: [{ url: 'https://dl/1.jpg' }, { url: 'https://dl/2.jpg' }],
        getchu: [
          { thumbnail: 'https://getchu/t1.jpg', url: 'https://getchu/1.jpg' },
          { thumbnail: 'https://getchu/t2.jpg', url: 'https://getchu/2.jpg' }
        ]
      },
      false
    )

    expect(map.dlsite.every(item => !item.nsfw)).toBe(true)
    expect(map.getchu.every(item => !item.nsfw)).toBe(true)
  })
})

describe('getGalleryView', () => {
  it('来源顺序固定为 VNDB → DLsite → Steam → Getchu', () => {
    const view = getGalleryView(
      fullMap({
        vndb: [image('v')],
        dlsite: [image('d')],
        steam: [image('s')],
        getchu: [image('g')]
      }),
      '',
      true
    )

    expect(view.availableSources).toEqual(['vndb', 'dlsite', 'steam', 'getchu'])
    expect(view.segmentData).toEqual(['VNDB (1)', 'DLsite (1)', 'Steam (1)', 'Getchu (1)'])
  })

  it('selectedSource 失效时回退到首个可用来源', () => {
    const view = getGalleryView(
      fullMap({
        dlsite: [image('d')],
        getchu: [image('g')]
      }),
      'vndb',
      true
    )

    expect(view.availableSources).toEqual(['dlsite', 'getchu'])
    expect(view.activeSource).toBe('dlsite')
    expect(view.images).toEqual([image('d')])
    expect(view.sourceIndex).toBe(0)
  })

  it('selectedSource 有效时使用选中来源', () => {
    const view = getGalleryView(
      fullMap({
        vndb: [image('v')],
        getchu: [image('g')]
      }),
      'getchu',
      true
    )

    expect(view.activeSource).toBe('getchu')
    expect(view.images).toEqual([image('g')])
    expect(view.sourceIndex).toBe(1)
  })

  it('普通用户过滤 DLsite 的 NSFW 预览', () => {
    const view = getGalleryView(
      fullMap({
        dlsite: [image('d1'), image('d2', true)]
      }),
      'dlsite',
      false
    )

    expect(view.images).toHaveLength(2)
    expect(view.safeImages).toEqual([image('d1')])
    expect(view.previews).toEqual([{ url: 'd1' }])
  })

  it('高级用户保留 DLsite 的 NSFW 预览', () => {
    const view = getGalleryView(
      fullMap({
        dlsite: [image('d1'), image('d2', true)]
      }),
      'dlsite',
      true
    )

    expect(view.safeImages).toHaveLength(2)
    expect(view.previews).toEqual([{ url: 'd1' }, { url: 'd2' }])
  })

  it('VNDB 来源对普通用户也保留全部预览 (原逻辑)', () => {
    const view = getGalleryView(
      fullMap({
        vndb: [image('v1'), image('v2', true)]
      }),
      'vndb',
      false
    )

    expect(view.safeImages).toHaveLength(2)
    expect(view.previews).toHaveLength(2)
  })
})
