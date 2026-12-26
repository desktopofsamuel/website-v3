import {mountStudio} from './scene.js'

mountStudio(document.body,{posts:[],...__STUDIO_ASSETS__},path=>{
 window.open('https://desktopofsamuel.com'+path,'_blank','noopener')
})
