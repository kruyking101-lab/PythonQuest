const fs=require('fs');
const picture=id=>fs.readFileSync('generated_images/'+fs.readdirSync('generated_images').find(s=>s.startsWith('exec-'+id))).toString('base64');
const page=fs.readFileSync('atlas/index.html','utf8')
 .replace('OUTER_PNG',()=>picture('31fd'))
 .replace('INNER_PNG',()=>picture('9e3'));
fs.writeFileSync('Shadow-Atlas.html',page);
