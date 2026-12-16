const fs=require('fs'), read=p=>fs.readFileSync(p,'utf8');
require('../class/pack.cjs');
const assets=['5108','47ed','61ca'].map(id=>{
 const dir='generated_images/';
 return 'data:image/png;base64,'+fs.readFileSync(dir+fs.readdirSync(dir).find(n=>n.startsWith('exec-'+id))).toString('base64')
});
const styles=['class/style','metal/atlas.css','metal/style','villageview/style.css'].map(read).join('\n');
const page=read('metal/ui').replaceAll('Восьмая тень','У ворот')
 .replace('Карта деревни','Встреча у ворот')
 .replace(/<div id="hud">[\s\S]*?<article/, '</div><article')
 .replace('width="84" height="103"','width="336" height="412"')
 .replace('<div class="portrait">','<div class="portrait" tabindex="0" role="button" aria-label="Повторить реплику" title="Повторить реплику">')
 .replace(/<small>Время суток[\s\S]*?DIALOGS/,read('villageview/options.html'))
 .replace('<body>','<body class="cover">')
 .replace('<aside',read('villageview/entry.html')+'<aside')
 .replace('<p id="task"></p>','<p id="task"></p><button id="forward" class="metallic">Дальше ›</button>')
 .replace('STYLE',()=>styles);
const game=read('metal/game.js');
const section=(a,b)=>game.slice(game.indexOf(a),game.indexOf(b,game.indexOf(a)));
const editor=section('function highlight()','function success()').replace('editor.onfocus=()=>{held.clear();sprint=false};','')
 +section('function lock(','loadLesson(0);').replace('if(data.error){',"if(data.error){speak('В записи ошибка. Сверюсь с книгой.');")
 .replace(/   feedback\('Проверка .*/, "   speak('Тишина… Может, я пропустил'+(hero?'':'а')+' букву?');feedback('Ожидалось «'+expected+'», получено '+shown+'. '+l.tip)");
const runtime=editor.replace('clearOutput();message(', 'if(step<challenge){step=challenge;showStep()} check=step===challenge;save();clearOutput();message(');
const narrative=read('Shadow-Prologue-v2.md').split('### Вступление • Вариант А')[1].split('### У ворот')[0].trim().split(/\n\s*\n/);
if(narrative.length!==10) throw Error('Проверь разбивку вступления');
const scripts=['const introduction='+JSON.stringify(narrative)+';'].concat([read('villageview/actors.js'),read('villageview/passage.js'),read('villageview/scene.js'),read('villageview/story.js'),read('villageview/dialogue.js'),runtime, 'start('+JSON.stringify(assets)+');']).join('\n');
const safe=s=>s.replace(/<\/script/ig,'<\\/script');
fs.writeFileSync('Shadow-Village-UI.html',page+'<script type="text/plain" id="engine">'+safe(read('/tmp/pyworker.js'))+'</script><script>'+safe(scripts)+'</script><!--'+read('class/py/license.txt')+read('class/py/python.txt')+'--></body></html>');
