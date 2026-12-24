// Generate one local-only review file. The sole inputs are the built project and checked wm-art-1 data.
const fs=require('node:fs'),P=require('node:path'),assert=require('node:assert/strict')
const game=P.resolve(__dirname,'../../..'),out=P.resolve(__dirname,'../返件-v1/试演')
const text=f=>fs.readFileSync(P.resolve(game,f),'utf8')
const image=f=>'data:image/png;base64,'+fs.readFileSync(P.resolve(game,f)).toString('base64')
const scene=image('station.png'),faces=image('portraits.png')
const policy='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; img-src data: blob:; media-src data: blob:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">'
const inline=s=>JSON.stringify(s).replace(/</g,'\\u003c')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;')
const css=s=>s.replace(/url\(['"]?station\.png['"]?\)/g,'var(--wj-station)').replace(/url\(['"]?portraits\.png['"]?\)/g,'var(--wj-portraits)')
const main=text(P.join(__dirname,'preview-v1.html'))
const gallery=text(P.join(out,'04_刻纹试映.html')).replace(scene,'__STATION_INK__')
assert(gallery.includes('__STATION_INK__'))
const board=text('board.js').replace('a.src=src',"a.src=src==='portraits.png'?window.wjPortraitData:src==='station.png'?window.wjStationData:src")
assert(board.includes('window.wjPortraitData'))
const room=css(text('room.js'))
assert(!/<\/script/i.test(room+board))
const app=text('index.html').replace(/<link rel="icon"[^>]*>/,'')
 .replace(/<link rel="stylesheet" href="([a-z-]+\.css)">/g,(_,f)=>'<style>'+css(text(f))+'</style>')
 .replace('<script src="board.js"></script>',()=>'<script>'+board+'</script>')
 .replace('<script src="room.js"></script>',()=>'<script>'+room+'</script>')
assert(!/<(?:script|link)[^>]+(?:src|href)=/.test(app))
const notice='<html lang="zh-CN"><meta charset="UTF-8"><title>外境 · 许可</title><body style="max-width:880px;margin:auto;padding:2rem;background:#171819;color:#e4d4b5"><h1>试演组件</h1>本文件用于《外境战图》内部美术复核。美术包由作者提供，第三方组件各自保留原许可。使用浏览器后退返回。'+['obr-d6','package'].map((dir,i)=>'<h2>'+(i?'cannon-es':'Owlbear Rodeo · D6')+'</h2><pre style="white-space:pre-wrap">'+esc(text('../投骰研究/'+dir+'/LICENSE'))+'</pre>').join('')+'</body></html>'
// Only fixed, escaped project documents can be selected. No input text is written into markup.
const html='<!doctype html><html lang="zh-CN"><meta charset="UTF-8">'+policy+'<script>\n'+
 'window.wjStationData='+inline(scene)+';window.wjPortraitData='+inline(faces)+';\n'+
 '(()=>{const q=new URLSearchParams(location.search);const sheet=q.has("licenses")?'+inline(notice)+':q.has("gallery")?'+inline(gallery)+'.replace("__STATION_INK__",window.wjStationData):q.has("stage")||q.has("team")||q.has("village")?'+inline(app)+':'+inline(main)+';\n'+
 // A large data: URL exceeds Chromium's size cap for CSS custom properties.
 'function assetUrl(data){const b=data.split(",")[1];const buf=Uint8Array.fromBase64?Uint8Array.fromBase64(b):Uint8Array.from(atob(b),v=>v.charCodeAt(0));return URL.createObjectURL(new Blob([buf],{type:"image/png"}))}\n'+
 'if(!q.has("gallery")&&!q.has("licenses")){document.documentElement.style.setProperty("--wj-station","url("+assetUrl(window.wjStationData)+")");document.documentElement.style.setProperty("--wj-portraits","url("+assetUrl(window.wjPortraitData)+")")}\n'+
 'document.write(sheet.replace(/^<!doctype html>/i,""))})()\n</script>'
const dest=P.join(out,'06_刻纹剧场.html')
fs.writeFileSync(dest,html)
console.log(P.basename(dest),fs.statSync(dest).size,'bytes')
