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
assert.deepEqual(b.choices.map(c=>c.score),[68000,60000,60000]);
assert.equal(b.choices[0].children.get('0').pick,'hold');
assert.equal(b.choices[0].children.get('1').pick,1);
assert.equal(solve({...rift,budget:9999}).best,0);
assert.equal(solve({...rift,budget:10000}).best,60000);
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
 {safe:1},{weight:0},{weight:100000001},{weight:'1'},{signals:['a']},{signals:['','']},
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
// A correct optimum can hide a broken recommendation. Follow the chosen
// actions using only the raw signals, and settle the bill in each world.
function replayPolicy(model, root){
  let total=0;
  for(const world of model.worlds){
    let node=root, spent=0;
    const purchased=new Set();
    while(Number.isInteger(node.pick)){
      const k=node.pick;
      assert.ok(!purchased.has(k),'Repeated purchase');
      purchased.add(k);
      spent+=model.cost[k];
      assert.ok(spent<=model.budget,'Over budget');
      node=node.choices[k].children.get(world.signals[k]);
      assert.ok(node,'Missing branch for a possible observation');
      assert.equal(node.budget,model.budget-spent);
    }
    assert.ok(node.pick==='send'||node.pick==='hold');
    const payoff=node.pick==='hold'?0:(world.safe?model.win:-model.loss);
    total+=world.weight*(payoff-spent);
  }
  assert.equal(total,root.best,'Recommended actions must earn the quoted return');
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
  replayPolicy(m,actual);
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
  if(!elements.has(key))elements.set(key,{addEventListener(){},querySelector:select,querySelectorAll:()=>[]});
  return elements.get(key);
}
const context=vm.createContext({
  navigator:{language:'en'},document:{documentElement:{},querySelector:select,querySelectorAll:()=>[]},innerWidth:390
});
const run=code=>vm.runInContext(code,context);
run(fs.readFileSync(require.resolve('./engine'),'utf8'));
run(fs.readFileSync(require.resolve('./lab'),'utf8'));
run(fs.readFileSync(require.resolve('./source-ui'),'utf8'));
run(fs.readFileSync(require.resolve('./report-ui'),'utf8'));
run(fs.readFileSync(require.resolve('./strategy'),'utf8'));
run(fs.readFileSync(require.resolve('./tree'),'utf8'));
run(fs.readFileSync(require.resolve('./interface'),'utf8'));
run(fs.readFileSync(require.resolve('./moments'),'utf8'));
run(fs.readFileSync(require.resolve('./story'),'utf8'));
// A tolerant browser must never pass a fractional value to the solver.
for(const value of ['','-1','1.5','1e-8','1e2','50.000000001','1.00000000000000001','9'.repeat(4096),'10000001'])
  assert.equal(run('wholeInput')(value,10000000),false);
for(const value of ['0','0001','100.0','10000000'])
  assert.equal(run('wholeInput')(value,10000000),true);
assert.equal(run('wholeInput')('101',100),false);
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
assert.match(run('verdict()'),/maximised average profit/);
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

// Equal marginal accuracy, different sources. In the example only two
// positive reports justify acting strictly. Their gross gain is £240*(1-q).
// A costs £20, and B costs £60 on the half of draws where A is positive.
const {reportModel,buyingRanges}=require('./lab');
const example={win:1000,loss:4000,budget:80,a:20,b:60,prior:50,accuracy:80,copy:0};
assert.deepEqual(buyingRanges(example,solve),[
  {start:0,end:79,buy:true},{start:80,end:100,buy:false}
]);
for(let copy=0;copy<=100;copy++){
  const m=reportModel({...example,copy}),r=solve(m);
  replayPolicy(m,r);
  assert.equal(r.mass,100000000);
  assert.equal(r.best,Math.max(0,19000000000-240000000*copy));
  assert.equal(r.pick,copy<80?0:'hold');
  assert.equal(r.choices[0].children.get('1').good,40000000);
  assert.equal(r.choices[1].children.get('1').mass,50000000);
  if(copy===100)assert.ok(m.worlds.every(w=>w.signals[0]===w.signals[1]));
}
for(let j=0;j<250;j++){
  const params={...example,prior:rnd(101),accuracy:rnd(101),copy:rnd(101),
    win:rnd(10000001),loss:rnd(10000001),budget:rnd(111),a:rnd(75),b:rnd(75)};
  const m=reportModel(params),r=solve(m);
  assert.equal(r.good,params.prior*1000000);
  for(const i of [0,1]){
    const correct=m.worlds.filter(w=>(w.signals[i]==='1')===w.safe);
    assert.equal(correct.reduce((acc,w)=>acc+w.weight,0),1000000*params.accuracy);
  }
  const values=policies([0,1],m.budget,m).map(f=>m.worlds.reduce((v,w)=>v+w.weight*f(w),0));
  assert.equal(r.best,Math.max(...values));
}
for(const prior of [0,100])for(const accuracy of [0,100])for(const copy of [0,100]){
  const r=solve(reportModel({...example,prior,accuracy,copy,win:10000000,loss:10000000}));
  assert.equal(r.best,prior?1000000000000000:0);
}
for(const prior of [-1,0.1,101,NaN])assert.throws(()=>reportModel({...example,prior}),/percentage/);
assert.throws(()=>solve({...ice,worlds:[{...ice.worlds[0],weight:100000000},ice.worlds[1]]}),/Invalid/);

// A known origin needs no audit. Conditioning on ++ changes the mix of sources.
const {afterAgreement}=require('./lab');
const pilot=JSON.parse(run('JSON.stringify(pilot)'));
const z=afterAgreement(pilot,solve);
assert.match(run('labResult(analyse(pilot))'),/85.71%/);
assert.deepEqual([z.n.mass,z.shared,z.n.good,z.value,z.auditNet,z.left],
  [42000000,25000000,36000000,5000000000,8900000000,50]);
assert.equal(z.branches.get('0').pick,'send');
assert.equal(z.branches.get('1').pick,'hold');
assert.equal(afterAgreement({...pilot,accuracy:100,prior:0},solve),null);
const origin=solve(reportModel(pilot)), positive=origin.choices[0].children.get('1');
assert.equal(origin.best/origin.mass,50);
assert.equal(origin.pick,0);
assert.equal(positive.pick,2);
assert.equal(positive.choices[2].children.get('1').pick,'hold');
assert.equal(positive.choices[2].children.get('0').pick,1);
assert.equal(origin.choices[0].children.get('0').pick,'hold');
assert.equal(origin.choices[2].score/origin.mass,35);
assert.equal(origin.choices[1].score/origin.mass,20);
assert.equal(positive.choices[1].score/origin.mass-20,39);
assert.equal(solve(reportModel({...pilot,audit:undefined})).best/origin.mass,10);
assert.equal(solve(reportModel({...pilot,budget:129})).best/origin.mass,10);
for(const copy of [0,100]){
  const p={...pilot,copy};
  assert.equal(afterAgreement(p,solve).value,0);
  assert.equal(solve(reportModel({...p,audit:0})).best,solve(reportModel({...p,audit:undefined})).best);
}
for(let j=0;j<101;j++){
  const p={...pilot,copy:j,prior:rnd(101),accuracy:rnd(101),win:rnd(8000),loss:rnd(9000),
    budget:j%2?130:rnd(131),audit:rnd(55)};
  const m=reportModel(p),r=solve(m);
  replayPolicy(m,r);
  assert.equal(r.mass,100000000);
  const values=policies([0,1,2],p.budget,m).map(f=>m.worlds.reduce((v,w)=>v+w.weight*f(w),0));
  assert.equal(r.best,Math.max(...values));
  const plain=solve(reportModel({...p,audit:undefined}));
  assert.equal(plain.best,solve(reportModel({...p,audit:p.budget+1})).best);
  // Independent joint table for ++ per true state, before normalising.
  const joint=(base,k)=>base*(j*100*k+(100-j)*k*k);
  const a=joint(p.prior,p.accuracy),b=joint(100-p.prior,100-p.accuracy);
  const both=afterAgreement(p,solve);
  assert.equal(both?.n.mass??0,a+b);
  assert.equal(both?.n.good??0,a);
}
run("stage=2;drawUI()");
assert.match(select('#app').innerHTML,/src-desk/);
run("sourceCommand('desk');drawUI()");
assert.doesNotMatch(select('#app').innerHTML,/Best first move|59.52|119.05|id="terms"/);
run("sourceCommand('audit');drawUI()");
assert.equal(select('#app').innerHTML.split('ICE-047').length-1,1);
run("sourceCommand('merge');drawUI()");
assert.equal(select('#app').innerHTML.split('ICE-047').length-1,2);
run("sourceCommand('interpret');drawUI()");
assert.match(select('#app').innerHTML,/59.52%/);
assert.match(select('#app').innerHTML,/119.05/);
run("sourceCommand('play');drawUI()");
assert.match(select('#app').innerHTML,/£130/);
assert.match(run('labResult(analyse(pilot))'),/£50/);
assert.equal(run('labMoney(-0.0004)'),'−£0.0004');
assert.equal(run('labMoney(0.00000001)'),'£0.00000001');
const tiny={prior:13,accuracy:90,copy:20,win:333,loss:777,budget:40,a:11,b:29};
assert.equal(solve(reportModel(tiny)).best,40000);
assert.equal(run('labResult(analyse('+JSON.stringify({...tiny,audit:50})+'))').split('£0.0004').length-1,3);
for(const [accuracy,net] of [[20,190],[0,480],[50,0]]){
  const r=solve(reportModel({...example,accuracy}));
  assert.equal(r.best/r.mass,net);
  if(accuracy===20){
    const after=r.choices[0].children.get('0');
    assert.equal(after.pick,1);
    assert.equal(after.choices[1].children.get('0').pick,'send');
    assert.equal(r.choices[0].children.get('1').pick,'hold');
  }
}
const transfer={...example,prior:40,win:600,loss:1600,budget:100};
assert.deepEqual(buyingRanges(transfer,solve),[
  {start:0,end:59,buy:true},{start:60,end:100,buy:false}
]);
assert.equal(solve(reportModel(transfer)).best,6880000000);
assert.match(run('accuracyNote(20)'),/80%/);
assert.match(run('accuracyNote(50)'),/neither report tells you anything/);
assert.equal(run('accuracyNote(80)'),'');
assert.match(run('labResult(analyse({...pilot,prior:0,accuracy:100}))'),/Impossible/);

// The receipt must survive budget edits without rewriting the earlier round.
run("expedition=beginTrip(pilot,0.05);[0,2,1,'send'].forEach(k=>takeStep(expedition,k))");
const text=run('decisionReceipt(analyse({...pilot,budget:129}))');
assert.match(text,/Budget £129/);
assert.match(text,/Best expected net · £10\n/);
assert.match(text,/Last round[\s\S]+Budget £130[\s\S]+Realised net · £870/);
assert.match(text,/£211\.90/);
assert.doesNotMatch(text,/[{}]|undefined|NaN/);
assert.match(run('decisionReceipt(analyse('+JSON.stringify({...tiny,audit:50})+'))'),/£0\.0004/);
run("expedition=beginTrip(pilot,0.05);takeStep(expedition,0)");
assert.match(run('decisionReceipt(analyse(pilot))'),/ended before you made a final decision/);
assert.doesNotMatch(run('decisionReceipt(analyse(pilot))'),/Realised net/);

console.log('PASS · two missions, limits, invalid inputs, 1,600 policy comparisons, build parity');
console.log('PASS · 362 price points across both slider ranges');
console.log('PASS · '+reveals+' rendered survey paths, repriced strategy and fee breakdown');
console.log('PASS · dense choices and custom payoffs, budgets, zero fees and ties');
console.log('PASS · 101 source settings, 250 report policy comparisons, extremes and invalid models');
console.log('PASS · audit prices, 101 three-signal policy comparisons, hidden prediction, reverse readings, sub-penny scores and transfer case');

// Replay the reference purchases under every whole-pound cap. A report
// may be available in the new policy even if its old branch is blocked.
for(let budget=0;budget<=130;budget++){
  const {model,root,reference}=run('analyse({...pilot,budget:'+budget+'})');
  replayPolicy(model,root);
  assert.equal(reference.required,130);
  const block=reference.steps.find(s=>s.blocked);
  assert.equal(block?.k,budget<20?0:budget<70?2:budget<130?1:undefined);
  assert.equal(reference.delta,50-root.best/root.mass);
  assert.equal(root.best/root.mass,budget<80?0:budget<130?10:50);
}
for(const copy of [0,50,100]){
  for(const budget of [0,1,45,85,110,400]){
    const {reference,root,model}=run('analyse('+JSON.stringify({...pilot,copy,budget,a:40,b:30,audit:5})+')');
    let state=root;
    for(const step of reference.steps){
      assert.equal(step.blocked,!state.choices[step.k]);
      assert.equal(step.blocked,model.cost[step.k]>state.budget);
      if(step.blocked)break;
      state=state.choices[step.k].children.get(step.signal);
    }
  }
}
assert.equal(run('analyse({...pilot,accuracy:50}).reference.steps.length'),0);
assert.equal(run('analyse({...pilot,a:0,b:0,audit:0,budget:0}).reference.required'),0);
assert.equal(run('analyse({...pilot,copy:100}).reference.delta'),0);
assert.equal(run('analyse({...pilot,budget:129}).reference.steps.at(-1).left'),59);
assert.equal(run('analyse({...pilot,budget:129}).root.choices[0].children.get("1").pick'),1);
console.log('PASS · 131 budget caps, alternate prices, free and uninformative evidence');

// Replay the four survey worlds through the story controller. Inspect the
// markup itself to catch solutions hidden in a collapsed panel or aria label.
function go(key){
  run(`advance(${JSON.stringify(key)});drawUI()`);
  return select('#app').innerHTML;
}
for(const id of [0,1,2,3]){
  run(`start(0,undefined,${id});drawUI()`);
  const survey=go('bet-send');
  assert.match(survey,/Choose a survey[\s\S]*Ice bore[\s\S]*skip the surveys[\s\S]*data-go="send"/);
  assert.match(survey,/90\.32%/);
  assert.match(survey,/36\.84%/);
  assert.match(survey,/100% accurate/);
  assert.match(survey,/sound wave through the ice/);
  assert.match(survey,/Drill through the ice/);
  const bought=go('0');
  assert.match(bought,/Decide with what you know/);
  assert.doesNotMatch(bought,/skip the surveys/);
  assert.doesNotMatch(survey+bought,/Optimal|best move|£14,800|class="sibling"|data-go="inspect"/i);
  assert.equal(run('game.n.budget'),16000);
  go('back');
  assert.equal(run('game.n.budget'),20000);
  assert.equal(go('0'),bought);
  go('send');
  const grade=run('grade()');
  assert.match(go('predict-yes'),id<2?/had been blocked/:/had been open/);
  go('mirror');
  assert.equal(run('grade()'),grade);
  assert.notEqual(run('game.shown'),id);
  assert.equal(run('game.real'),id);
  go('lesson');
  for(const price of [0,12000,12200,12201,15000,20000]){
    const trial=solve({...ice,cost:[4000,price]});
    assert.equal(run(`!priceHint(${price}).includes('costs you')`),trial.choices[1].score===trial.best);
  }
}
run("start(1,undefined,2)");
const firstGate=go('0');
assert.doesNotMatch(firstGate,/Check the other|Optimal|£17,000|skip B/i);
assert.match(firstGate,/What would you do next/);
go('1');go('hold');go('judge');go('riddle');
assert.match(go('avoid50'),/Correct\. A is blocked on 50/);
go('lesson');go('next');go('src-reset');
for(const key of ['src-hold','src-send','src-audit']){
  go(key);
  const restored=go('back');
  assert.doesNotMatch(restored,/119\.05|59\.52|94\.12|policy|id="terms"/);
}
go('src-audit');go('src-merge');go('src-interpret');go('src-play');go('src-decide');go('src-stop');go('src-puzzle');
for(const k of [0,1,2]){
  run(`advance('guess${k}')`);
  assert.equal(run('puzzleAnswer().includes("Solved.")'),k===1);
  assert.equal(run('terms.budget'),129);
  run('restore()');
  assert.equal(run('terms.budget'),130);
}
console.log('PASS · guided choices, spoilers, stable worlds, price puzzle, gate count and missing pound');

// Echo frequencies depend on the observation, never on the hidden gate.
const echoScreens=[];
for(let id=0;id<4;id++){
  run(`start(0,undefined,${id});drawUI()`);
  go('bet-look');
  echoScreens.push(go('0'));
}
assert.match(echoScreens[0],/about 10 times in 100/);
assert.match(echoScreens[1],/about 37 times in 100/);
assert.equal(echoScreens[0],echoScreens[2]);
assert.equal(echoScreens[1],echoScreens[3]);
console.log('PASS · identical echo screens for different hidden routes');

// Replaying a displayed alternative is explicit. Pricing instead uses a fresh
// opening budget and never mutates the evidence or fee on the original trip.
run('start(0,undefined,0)');
go('bet-look');
go('0');
go('send');
go('judge');
const alternate=go('mirror');
assert.match(alternate,/−£64,000/);
assert.match(alternate,/−£20,000/);
assert.equal(run('cashAt(game.real)'),36000);
assert.equal(run('cashAt(game.shown)'),-64000);
go('same');
assert.equal(run('game.real'),2);
assert.equal(run('game.log.length'),0);
assert.match(go('1'),/Ice bore · Blocked/);
go('hold');
go('judge');
assert.doesNotMatch(go('mirror'),/data-go="flip"/);
go('lesson');
assert.equal(run('game.n.budget'),0);
for(const [fee,echo,drill] of [[20000,14800,8000],[13200,15384,14800],[12258,15741.96,15742],[12259,15741.58,15741]]){
  const q=run(`quoteRoot(${fee})`);
  assert.equal(q.choices[0].score/q.mass,echo);
  assert.equal(q.choices[1].score/q.mass,drill);
  assert.equal(run(`priceHint(${fee}).includes('most you can pay in whole pounds')`),fee===12258);
}
assert.equal(run('game.m.cost[1]'),20000);
assert.equal(run('cashAt(game.real)'),-20000);
console.log('PASS · alternate payouts, same-route replay, opening budget and whole-pound price boundary');

// Every order remains reachable. These tests drive the same navigation as the
// buttons and validate visible choices before dispatching an action.
run("zh=false;start(1,undefined,2);drawUI()");
const progress=()=>run('stepNumber()');
const path=[progress()];
for(const key of ['0','1','hold','judge','riddle','avoid50','lesson']){
  const markup=go(key);
  path.push(progress());
  if(key==='avoid50')assert.doesNotMatch(markup,/id="fee"/);
  if(key==='lesson')assert.doesNotMatch(markup,/class="solve"/);
}
assert.deepEqual(path,[1,2,3,4,5,6,7,8]);
for(let i=0;i<5;i++)go('back');
assert.match(select('#app').innerHTML,/Practice/);
for(const order of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){
  run("stage=2;sourcePage='trip';expedition=beginTrip(pilot,0.05);drawUI()");
  if(order[0]!==0)go('src-other');
  for(const k of order){
    assert.ok(select('#app').innerHTML.includes('data-go="src-'+k+'"'));
    const screen=go('src-'+k);
    assert.doesNotMatch(screen,/Optimal throughout|First missed opportunity/);
  }
  assert.equal(run('expedition.n.budget'),0);
  go('src-act');
  assert.equal(run('tripCash(expedition)'),870);
  assert.match(go('back'),/Practice/);
}
run("sourcePage='trip';expedition=beginTrip(pilot,0.05);drawUI()");
go('src-decide');go('src-stop');
assert.equal(run('tripCash(expedition)'),0);
assert.equal(run('expedition.n.budget'),130);
console.log('PASS · step counts, separate answer, all six purchase orders, immediate stop and practice retries');

// Explanations must match the price baseline and the path actually taken.
run("start(0,undefined,0)");
assert.match(run("priceReason()"),/£18,000/);
run("start(0,undefined,0,{...missions()[0],win:0})");
assert.match(run("priceReason()"),/£0 /);
run("start(1,undefined,0)");
assert.match(run("priceReason()"),/50%/);
run("stage=2;sourcePage='trip'");
for(const [draw,steps,expected] of [
  [0.05,[0,2,1,'send'],/observations were independent[\s\S]*80%[\s\S]*£200[\s\S]*£50[\s\S]*£39/],
  [0.25,[0,2,'hold'],/same observation[\s\S]*£200/],
  [0.47,[0,2,'hold'],/A advised against/],
  [0.05,[1,'hold'],/just as accurate/]
]){
  run(`expedition=beginTrip(pilot,${draw});${JSON.stringify(steps)}.forEach(k=>takeStep(expedition,k))`);
  const visible=run("tripResult(expedition)").split('<details')[0];
  assert.ok(visible.includes(run('historyText(expedition)')));
  assert.match(visible,expected);
}
run("expedition=beginTrip({...pilot,a:55,b:5},0.05);takeStep(expedition,'hold')");
assert.doesNotMatch(run('tripResult(expedition)'),/just as accurate|£39 per trial/);
assert.doesNotMatch(run('ending()'),/id="terms"|id="policy"/);
console.log('PASS · visible reasons, personalised paths, custom prices and an ending independent of the lab');

// Featured rows stay fixed before and after a prediction. A losing payout
// alone must never earn the "chose well" line. No early explanation in markup.
run('zh=false');
for(const survey of [null,0,1]){
  for(const decision of ['send','hold']){
    for(const prediction of ['expect-open','expect-block']){
      run('featured(0)');
      const opening=go('bet-look');
      assert.match(opening,/Featured case/);
      assert.equal(run('game.real'),2);
      if(survey!=null)go(String(survey));
      let impact=go(decision);
      if(survey!==1){
        assert.doesNotMatch(impact,/£64,000|made the right call|best strategy|ledger/);
        impact=go(prediction);
      }
      assert.equal(run('game.real'),2);
      assert.equal(run('game.done'),decision);
      assert.equal(impact.includes('You made the right call'),survey===0&&decision==='send');
      assert.doesNotMatch(impact,/class="maths"|ledger|£14,800/);
      const net=run('cashAt(game.real)');
      assert.equal(net,(decision==='send'?-60000:0)-(survey==null?0:ice.cost[survey]));
      assert.match(go('account'),/−£64,000/);
      assert.equal(run('cashAt(game.real)'),net);
    }
  }
}
for(const mode of ['one','both']){
  run('featured(1)');
  const beat=go('order-'+mode);
  if(mode==='both')assert.match(beat,/A is blocked/);
  else assert.doesNotMatch(beat,/You saved/);
  assert.equal(run('game.n.budget'),mode==='one'?12000:6000);
  const bill=go(mode==='one'?'hold':'bill');
  for(const amount of ['£6,000','£8,000','£10,000'])assert.ok(bill.includes(amount));
  assert.equal(run('stepNumber()'),3);
  go('return-gates');
  assert.equal(run('game.scene'),mode==='one'?'outcome':'reading');
  assert.equal(run('game.log.length'),1);
  assert.equal(run('game.log[0].i'),mode==='one'?0:2);
  assert.equal(run('game.m.worlds[game.real].signals[0]'),'0');
}
for(const cmd of ['send','hold','audit']){
  run("stage=2;sourcePage='desk';commitment=null;drawUI()");
  assert.doesNotMatch(select('#app').innerHTML,/ICE-047|converge|94\.12/);
  assert.equal(go('src-'+cmd).split('ICE-047').length-1,1);
  const joined=go('src-merge');
  assert.equal(joined.split('ICE-047').length-1,2);
  assert.doesNotMatch(joined,/94\.12|119\.05|class="maths"/);
  assert.match(go('src-interpret'),/80%/);
  assert.equal(run('commitment'),cmd);
  assert.equal(run('lens'),'1');
}
console.log('PASS · fixed cases, prediction independence, preserved choices, delayed archive IDs and both bills');

run('featured(1)');go('order-one');go('1');go('hold');
assert.equal(run('game.scene'),'outcome');
assert.equal(run('game.n.budget'),4000);

// Entering Source directly must not assign its earnings to skipped acts.
run("stage=2;sourcePage='ending';delete actScores[0];delete actScores[1];expedition=beginTrip(pilot,0.05);takeStep(expedition,0);takeStep(expedition,'hold')");
const finalAmounts=()=>Array.from(run('ending()').matchAll(/class="epiCash">([^<]*)</g),m=>m[1]);
assert.deepEqual(finalAmounts(),['','','−£20']);
run('actScores[0]=-64000;actScores[1]=-4000');
assert.deepEqual(finalAmounts(),['−£64,000','−£4,000','−£20']);
assert.equal(run('scoreBar()'),'');
console.log('PASS · epilogue keeps results separate and leaves skipped acts blank');
