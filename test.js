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
// Enumerate a complete continuation for every signal, including unreachable
// branches. Keep this oracle small: at most three binary or two ternary tests.
function policies(available,cash,m) {
  const plans=[()=>0,w=>w.safe?m.win:-m.loss];
  for(const i of available){
    if(m.cost[i]>cash) continue;
    const rest=policies(available.filter(j=>j!==i),cash-m.cost[i],m);
    const keys=[...new Set(m.worlds.map(w=>w.signals[i]))];
    const branch=new Map();
    function assign(k){
      if(k===keys.length){
        const choices=new Map(branch);
        plans.push(w=>choices.get(w.signals[i])(w)-m.cost[i]);
        return;
      }
      for(const plan of rest){
        branch.set(keys[k],plan);
        assign(k+1);
      }
    }
    assign(0);
  }
  return plans;
}
let seed=2407;
function rnd(k){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return Math.floor(seed/4294967296*k);
}
for(const [count,arity,runs] of [[2,2,1000],[3,2,300],[2,3,300]]){
 for(let j=0;j<runs;j++){
  const m={budget:rnd(50),win:rnd(100),loss:rnd(100),
    cost:Array.from({length:count},()=>rnd(25)),
    worlds:Array.from({length:1+rnd(12)},()=>({weight:1+rnd(11),safe:rnd(53)<28,
        signals:Array.from({length:count},()=>['0','1','__proto__'][rnd(arity)])}))};
  const actual=solve(m);
  let brute=0;
  for(const plan of policies(m.cost.map((_,i)=>i),m.budget,m)){
    const total=m.worlds.reduce((sum,w)=>sum+plan(w)*w.weight,0);
    brute=Math.max(brute,total);
  }
  assert.equal(actual.best,brute,JSON.stringify(m));
  assert.ok(actual.best>=actual.stop&&actual.best<=actual.stop+actual.cap);
  assert.equal(solve({...m,worlds:m.worlds.slice().reverse()}).best,actual.best);
  assert.ok(solve({...m,budget:m.budget+1}).best>=actual.best);
 }
}
// With a fee on every signal, only the final bit pays for itself.
const paid=solve({...maxcase,cost:[1,2,3,4,5,6]});
assert.equal(paid.pick,5);
assert.equal(paid.best,3200000000000-6*paid.mass);
assert.equal(require('./build'),fs.readFileSync(require('node:path').join(__dirname,'ENOUGH.html'),'utf8'));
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

// Execute the actual renderer against a tiny DOM adapter. This checks the
// generated markup offline. browser_test.py separately checks a real browser.
const vm=require('node:vm');
const elements=new Map();
function select(key){
  if(!elements.has(key))elements.set(key,{addEventListener(){},querySelector:select});
  return elements.get(key);
}
const context=vm.createContext({
  navigator:{language:'en'},document:{documentElement:{},querySelector:select},innerWidth:390
});
const run=code=>vm.runInContext(code,context);
run(fs.readFileSync(require.resolve('./engine'),'utf8'));
run(fs.readFileSync(require.resolve('./interface'),'utf8'));
let reveals=0;
function checkGates(gates){
  const svg=run('sectionArt()');
  const labels=Array.from(svg.matchAll(/<text [^>]*>([^<]*)<\/text>/g),m=>m[1]).slice(2);
  const expected=[...gates].flatMap((v,i)=>[
    {'0':'×','1':'✓','?':'?'}[v],
    'AB'[i]+' · '+{'0':'Blocked','1':'Open','?':'Unknown'}[v]
  ]);
  assert.deepEqual(labels,expected);
}
for(const [stage,m] of [ice,rift].entries()){
  for(const [id,w] of m.worlds.entries()){
    for(const i of m.cost.keys()){
      run(`start(${stage},undefined,${id});act(${i})`);
      const visible=stage?[w.gates[0]+'?','?'+w.gates[1],w.gates][i]:i?w.gates:'?';
      checkGates(visible);
      run("act('send')");
      checkGates(w.gates);
      reveals++;
    }
  }
}
run("start(0,13200,1);act(0)");
assert.equal(run('game.n.pick'),1);
run("act(1);act('send')");
assert.match(run('lesson()'),/£15,384/);
assert.match(run('lesson()'),/£9,016/);
assert.equal(run('game.n.budget'),2800);
assert.match(run('verdict()'),/Optimal decisions/);
assert.match(run('verdict()'),/£22,800/);
run("start(1);act('hold')");
assert.match(run('lesson()'),/Expected fees £8,000/);
assert.match(run('lesson()'),/£17,000/);
// An unaffordable test keeps its index, including after other purchases.
const sparseCase={win:100,loss:100,budget:5,cost:[99,1],worlds:[
  {weight:1,safe:true,signals:['x','y']},
  {weight:1,safe:false,signals:['x','z']}
]};
const limited=solve(sparseCase);
assert.deepEqual(Object.keys(limited.choices),['0','1']);
assert.deepEqual([limited.best,limited.pick,limited.choices[0]],[98,1,null]);
assert.equal(limited.best/limited.mass,49);
for(const child of limited.choices[1].children.values()){
  assert.deepEqual(child.choices,[null,null]);
}
assert.deepEqual(solve({...sparseCase,budget:0}).choices,[null,null]);
const customCases=[
  [0,[4000,13200],20000,40000,60000,0,15384],
  [0,[99,1],5,100,100,1,69],
  [0,[99,1],0,0,0,'hold',0],
  [0,[99,0],0,100,100,1,70],
  [1,[8000,4000,16000],16000,100000,150000,1,17000],
  [1,[1,1,20000],20000,300000,100000,0,74998.5],
  [1,[0,0,0],0,0,0,'hold',0]
];
for(const [s,cost,budget,win,loss,pick,net] of customCases){
  const params=JSON.stringify({cost,budget,win,loss});
  run(`start(${s},undefined,0,${params});drawUI()`);
  assert.equal(run('game.root.pick'),pick);
  assert.equal(run('game.root.best/game.root.mass'),net);
  assert.doesNotMatch(select('#app').innerHTML,/NaN|undefined|Infinity/);
  run("act('hold')");
  assert.doesNotMatch(select('#app').innerHTML,/NaN|undefined|Infinity/);
}
assert.match(run('priceLab(0)'),/Stay at base \/ Send probe/);

console.log('PASS · two missions, limits, invalid inputs, 1,600 policy comparisons, build parity');
console.log('PASS · 362 price points across both slider ranges');
console.log('PASS · '+reveals+' rendered survey paths, repriced strategy and fee breakdown');
console.log('PASS · dense choices and custom payoffs, budgets, zero fees and ties');
