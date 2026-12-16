const fs=require('fs'), read=p=>fs.readFileSync(p,'utf8');
require('../class/pack.cjs');
const assets=['31fd','47ed','61ca'].map(id=>{
 const dir='generated_images/';
 return 'data:image/png;base64,'+fs.readFileSync(dir+fs.readdirSync(dir).find(n=>n.startsWith('exec-'+id))).toString('base64')
});
const styles=['class/style','metal/atlas.css','metal/style','portraits/style.css'].map(read).join('\n');
const page=read('metal/ui').replaceAll('Восьмая тень','Ворота крепости')
 .replace('Карта деревни','Встреча у ворот')
 .replace(/<div id="hud">[\s\S]*?<article/, '<div class="strip place"><button id="girl">Странница</button><button id="boy">Странник</button></div></div><article')
 .replace('width="84" height="103"','width="336" height="412"')
 .replace('<div class="portrait">','<div class="portrait" tabindex="0" role="button" aria-label="Повторить реплику" title="Повторить реплику">')
 .replace(/<small>Время суток[\s\S]*?DIALOGS/,read('portraits/options.html'))
 .replace('STYLE',()=>styles);
const game=read('metal/game.js');
const section=(a,b)=>game.slice(game.indexOf(a),game.indexOf(b,game.indexOf(a)));
const editor=section('function highlight()','function success()').replace('editor.onfocus=()=>{held.clear();sprint=false};','')
 +section('function lock(','loadLesson(0);').replace('if(data.error){',"if(data.error){speak('В записи ошибка. Сверюсь с книгой.');")
 .replace(/   feedback\('Проверка .*/, "   speak('Тишина… Может, я пропустил'+(hero?'':'а')+' букву?');feedback('Ожидалось «'+expected+'», получено '+shown+'. '+l.tip)");
const scripts=[read('portraits/actors.js'),read('portraits/scene.js'),read('portraits/dialogue.js'),editor, 'start('+JSON.stringify(assets)+');'].join('\n');
const safe=s=>s.replace(/<\/script/ig,'<\\/script');
fs.writeFileSync('Shadow-Portraits.html',page+'<script type="text/plain" id="engine">'+safe(read('/tmp/pyworker.js'))+'</script><script>'+safe(scripts)+'</script><!--'+read('class/py/license.txt')+read('class/py/python.txt')+'--></body></html>');
