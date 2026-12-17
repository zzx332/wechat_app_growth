const assert=require('node:assert/strict'),fs=require('fs')
const html=fs.readFileSync('miniprogram/pages/home.wxml','utf8')
let page,store,now=Date.now()
const events=[]
Date.now=()=>now
global.wx={getStorageSync:()=>store,setStorageSync:(k,v)=>store=v,pageScrollTo(){},showToast(o){events.push(o.title)},showModal(o){if(o.title==='操作未保存')throw Error(o.content);o.success?.({confirm:true})},arrayBufferToBase64:b=>Buffer.from(b).toString('base64')}
global.Page=x=>page=x
require('./miniprogram/pages/home')
page.setData=patch=>{
 for(const [key,value] of Object.entries(patch)){
 const parts=key.replace(/\[(\d+)\]/g,'.$1').split('.'),last=parts.pop()
 parts.reduce((o,k)=>o[k],page.data)[last]=value
 }
 assert(Buffer.byteLength(JSON.stringify(patch))<1024*1024)
}
for(const m of html.matchAll(/(?:bind|catch)\w+="(\w+)"/g))assert.equal(typeof page[m[1]],'function',m[1])
assert(!html.includes('catchtouch'))
const event=(dataset={},value)=>({currentTarget:{dataset},detail:{value}})
const press=(method,data={},value)=>{assert(html.includes('="'+method+'"'),method);return page[method](event(data,value))}
const change=(key,v)=>press('change',{key},v)
function touch(row){
 const xy={clientX:10,clientY:100}
 page.startTouch({touches:[xy]})
 for(const dataset of [{id:row.id},{}])page.endTouch({...event(dataset),changedTouches:[xy]})
}
;(async()=>{
 await page.run('read')
 for(let i=0;i<3;i++){
 const row=page.data.list[i]
 touch(row);await press('tick',{index:i});assert(page.data.list[i].done);assert.equal(page.data.total,0)
 touch(row);await press('tick',{index:i});assert(!page.data.list[i].done)
 touch(row);press('chooseClock',{id:row.id});assert.equal(page.data.pick,row.id)
 await press('begin',{length:0});assert.equal(store.timer.id,row.id)
 now+=3200;await press('act',{type:'pause'});now+=12000;page.clock();assert.equal(page.data.time,'00:03')
 await press('act',{type:'resume'});now+=3000;await press('act',{type:'stop'})
 assert.equal(page.data.list[i].clock,'6 秒')
 }
 for(const length of [15,25,45,60]){
 press('chooseClock',{id:'0'});await press('begin',{length});assert.equal(store.timer.seconds,length*60)
 now+=length*60000;page.clock();assert(!store.timer)
 }
 press('manage');change('draft.name','日语研修');change('draft.title','见习译者');change('draft.tasks[0].xp','39');press('icon',{id:3});press('editRows',{cmd:'new'});change('draft.tasks[5].name','采访');change('draft.tasks[5].cycle','1')
 await press('submitEdit');assert.equal(store.jobs[0].tasks[5].cycle,1);assert.equal(page.data.job.icon,3);assert.equal(page.data.job.title,'见习译者')
 press('ask',{type:'goal'});press('editRows',{cmd:'preset'});change('plan.goal','N2');change('plan.metrics[0].value','123');change('plan.base','45');await press('submitEdit')
 assert.equal(page.data.metrics[0].value,123)
 await press('tick',{index:0});assert.equal(page.data.pending.xp,39)
 await press('ask',{type:'sign'});assert.equal(page.data.dialog,'report');assert.equal(page.data.total,39)
 press('dismiss');press('manage');assert(page.data.draft.tasks[0].locked);press('dismiss')
 press('ask',{type:'job'});change('draft.name','摄影');change('draft.tasks[0].name','出门拍照');await press('submitEdit');assert.equal(page.data.job.name,'摄影')
 press('manage');press('deleteJob');assert.equal(store.jobs.length,3)
 for(const tab of [1,2,3,4,5,6,7,0])press('switcher',{field:'tab',value:tab})
 assert.equal(page.data.reports[0].weeks.length,53)
 console.log('PASS simulated WXML handlers: taps, undo, timers, edit, goals, settlement, delete, navigation')
})().catch(e=>{console.error(e);process.exitCode=1})
