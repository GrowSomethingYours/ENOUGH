'use strict';
// During play reveal only purchased readings. Unopened folders are never
// passed here. After the final action, each reading unlocks its sibling(s).
function trail(root,steps,done,isReport=false){
  const action=isReport?labAction:name;
  const result=isReport?signalLabel:reading;
  const start=prob2(root.good/root.mass);
  const rows=steps.map(({at,k,v})=>{
    const branches=at.choices[k].children;
    const node=branches.get(v);
    const label=`<span>${action(k)} · <b>${result(k,v)}</b></span>
      <strong>${prob2(node.good/node.mass)}</strong>`;
    const other=done?[...branches].filter(([s])=>s!==v):[];
    const alternatives=other.map(([s,c])=>
      `<div class="sibling">${result(k,s)} · ${prob2(c.good/c.mass)} → ${action(c.pick)}</div>`).join('');
    const odds=prob2(node.mass/at.mass);
    const before=prob2(at.good/at.mass), after=prob2(node.good/node.mass);
    const explanation=before===after?t(`The chance of this reading was ${odds}. Your chance of success is still ${after}, but the next check may now be worth more or less.`,`出现这条读数的概率是 ${odds}。成功率仍是 ${after}，但下一次调查值多少钱，可能已经变了。`):t(`The chance of this reading was ${odds}. Once we rule out scenarios that don’t fit, the chance of success changes from ${before} to ${after}.`,`出现这条读数的概率是 ${odds}。排除和读数不符的情况后，成功率从 ${before} 变为 ${after}。`);
    return `<li><details><summary>${label}</summary><p>${explanation}</p>
      ${alternatives?`<small>${t('Other readings · best next move','其他可能读数 · 最优下一步')}</small>${alternatives}`:''}
      </details></li>`;
  }).join('');
  return `<section class="trail" aria-live="polite">
    <small>${t('Your path · chance of success','你的路径 · 成功概率')}</small>
    <ol><li><div><span>${t('Start','起点')}</span><strong>${start}</strong></div></li>${rows}
    <li class="tip">${done?action(done):t('Your move…','下一步，你来选')}</li></ol>
    ${rows?`<p>${done?t('Open a reading to review its branches.','点开读数，复盘不同分支。'):t('Open a reading to see how the odds changed.','点开已知读数，看看概率如何变化。')}</p>`:''}
  </section>`;
}
function missionTrail(){
  return trail(game.root,game.log.map(({n,i,signal})=>({at:n,k:i,v:signal})),game.done);
}
function reportTrail(trip){
  const observed=trip.steps.filter(({k})=>typeof k==='number')
    .map(({at,k})=>({at,k,v:trip.seen[k]}));
  return trail(trip.root,observed,trip.done,true);
}

// The exploration view is separate from the played round. Changing a
// branch here cannot replace a random draw or alter the player's grade.
function treeFrame(){
  return `<section id="policy" class="policy">
    <div class="meter">
      <div><label for="limit">${t('Investigation budget','调查预算')}</label><b id="amount"></b></div>
      <div class="adjust">
        <button type="button" data-shift="-1" aria-label="${t('Remove one pound','减一英镑')}">−</button>
        <input id="limit" type="range" min="0" step="1">
        <button type="button" data-shift="1" aria-label="${t('Add one pound','加一英镑')}">+</button>
      </div>

    </div>
    <div id="route"></div><div id="constraint" aria-live="polite"></div>
  </section>`;
}
function routeView(result,path){
  let n=result.root;
  const steps=[];
  while(typeof n.pick==='number'){
    const k=n.pick;
    const branches=n.choices[k].children;
    const depth=steps.length;
    const selected=branches.has(path[depth])?path[depth]:branches.keys().next().value;
    const buttons=[...branches].map(([signal,child])=>{
      const active=signal===selected;
      return `<button type="button" data-depth="${depth}" data-signal="${signal}" aria-pressed="${active}">
        ${signalLabel(k,signal)}<span>${active?'→ ':''}${labAction(child.pick)}</span></button>`;
    }).join('');
    steps.push(`<li><small>${t('Step','步骤')} 0${depth+1} · ${gbp(result.model.cost[k])}</small>
      <h3>${labAction(k)}</h3><div class="fork">${buttons}</div></li>`);
    n=branches.get(selected);
  }
  steps.push(`<li class="leaf"><small>${t('Decision','决策')}</small><h3>${labAction(n.pick)}</h3>
    <strong>${prob2(n.good/n.mass)}</strong>${t('success chance','成功概率')}
    <span>${gbp(n.budget)} ${t('left','剩余')}</span></li>`);
  return `<ol class="route">${steps.join('')}</ol>`;
}
function capView({reference,model}){
  const {steps,required,delta}=reference;
  if(!steps.length)return t('Even with enough money for every check, your best option is to decide now.','即使预算够做完所有调查，现在就决定依然最划算。');
  const chain=steps.map(({k,signal,blocked,left})=>{
    if(blocked)return `<span class="blocked">${labAction(k)} · ${t('short by ','还差 ')}${gbp(model.cost[k]-left)}</span>`;
    return `<span>${k===2?t('Audit · ','核查 · ')+srcLabel(signal):'AB'[k]+' '+signalLabel(k,signal)}</span>`;
  }).join('<i>→</i>');
  return `<div class="ref"><small>${t('Reference path · spend','对照路径 · 需花费')} · ${gbp(required)}</small>
    <div>${chain}</div></div>
    <details class="tally"><summary>${t('Average cost of the cut','查看平均损失')}</summary><b>${delta?t('Average earnings lost to the budget limit','受预算限制，平均少赚')+labMoney(delta):
      t('No change in average earnings','平均收益不变')}</b></details>`;
}
function bindTree(changeBudget){
  const panel=$('#policy'),slider=$('#limit'),route=$('#route');
  const buttons=panel.querySelectorAll('[data-shift]');
  let current,path=[];
  slider.oninput=()=>changeBudget(slider.valueAsNumber);
  for(const button of buttons)button.onclick=()=>changeBudget(current.params.budget+Number(button.dataset.shift));
  route.onclick=e=>{
    const button=e.target.closest('[data-signal]');
    if(!button)return;
    const depth=Number(button.dataset.depth);
    path=Array.from(route.querySelectorAll('[aria-pressed="true"]'),b=>b.dataset.signal).slice(0,depth);
    path.push(button.dataset.signal);
    route.innerHTML=routeView(current,path);
    route.querySelector(`[data-depth="${depth}"][aria-pressed="true"]`).focus({preventScroll:true});
  };
  return {
    clear(){panel.hidden=true;current=null;},
    show(result){
      current=result;
      path=[];
      panel.hidden=false;
      const {params,root,reference}=result;
      slider.max=Math.max(1,params.budget,reference.cap);
      slider.value=params.budget;
      slider.setAttribute('aria-valuetext',gbp(params.budget));
      buttons[0].disabled=params.budget===0;
      buttons[1].disabled=params.budget===10000000;
      $('#amount').textContent=gbp(params.budget);
      $('#net').textContent=labMoney(root.best/root.mass);
      route.innerHTML=routeView(result,path);
      const wasOpen=$('#constraint details')?.open;
      $('#constraint').innerHTML=capView(result);
      const fold=$('#constraint details');
      if(fold)fold.open=!!wasOpen;
    }
  };
}
