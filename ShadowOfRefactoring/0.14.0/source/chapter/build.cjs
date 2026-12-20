const fs=require('fs'), read=p=>fs.readFileSync(p,'utf8');
require('./pack.cjs');
const assets=['5108','47ed','3a3c','9e3c','d603','b9ca','2c5e','46dd','bf59'].map(id=>{
 const dir='generated_images/';
 return 'data:image/png;base64,'+fs.readFileSync(dir+fs.readdirSync(dir).find(n=>n.startsWith('exec-'+id))).toString('base64')
});
assets.push('data:image/png;base64,'+fs.readFileSync('Shadow-HUD-Concepts.png').toString('base64')); const styles=['class/style','metal/atlas.css','metal/style','expedition/style.css','chapter/style.css'].map(read).join('\n');
assets.push(...['boar','spider'].map(name=>'data:image/png;base64,'+fs.readFileSync('chapter/'+name+'.png').toString('base64')))
for(const n of fs.readdirSync('chapter/art').sort())assets.push('data:image/'+(n.endsWith('png')?'png':'jpeg')+';base64,'+b64Art(n))
function b64Art(n){return fs.readFileSync('chapter/art/'+n).toString('base64')}
const page=read('metal/ui').replaceAll('Восьмая тень','Лесная тропа')
 .replace('Карта деревни','Дорога к башне')
 .replace(/<div id="hud">[\s\S]*?<article/, '<div class="bars"><div><b id="who"></b><span id="hp"></span><span id="mp"></span></div><div><b>Лесная тропа</b><span id="enemy"></span><em id="info"></em></div></div><strong id="hit"></strong></div><article')
 .replace('width="84" height="103"','width="336" height="412"')
 .replace('<div class="portrait">','<div class="portrait" tabindex="0" role="button" aria-label="Меню" title="Меню">')
 .replace(/<small>Время суток[\s\S]*?DIALOGS/,'<div class="buttons"><button id="train">Тренировка</button><button id="jumpChapter">DEV · Глава I</button><button id="jumpWatch">DEV · Глава II</button><button id="restart">Начать заново</button></div></dialog>')
 .replace('<h2>Меню</h2>','<h2>Снаряжение</h2><div id="pack"></div><button id="resume"></button><p id="saved"></p><details><summary>Журнал заданий</summary><div id="log"></div></details>')

 .replace('<p id="task"></p>','<p id="task"></p><div id="moves"><button id="strike">Удар</button><button id="spell">Руна · 6 маны</button><button hidden id="again">Ещё бой</button></div>')
 .replace('<div class="actions">','<div id="symbols" aria-label="Символы Python"></div><div class="actions">')
 .replace('STYLE',()=>styles);
const scripts=[read('expedition/actors.js'),'const legend='+JSON.stringify(read('Shadow-Prologue-v2.md').split('### Вступление • Вариант А')[1].split('### У ворот')[0].trim().split('\n\n'))+';',read('chapter/book.js'),read('chapter/scene.js'),read('chapter/battle.js'),read('chapter/trails.js'),read('chapter/editor.js'),read('chapter/visuals.js'),read('chapter/progress.js'),read('chapter/camera.js'),read('chapter/atmosphere.js'),read('chapter/mechanisms.js'),read('chapter/tasks.js'),read('chapter/watch.js'),read('chapter/combat.js'), 'start('+JSON.stringify(assets)+');'].join('\n');
const safe=s=>s.replace(/<\/script/ig,'<\\/script');
fs.writeFileSync('Shadow-Watch-0140.html',page+'<script type="text/plain" id="engine">'+safe(read('/tmp/pyworker.js'))+'</script><script>'+safe(scripts)+'</script><!--'+read('class/py/license.txt')+read('class/py/python.txt')+'--></body></html>');
