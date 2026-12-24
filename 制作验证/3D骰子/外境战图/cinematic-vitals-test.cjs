// No Owlbear room required. Cover only signals derived from committed, public observations.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const load=f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8')
let now=12345,enabled=true
const motion={matches:false}
const {cinema,hud,feedback}=vm.runInNewContext([load('cinematic-vitals'),load('vitals'),
 '({cinema:wjVitalsCinema,hud:pawnVitals,feedback:vitalFeedback})'].join('\n'),{
  Date:{now:()=>now},performance:{now:()=>now},wjCinemaOn:()=>enabled,matchMedia:()=>motion
 })
const actor=(id='B',durability='3｜2｜0',down=false)=>({id,durability,down})
const pair=['A','B'],hit=(damage='2',down=false)=>({damage,down})
const row={ids:pair,record:'r',hits:[null,hit()],override:null}
const commit=(before,after,line=row,old=null,settled=true)=>cinema.commit([before],[after],line,old,settled)
const from=actor(),to=actor('B','3｜0｜0')
assert(!hud(from).cinemaCue)
assert(!commit(from,to,{...row,hits:null,estimate:row.hits}))
assert(!commit(from,from))
assert(!commit(from,to,{...row,hits:[null,hit('1')]}))
assert(!commit(from,actor('B','3｜1｜0'),{...row,hits:[null,hit('1')]}))
assert(!commit(from,actor('B','3/9')))
assert(!commit(from,to,row,row.hits))
assert(!commit(from,to,{...row,hits:[null,hit('1.5')]}))
assert(!commit(to,from))
assert(!commit(from,from,{...row,override:0,direct:1}))
assert(!commit(from,from,{...row,override:1},null,false))
assert(!commit(from,to,{...row,hits:null}))
assert(!commit(actor('B','未知'),actor('B','0/9')))
assert(!hud(to).cinemaCue)
enabled=false
assert(!commit(from,to))
enabled=true
assert(commit(from,to))
assert.equal(hud(to).cinemaCue.broken,true)
assert.equal(hud(to).cinemaCue.knock,false)
assert.equal(hud(to).cinemaCue.ruled,false)
assert(!hud(structuredClone(to)).cinemaCue)
assert(!Object.hasOwn(to,'cinemaCue'))
assert(commit(actor('B','2/4｜1/5'),actor('B','1/4｜0/5')))
const ko=actor('B','3｜0｜0',true)
assert(commit(from,ko,{...row,hits:[null,hit('2',true)]}))
assert(hud(ko).cinemaCue.knock&&hud(ko).cinemaCue.broken)
const judged=actor('B')
assert(commit(from,judged,{...row,override:-1,hits:null}))
assert(hud(judged).cinemaCue.ruled)
assert(!hud(judged).cinemaCue.broken)
const obs=(cast=null,log=[],units=[actor('A'),actor('B')])=>({log,cast,round:2,units,resetId:'live'})
const cast={ids:pair,start:now}
const next=()=>obs(null,[row],[actor('A'),actor('B',to.durability)])
for(const old of [null,obs(),obs({...cast,replay:true}),obs({...cast,start:now-6100}),obs({...cast,ids:['A','C']}),
 {...obs(cast),round:3},{...obs(cast),resetId:'old'},obs(null,[row])]){
 const state=next();cinema.receive(old,state)
 assert(!hud(state.units[1]).cinemaCue)
}
const fresh=next()
cinema.receive(obs(cast),fresh)
assert(hud(fresh.units[1]).cinemaCue.broken)
for(const archived of [false,true]){
 const prev=obs(null,[{...row,hits:null,estimate:row.hits}]),state=next()
 if(archived)for(const x of [prev,state]){x.past=x.log;x.log=[]}
 cinema.receive(prev,state)
 assert(hud(state.units[1]).cinemaCue.broken)
}
// A status edit or an estimate alone cannot start cinematic effects.
const edit=next()
edit.log[0]={...row,hits:null}
cinema.receive(obs(null,[{...row,hits:null}]),edit)
assert(!hud(edit.units[1]).cinemaCue)
const sample=unit=>({...hud(unit),x:100,y:120,rx:32,ry:32})
const trace=[]
let depth=0
const ctx=new Proxy({globalAlpha:1,save(){depth++},restore(){depth--},fillText(s){trace.push(s)},fill(){trace.push('cut')}},
 {get:(obj,k)=>obj[k]??(()=>{})})
const paint=feedback(),p=sample(ko),r=sample(judged)
assert(paint(ctx,[p],360,300));assert.deepEqual(trace,['cut','cut','破段'])
trace.length=0
now+=100
assert(!cinema.paint(ctx,r,360,300))
assert(paint(ctx,[p],360,300));assert.deepEqual(trace,['破段'])
trace.length=0
motion.matches=true
assert(!cinema.paint(ctx,{...r,cinemaCue:{...r.cinemaCue,at:now}},360,300))
assert(paint(ctx,[p],360,300));assert.deepEqual(trace,['破段'])
now+=600
assert(!paint(ctx,[p],360,300))
motion.matches=false
assert(paint(ctx,[p],360,300))
now+=240
assert(!paint(ctx,[p],360,300))
assert.equal(depth,0);assert(!hud(ko).cinemaCue)
console.log('PASS commit-only durability signals, remote cast, archived hit, rollback/load/replay guards, reduced motion, 100ms frame and balanced canvas')
