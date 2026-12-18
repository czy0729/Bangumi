/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 03:02:17
 *
 * 发现页 Live2D WebView 页面模板
 */
import { _, systemStore } from '@stores'
import { HIT_ACTIONS, MODEL_CONFIG } from './ds'
import {
  getWrappedLive2DJqueryUrl,
  getWrappedLive2DResourceBaseUrl,
  getWrappedLive2DScriptUrl
} from './utils'

import type { SettingLive2DModel } from '@types'

/** 获取 Live2D WebView 页面 */
export function getHtml(width: number, height: number, scale: number = 1) {
  const { live2DModel } = systemStore.setting
  const config = MODEL_CONFIG[live2DModel as keyof typeof MODEL_CONFIG]
  const model =
    config?.path ?? _.select(MODEL_CONFIG.musume_riff.path, MODEL_CONFIG.black_riff.path)
  const finalScale = scale + (config?.scaleAdjust ?? 0)
  const resourceBase = getWrappedLive2DResourceBaseUrl()

  return `<!DOCTYPE html>
    <html lang="en">
    <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Live2D</title>
    <style>
      *{padding:0;margin:0;}
      html,body{width:100%;height:100%;}
      #ukagaka_shell{position:fixed;bottom:0;right:0;z-index:90;}
      #ukagaka_shell div.ui_10{width:90px;height:170px;padding:0 10px;}
      #ukagaka_shell .ukagaka_body{width:100%;height:100%;position:absolute;top:0;left:0;}
      #oml-stage{position:fixed;bottom:0;right:0!important;opacity:0;z-index:80;}
      #oml-canvas{position:relative;z-index:81;width:100%;height:100%;}
    </style>
    </head>
    <body>
    <div id="ukagaka_shell">
      <div class="ui_10">
        <div class="ukagaka_body shell_1">
        <div id="ukagaka_voice"></div>
      </div>
      </div>
    </div>
    <script src="${getWrappedLive2DJqueryUrl()}"></script>
    <script>
      window.addEventListener('load', () => {
        var script = document.createElement('script')
        script.src = '${getWrappedLive2DScriptUrl()}'
        script.onload = () => {
          $(document).ready(() => {
            var chiiLib={
              ukagaka:{
                playVoice:function(list){
                  var id=list[Math.floor(Math.random()*list.length)]
                  var html='<audio><source src="${resourceBase}/img/ukagaka_voice/wave'+id+'.wav" type="audio/wav"></audio>'
                  $('#ukagaka_voice').html(html)
                  var voice=document.querySelector('#ukagaka_voice audio')
                  voice.volume=0.2
                  voice.play()
                }
              }
            }

            OML2D.loadOhMyLive2D({
              sayHello:false,
              tips:false,
              transitionTime:500,
              rootElement:'#ukagaka_shell',
              callback:{
                ready(model){
                  window.modelInstance=model

                  $('#ukagaka_shell .ukagaka_body').css({
                    'animation-name':'oml-stage-slide-out',
                    'animation-duration':'500ms',
                    animationFillMode:'forwards'
                  })

                  window.ReactNativeWebView?.postMessage('loaded')
                },
                hit(hitAreas,model){
                  ${getHitScript(live2DModel)}
                }
              },
              source:'${resourceBase}',
              models:{
                path: '${model}',
                scale:${finalScale},
                stageStyle:{width:${width},height:${height}}
              }})
          })
        }
        document.head.appendChild(script)
      })
    </script>
  </body>
  </html>`
}

function getHitScript(value: SettingLive2DModel) {
  const { live2DVoice } = systemStore.setting
  const config = HIT_ACTIONS[value as keyof typeof HIT_ACTIONS] ?? HIT_ACTIONS.default
  const areas = Object.entries(config)

  return areas
    .map(([area, data], index) => {
      const cond = index === 0 ? 'if' : 'else if'
      const voice =
        live2DVoice && data.voice ? `chiiLib.ukagaka.playVoice([${data.voice.join(',')}])` : ''

      return `
        ${cond}(hitAreas.includes('${area}')){
          model.motion('${data.motion}')
          ${voice}
        }`
    })
    .join('')
}
