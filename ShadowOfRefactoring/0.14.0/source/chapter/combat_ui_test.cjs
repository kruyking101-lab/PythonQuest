const fs=require('fs'),vm=require('vm')
const html=fs.readFileSync('../Shadow-Watch-0140.html','utf8')
const source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('start(["data:image'))
console.log('source length',source.length,html.includes('id="train"'))
const nodes={}
function element(){
 const data={children:[],style:{},value:'',dataset:{},append(...v){this.children.push(...v)},prepend(...v){this.children.unshift(...v)},replaceChildren(...v){this.children=v},get firstChild(){return this.children[0]||element()},get firstElementChild(){return this.firstChild},get lastElementChild(){return this.children.at(-1)||element()}, get parentElement(){return element()},get previousElementSibling(){return element()},get classList(){return element()},get options(){return []}}
 return new Proxy(data,{get:(t,k)=>k in t?t[k]:()=>element()})
}
const ctx={assert:require('node:assert/strict'),document:{getElementById:k=>nodes[k]??=element(),querySelector:element,body:element(),createElement:element,addEventListener(){}},console,window:element(),matchMedia:()=>({matches:true}),localStorage:{getItem:()=>null,setItem(){}},innerWidth:1200,performance,setTimeout:fn=>fn(),getComputedStyle:()=>({lineHeight:24})}
try{vm.runInNewContext(source+`
;(async()=>{
 imgs=Array(30).fill({src:'x'});runnable=true
 enterArena()
 assert.equal(scene,'arena');assert.equal(stage,51);assert.equal($('check').textContent,'В бой')
 console.log(stage,scene,lessons.length,life,foes,$('mission').textContent,$('check').textContent)
 await playCombat({combat:[{line:2,kind:'attack',damage:6,target:1,loss:15,foes:[6,18],mana:10,potions:1,life:15}],reason:'retry'})
 $('moves').firstChild.onclick()
 assert.equal(life,30);assert.equal(foes[1],18)
 console.log('retry',stage,life,foes)
 assert.equal(scene,'arena');assert.equal(stage,51);assert.equal($('check').textContent,'В бой')
 watchStart();go(8,true);console.log(stage,scene,$('mission').textContent)
 await playCombat({combat:[{line:2,kind:'attack',damage:25,target:1,loss:0,foes:[0],mana:10,potions:1,life:6}],won:true})
 assert.equal(life,30);assert.equal($('mission').textContent,'Странница')
 console.log('success',life,$('mission').textContent)
})()
`,ctx)}catch(e){console.log(e.stack.slice(0,600));process.exitCode=1}
