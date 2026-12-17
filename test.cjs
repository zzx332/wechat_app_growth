const assert=require('node:assert/strict'),fs=require('fs'),{init,g,apply,copy,money}=require('./miniprogram/engine')
let page,storage
global.Page=p=>page=p
global.wx={arrayBufferToBase64:b=>Buffer.from(b).toString('base64'),getStorageSync:()=>storage,setStorageSync:(k,v)=>storage=v,showToast(){},showModal(o){if(o.title==='操作未保存')throw Error(o.content)}}
require('./miniprogram/pages/home')
page.setData=x=>{Object.assign(page.data,x);assert(JSON.stringify(x).length<900000)}
for(const m of fs.readFileSync('miniprogram/pages/home.wxml','utf8').matchAll(/bind\w+="(\w+)"/g))assert.equal(typeof page[m[1]],'function',m[1])
for(const i of g.availableIds){
 const art=require('./miniprogram/art')
 assert(art([],null,[],i).some(Boolean))
 for(const gender of ['male','female'])assert(art([i],gender).some(Boolean))
}
const d=g.today(),tick={type:'tick',i:0,id:'0',cycle:0},sign={type:'sign'}
let user='Alpha',db={users:[],matches:[]}
const mod=require('module'),orig=mod._load
mod._load=function(n,...r){return n==='wx-server-sdk'?{init(){},getWXContext:()=>({OPENID:user}),database:()=>({runTransaction:fn=>fn({collection:()=>({doc:()=>({get:()=>({data:copy(db)}),set:o=>db=o.data})})})})}:orig.call(this,n,...r)}
const main=require('./cloudfunctions/guild').main
mod._load=orig
async function call(b){let r=await main({...b,day:d,v:db.users.find(x=>x.key===user)?.v||0});assert(!r.error,r.error);return r}
;(async()=>{
await page.run('read')
for(let tab=0;tab<8;tab++){page.data.tab=tab;page.refresh();if(tab===3)for(let cat=0;cat<11;cat++){page.data.cat=cat;page.refresh()}}
page.data.tab=0
page.refresh()
assert.equal(page.data.nav.length,5)
assert.equal(page.data.job.name,'日语')
assert.equal(page.data.heat.weeks.length,18)
let swipe=id=>{
 const currentTarget={dataset:{id}}
 page.startTouch({touches:[{clientX:280,clientY:100}]})
 page.endTouch({currentTarget,changedTouches:[{clientX:120,clientY:104}]})
}
swipe("0");assert.equal(page.data.revealed,"0");assert.equal(page.data.i,0)
swipe();assert.equal(page.data.job.name,'编程');assert.equal(page.data.revealed,"")
page.shift(-1)
page.moveDate({currentTarget:{dataset:{offset:-1}}})
await page.run('tick',tick)
assert.equal(page.data.pending.gold,0)
assert.equal(page.data.pending.xp,20)
await page.run('tick',tick)
page.moveDate({currentTarget:{dataset:{offset:0}}})
await page.run('tick',tick)
assert.equal(page.data.pending.xp,20);assert.equal(page.data.total,0);assert.equal(page.data.coins,0)
await page.run('story',{id:0});assert.deepEqual(storage.loot.owned,[5])
await page.run('sign')
assert.equal(page.data.total,20);await page.run('read');assert.equal(page.data.credited,20);assert.equal(page.data.coins,4+storage.delta)
const loot=storage.loot
await page.run('tick',tick);await page.run('tick',tick);await page.run('sign')
assert.deepEqual(storage.loot,loot)
assert.throws(()=>apply(storage,sign))
let p=init('A')
for(let i=0;i<3;i++)for(let t of p.jobs[i].tasks)apply(p,{...tick,i,id:t.id,cycle:t.cycle||0})
assert.equal(g.pendingRewards(p.jobs).gold,60);apply(p,sign);apply(p,{type:'wear',ids:[0,30]})
assert.equal(money(p),45+p.delta)
for(user of ['Alpha','Bravo']){await call({type:'read'});await call({type:'profile',name:user,pvp:true,listed:true});await call({...tick,id:user==='Alpha'?'1':'0'})}
user='Alpha';await call(sign);let q=await call({type:'battle',name:'Bravo'})
assert.equal(q.waiting,1);assert.equal(q.top.length,2)
user='Bravo';q=await call(sign);assert.equal(q.p.fights[0].b,30);assert.equal(q.p.fights[0].a,20)
console.log('PASS pages, outfit previews, task settlement, cap, gear, story, mock cloud match')
})().catch(e=>{console.error(e);process.exit(1)})
