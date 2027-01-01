/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 *
 * 发现页 Live2D 离线 WebView 页面
 */
import { _, systemStore } from '@stores'
import { HIT_ACTIONS, MODEL_CONFIG } from './ds'

const resources = {
  musume_classic: () => require('@assets/live2d/musume_classic.json') as string,
  musume_riff: () => require('@assets/live2d/musume_riff.json') as string,
  black_riff: () => require('@assets/live2d/black_riff.json') as string
}

export function getLive2DModel(): keyof typeof MODEL_CONFIG {
  const { live2DModel } = systemStore.setting
  if (live2DModel === 'musume_classic' || live2DModel === 'black_riff' || live2DModel === 'musume_riff') {
    return live2DModel
  }
  return _.select('musume_riff' as const, 'black_riff' as const)
}

export function getHtml(
  width: number,
  height: number,
  scale: number = 1,
  id: keyof typeof MODEL_CONFIG = getLive2DModel(),
  voice: boolean = systemStore.setting.live2DVoice
) {
  const { path, scaleAdjust } = MODEL_CONFIG[id]
  const voices =
    id === 'musume_classic' && voice ? (require('@assets/live2d/voice.json') as string) : 'null'

  return `<!doctype html>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta http-equiv="Content-Security-Policy" content="connect-src 'none'; img-src data:; media-src data:">
    <style>body{margin:0;overflow:hidden}#ukagaka_shell{position:fixed;bottom:0;right:0}canvas{display:block;width:100%;height:100%}</style>
    <div id="ukagaka_shell"></div>
    <script>const resources=${resources[id]()}</script>
    <script>${require('@assets/live2d/engine.json')}</script>
    <script>
      const actions=${JSON.stringify(HIT_ACTIONS[id] ?? HIT_ACTIONS.default)}
      const voices=${voices}
      let player
      OML2D.loadOhMyLive2D({
        rootElement:'#ukagaka_shell',transitionTime:500,source:'https://live2d.invalid/',
        models:{path:'${path}',scale:${scale + scaleAdjust},stageStyle:{width:${width},height:${height}}},
        callback:{
          ready(){window.ReactNativeWebView?.postMessage('loaded')},
          hit(areas,model){
            const action=actions[Object.keys(actions).find(key=>areas.includes(key))]
            if(!action)return
            model.motion(action.motion)
            const list=action.voice
            if(!voices||!list)return
            if(!player){player=new Audio();player.volume=0.2}
            player.src=voices[list[Math.floor(Math.random()*list.length)]]
            player.play().catch(error=>{if(error.name!=='AbortError')console.error(error)})
          }
        }
      })
    </script>`
}
