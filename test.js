'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {missions,solve}=require('./engine');
const [ice,rift]=missions();
const a=solve(ice), b=solve(rift);
assert.deepEqual([a.send,a.cap,a.best,a.pick],[1000000,1800000,1480000,0]);
assert.deepEqual(a.choices.map(c=>c.oneGain),[880000,1800000]);
assert.deepEqual([...a.choices[0].children.values()].map(n=>[n.mass,n.good,n.pick]),
   [[62,56,'send'],[38,14,'hold']]);
assert.deepEqual(b.choices.map(c=>c.oneGain),[0,0,100000]);
assert.deepEqual(b.choices.map(c=>c.score),[68000,60000,36000]);
assert.equal(b.choices[0].children.get('0').pick,'hold');
assert.equal(b.choices[0].children.get('1').pick,1);
assert.equal(solve({...rift,budget:11999}).best,0);
assert.equal(solve({...rift,budget:12000}).best,68000);
assert.equal(solve({...ice,cost:[8800,20000]}).pick,'send');
assert.equal(solve({...ice,cost:[8799,20000]}).pick,0);
assert.equal(solve({...ice,cost:[0,0]}).best,a.stop+a.cap);
const maxcase={budget:10000000,win:10000000,loss:10000000,cost:Array(6).fill(0),
  worlds:Array.from({length:64},(_,i)=>({weight:10000,safe:i%2===0,
    signals:[...i.toString(2).padStart(6,'0')]}))};
assert.equal(solve(maxcase).best,3200000000000);
for (const bad of [null,{}, {budget:NaN},{cost:[0.1,0]},{loss:-1},{win:Infinity},{win:10000001},
 {worlds:[]},{worlds:[null]},{cost:Array(7).fill(0)},{cost:Array(2)},
 {worlds:Array(65).fill(ice.worlds[0])},...[
 {safe:1},{weight:0},{weight:10001},{weight:'1'},{signals:['a']},{signals:['','']},
 {signals:['x',null]},{signals:['a','a'.repeat(33)]}
 ].map(p=>({worlds:[{...ice.worlds[0],...p}]}))])
  assert.throws(()=>solve(bad && Object.keys(bad).length?{...ice,...bad}:bad),/Invalid/);

// Independent oracle. List complete policies, then play each on every world.
// For two binary surveys the list is small even with redundant observations.
function policies(available,cash,m) {
  const plans=[()=>0,w=>w.safe?m.win:-m.loss];
  for(const i of available){
    if(m.cost[i]>cash) continue;
    const rest=policies(available.filter(j=>j!==i),cash-m.cost[i],m);
    for(const yes of rest) for(const no of rest)
      plans.push(w=>(w.signals[i]==='1'?yes:no)(w)-m.cost[i]);
  }
  return plans;
}
let seed=2407;
function rnd(k){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%k;}
for(let j=0;j<1000;j++){
  const m={budget:rnd(50),win:rnd(100),loss:rnd(100),cost:[rnd(25),rnd(25)],
    worlds:Array.from({length:1+rnd(12)},()=>({weight:1+rnd(11),safe:rnd(53)<28,
        signals:[String(rnd(19)%2),String(rnd(37)%2)]}))};
  const actual=solve(m);
  const brute=Math.max(...policies([0,1],m.budget,m).map(p=>
        m.worlds.reduce((sum,w)=>sum+p(w)*w.weight,0)));
  assert.equal(actual.best,brute,'seeded model '+j);
  assert.ok(actual.best>=actual.stop&&actual.best<=actual.stop+actual.cap);
  assert.equal(solve({...m,worlds:m.worlds.slice().reverse()}).best,actual.best);
  assert.ok(solve({...m,budget:m.budget+1}).best>=actual.best);
}
assert.equal(require('./build'),fs.readFileSync(require('node:path').join(__dirname,'ENOUGH.html'),'utf8'));
console.log('PASS · two missions, limits, invalid inputs, 1,000 policy comparisons, build parity');
// Price the available plans by hand. The first mission can also buy
// the full survey only after a negative echo (38 of 100 outcomes).
for (const m of [ice,rift]) {
  for (let fee=0;fee<=m.budget;fee+=100) {
    const cost=m.cost.slice();
    cost[cost.length-1]=fee;
    const n=solve({...m,cost});
    if (m===ice) {
      assert.equal(n.best, Math.max(2800000-100*fee,2040000-38*fee,1480000));
      assert.equal(n.pick,fee<=12200?1:0);
      if(n.pick===0)assert.equal(n.choices[0].children.get('0').pick,fee<=14700?1:'hold');
    } else {
      assert.equal(n.best, 4*Math.max(25000-fee,17000));
      assert.equal(n.pick,fee<8000?2:0);
    }
  }
}
console.log('PASS · 362 price points across both slider ranges');
