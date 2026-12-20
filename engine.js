'use strict';
// A row is a possible world including every potential signal, even noisy ones.
// Money is in GBP. A score is an unnormalised sum of weight × pounds.
function validArray(x, max) {
  return Array.isArray(x) && x.length <= max && Array.from(x).every(v => v != null);
}
function check(m) {
  const amount = x => Number.isInteger(x) && x >= 0 && x <= 10000000;
  if (!m || !validArray(m.cost,6) || !m.cost.every(amount) ||
      ![m.win,m.loss,m.budget].every(amount) || !validArray(m.worlds,64) || !m.worlds.length)
    throw new Error('Invalid finite model');
  let total=0;
  for (const w of m.worlds) {
    if (!Number.isInteger(w.weight) || w.weight < 1 || (total+=w.weight) > 100000000 ||
        typeof w.safe !== 'boolean' || !validArray(w.signals,6) ||
        w.signals.length !== m.cost.length ||
        w.signals.some(s => typeof s !== 'string' || !s || s.length > 32))
      throw new Error('Invalid world');
  }
}
function solve(m) {
  check(m);
  const memo = new Map();
  function node(ids, mask, budget) {
    const key = [mask,budget,...ids].join(',');
    if (memo.has(key)) return memo.get(key);
    let mass=0, good=0;
    for (const i of ids) {
      const w=m.worlds[i];
      mass+=w.weight;
      if (w.safe) good+=w.weight;
    }
    const send=good*m.win-(mass-good)*m.loss;
    const stop=Math.max(0,send);
    const n={ids,mask,budget,mass,good,send,stop,cap:good*m.win-stop,
             choices:Array(m.cost.length).fill(null), best:stop, pick:send>0?'send':'hold'};
    memo.set(key,n);
    m.cost.forEach((fee,i)=>{
      if ((mask & (1<<i)) || fee>budget) return;
      const groups=new Map();
      for (const id of ids) {
        const signal=m.worlds[id].signals[i];
        if (!groups.has(signal)) groups.set(signal,[]);
        groups.get(signal).push(id);
      }
      // Compare a single reading with a full strategy that can stop after each result.
      const children=new Map();
      let once=0, score=-fee*mass;
      for (const [signal,subset] of groups) {
        const child=node(subset,mask | (1<<i),budget-fee);
        children.set(signal,child);
        once+=child.stop;
        score+=child.best;
      }
      n.choices[i]={children,score,oneGain:once-stop};
      if (score>n.best) { n.best=score; n.pick=i; }
    });
    return n;
  }
  return node(m.worlds.map((_,i)=>i),0,m.budget);
}
function missions() {
  function world(weight,gates,...signals) {
    return {weight,gates,safe:!gates.includes('0'),signals};
  }
  return [
    {win:40000,loss:60000,budget:20000,cost:[4000,20000],
     worlds:[world(56,'1','1','1'),world(14,'1','0','1'),
             world(6,'0','1','0'),world(24,'0','0','0')]},
    {win:100000,loss:150000,budget:16000,cost:[4000,8000,10000],
     worlds:['00','01','10','11'].map(s=>world(1,s,s[0],s[1],s))}
  ];
}
if (typeof module !== 'undefined') module.exports={solve,missions};
