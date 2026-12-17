const heat=require('./miniprogram/heat'),assert=require('node:assert/strict'),g=require('./miniprogram/game')
for(const end of ['2026-12-17','2026-01-01','2024-02-29','2027-01-04','2027-01-10']){
 for(const wide of [true,false]){
 const log={[end]:[{xp:80}],[g.move(end,-1)]:[{xp:45,pending:true}]}
 const chart=heat({name:'日语',icon:0,log},0,end,wide)
 assert.equal(chart.weeks.length,wide?53:18)
 assert(chart.weeks.every(w=>g.dow(w.monday)===0&&w.days.length===7))
 assert.equal(chart.active,2)
 const levels=chart.weeks.flatMap(w=>w.days)
 assert.equal(levels.filter(x=>x<0).length,6-g.dow(end))
 assert.deepEqual(levels.filter(x=>x>0),[1,4])
 console.log(end,chart.weeks.filter(w=>w.month).map(w=>w.month).join(' '))
 }
}
