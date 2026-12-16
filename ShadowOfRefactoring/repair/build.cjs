const fs=require('fs'), read=p=>fs.readFileSync(p,'utf8');
require('../class/pack.cjs');
const assets=['5108','47ed','61ca','9e3c'].map(id=>{
 const dir='generated_images/';
 return 'data:image/png;base64,'+fs.readFileSync(dir+fs.readdirSync(dir).find(n=>n.startsWith('exec-'+id))).toString('base64')
});
const styles=['class/style','metal/atlas.css','metal/style','repair/style.css'].map(read).join('\n');
const page=read('metal/ui').replaceAll('Восьмая тень','У ворот')
 .replace('Карта деревни','Встреча у ворот')
 .replace(/<div id="hud">[\s\S]*?<article/, '<div id="stock" hidden></div><button hidden id="compareRoof">До ремонта</button><button id="visit" class="metallic" hidden></button></div><article')
 .replace('width="84" height="103"','width="336" height="412"')
 .replace('<div class="portrait">','<div class="portrait" tabindex="0" role="button" aria-label="Повторить реплику" title="Повторить реплику">')
 .replace(/<small>Время суток[\s\S]*?DIALOGS/,read('repair/options.html'))
 .replace('<body>','<body class="cover">')
 .replace('<aside',read('repair/entry.html')+'<aside')
 .replace('<p id="task"></p>','<p id="task"></p><button id="forward" class="metallic">Дальше ›</button>')
 .replace('<div class="actions">','<div id="symbols" aria-label="Символы Python"></div><div class="actions">')
 .replace('STYLE',()=>styles);
const runtime=read('repair/editor.js');
const narrative=read('Shadow-Prologue-v2.md').split('### Вступление • Вариант А')[1].split('### У ворот')[0].trim().split(/\n\s*\n/);
if(narrative.length!==10) throw Error('Проверь разбивку вступления');
const scripts=['const introduction='+JSON.stringify(narrative)+';'].concat([read('repair/quests.js'),read('repair/economy.js'),read('repair/works.js'),read('repair/village.js'),read('repair/actors.js'),read('repair/passage.js'),read('repair/scene.js'),read('repair/story.js'),read('repair/dialogue.js'),runtime, 'start('+JSON.stringify(assets)+');']).join('\n');
const safe=s=>s.replace(/<\/script/ig,'<\\/script');
fs.writeFileSync('Shadow-Repair.html',page+'<script type="text/plain" id="engine">'+safe(read('/tmp/pyworker.js'))+'</script><script>'+safe(scripts)+'</script><!--'+read('class/py/license.txt')+read('class/py/python.txt')+'--></body></html>');
