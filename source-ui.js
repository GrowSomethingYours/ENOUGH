'use strict';
// Two starting points. The vignette conditions on ++. The expedition draws
// from the full distribution, with neither favourable report guaranteed.
const pilot=Object.freeze({prior:50,accuracy:80,copy:50,win:1000,loss:5000,budget:130,a:20,b:60,audit:50});
let sourcePage='desk', commitment=null, expedition=null, lens='?';
function srcButton(key,label,style='plain',disabled=false){
  return `<button type="button" data-go="src-${key}" class="${style}" ${disabled?'disabled':''}>${label}</button>`;
}
function srcHeading(step,title,sub){
  return `<div class="intro"><div class="tag">03 / ${step}</div><h1 tabindex="-1">${title}</h1><p>${sub}</p></div>`;
}
const srcLabel=s=>s==='1'?t('Shared','同源'):s==='0'?t('Independent','独立'):t('Origin unknown','来源待查');
const signalLabel=(i,s)=>i===2?srcLabel(s):s==='1'?t('Positive','看好'):s==='0'?t('Negative','不看好'):t('Sealed','未读');
function sourceMap([a,b,origin]){
  // A source is one measurement, not a report. The unknown state has
  // dashed, unconnected leads so it does not imply either architecture.
  const shared=origin==='1', unknown=origin==='?';
  const edges=unknown?'M103 91v30M297 91v30':shared?
    'M103 91v18Q103 117 111 117H289Q297 117 297 109V91M200 117v26':'M103 91v52M297 91v52';
  const card=(x,s,i)=>`<g transform="translate(${x-74} 15)">
    <path d="M0 0H130L148 18V76H0Z" fill="#fbf8eb"/>
    <path d="M130 0v18h18" fill="#d6dbcb"/>
    <text x="13" y="23" fill="#486563" font-size="12" letter-spacing="1.3">${t('REPORT','报告')}  ${'AB'[i]}</text>
    <text x="13" y="56" font-size="21" font-weight="bold" fill="${s==='0'?'#a53c1e':'#164b4c'}">${signalLabel(i,s)}</text>
    <path d="M113 39h20m-20 6h12m-12 7h17m-17 5h10" stroke="#89aaa1" stroke-width="2"/></g>`;
  const core=(x,id)=>`<g transform="translate(${x} 143)">
    <rect x="-54" width="108" height="17" rx="8" fill="#f4c48a"/>
    <path d="M-40 0l6 17m3-17 7 17M0 0l-5 17M9 0l-5 17m21-17 8 17" stroke="#9a592b" stroke-width="3"/>
    <text y="38" text-anchor="middle" fill="#fff1cf" font-size="13">${t('Reading','观测')} ${id}</text></g>`;
  return `<svg viewBox="0 0 400 195" role="img" aria-label="A ${signalLabel(0,a)}, B ${signalLabel(1,b)}, ${srcLabel(origin)}">
    ${card(103,a,0)}${card(297,b,1)}<path d="${edges}" stroke="#91dfcc" fill="none" stroke-width="2" ${unknown?'stroke-dasharray="4 3"':''}/>
    ${unknown?`<text x="200" y="156" text-anchor="middle" font-size="17" fill="#f8c891">?　${srcLabel(origin)}</text>`:
      shared?core(200,'01'):core(103,'01')+core(297,'02')}</svg>`;
}
function desk(){
  const p=pilot;
  return srcHeading(t('The field archive','野外档案'),t('Two reports. How many sources?','两份报告，几个来源？'),
    t('Both reports favour a trial at an ice station. Did they use separate core readings, or did someone copy the first result?',
    '两份报告都支持在冰站启动试验。它们各自用了独立的冰芯观测，还是重复引用了同一条结果？'))+
    `<div class="grid challenge"><section class="answerHead">
    <small>${t('Ice station · Fictional case','极地冰站 · 虚构案例')}</small>
    ${sourceMap(['1','1','?'])}
    ${line(t('Prior success chance','读报告前 · 成功概率'),p.prior+'%')}
    ${line(t('Prior chance of sharing','读报告前 · 同源概率'),p.copy+'%')}
    ${line(t('Accuracy in either outcome','判断成败的准确率'),p.accuracy+'%')}
    <p class="fine">${t('A shared reading is copied exactly. Otherwise the readings are independent given the outcome. Source type and project success start independent.',
       '同源时完全复制观测，异源时给定试验结果两次观测独立。最初来源类型与试验成败独立。')}</p></section>
    <section class="box"><h2>${t('What would you do now?','现在你怎么选？')}</h2>
    <p>${t('Maximise expected net value. The two reports are already paid for. You have £50 left.',
      '目标是期望净收益最高。两份报告已经付过钱，还剩 £50。')}</p>
    ${srcButton('send',labAction('send')+'<span>+£1,000 / −£5,000</span>','choice')}
    ${srcButton('hold',labAction('hold')+'<span>£0</span>','choice')}
    ${srcButton('audit',labAction(2)+'<span>£50</span>','choice')}
    <p class="note">${t('The audit checks the original IDs with certainty. It tells you only whether the reading was reused. Then you can act or walk away.',
       '本题假设核对原始编号能完全查明两份报告是否同源。查完仍可行动或放弃。')}</p>
    ${srcButton('lab',t('Skip to calculator →','跳过，直接试算 →'))}</section></div>`;
}
const prob2=x=>Number((100*x).toFixed(2))+'%';
function deskResult(){
  const {n,branches,shared,value,auditNet,left}=afterAgreement(pilot,solve);
  const choices={send:n.send,hold:0,audit:auditNet};
  const best=Math.max(...Object.values(choices));
  const gap=(best-choices[commitment])/n.mass;
  const branch=branches.get(lens);
  const card=branch||n;
  const label=labAction(commitment==='audit'?2:commitment);
  return srcHeading(t('The same two positives','同样的两份好消息'),t('Agreement changes the odds.','一致的好消息，也改变了同源概率。'),
    t('Compare both possible origins. No new report was added.','切换两种可能的来源。报告内容始终不变。'))+
    `<div class="grid challenge"><section class="answerHead">
      <small>${t('Compare scenarios · no random draw','情景对照 · 没有随机抽取')}</small>
      ${sourceMap(['1','1',lens])}
      <div class="lenses">${['?','0','1'].map(k=>`<button data-go="src-see${k}" aria-pressed="${k===lens}">${srcLabel(k)}</button>`).join('')}</div>
      ${line(t('Chance of success','成功概率'),prob2(card.good/card.mass))}
      ${line(t('Act now · expected value','现在行动 · 期望值'),gbp(card.send/card.mass))}
      ${line(t('Best next move','最优下一步'),branch?labAction(branch.pick):labAction(2))}
      <p class="fine">${t('Acting breaks even at ','行动的盈亏平衡点为 ')+prob2(pilot.loss/(pilot.win+pilot.loss))}</p></section>
      <section class="box"><small>${t('Your decision','你的选择')}</small>
      <h2>${label} · ${gap?t('Gap ','差额 ')+gbp(gap):t('Optimal','最优')}</h2>
      <p>${t('Of 100 comparable projects, expect 25 shared and 17 independent pairs of positive reports. Among those 42 pairs, 25 share a source.',
      '每 100 个同类试验中，预计有 42 个会收到两份好消息。其中 25 个同源，17 个来自独立观测。')}</p>
      ${line(t('Chance of sharing','同源概率'),pilot.copy+'% → '+prob2(shared/n.mass))}
      ${line(t('Before checking · act now','核查前 · 直接行动'),gbp(n.send/n.mass))}
      ${line(t('Audit then choose · after fee','核查后决定 · 已扣费'),labMoney(Number((auditNet/n.mass).toFixed(2))))}
      <div class="result"><b>${t('The audit is worth about ','核查的价值约为 ')+gbp(value/n.mass)}</b>
      <p>${t('Act on independent positives. Walk away on a copy. That flexibility is worth more than the £50 fee. Only £50 remains in the budget.',
        '独立就行动，同源就放弃。能据此改变行动，价值超过了 £50 的报价。剩余预算只有 £50。')}</p></div>
      <details><summary>${t('Check the calculation','核对计算')}</summary>
      <p>½ × ½ = 25%　·　½ × (0.8² + 0.2²) / 2 = 17%</p>
      <p>${[...branches].map(([k,c])=>srcLabel(k)+' · '+prob2(c.good/c.mass)+' → '+labAction(c.pick)).join('<br>')}</p>
      <p>${t('Before fee','扣费前')} ${gbp((value+n.stop)/n.mass)} − ${gbp(n.stop/n.mass)} ≈ ${gbp(value/n.mass)}. ${t('Cash left','余额')} ${gbp(left)}.</p></details>
      <div class="actions">${srcButton('play',t('Rewind · spend £130 →','回到起点 · 支配 £130 →'),'primary')}${srcButton('lab',t('Calculator','试算'))}</div>
      </section></div>`;
}
function beginTrip(params,unit=Math.random()){
  const model=reportModel(params),root=solve(model);
  let draw=unit*root.mass;
  const id=model.worlds.findIndex(w=>(draw-=w.weight)<0);
  return {params:{...params},model,root,n:root,id,seen:['?','?','?'],steps:[],done:null};
}
function takeStep(trip,k){
  const {model,n,id}=trip;
  if(trip.done)return;
  if(typeof k==='number'&&!n.choices[k])return;
  trip.steps.push({at:n,k});
  if(typeof k==='number'){
    const reading=model.worlds[id].signals[k];
    trip.seen[k]=reading;
    trip.n=n.choices[k].children.get(reading);
  }else trip.done=k;
}
function historyText(trip){
  return trip.steps.map(({k})=>labAction(k)+(typeof k==='number'?' · '+signalLabel(k,trip.seen[k]):'')).join(' → ');
}
function tripCash({done,model,id,n}){
  const paid=model.budget-n.budget;
  return (done==='hold'?0:model.worlds[id].safe?model.win:-model.loss)-paid;
}
function tripResult(trip){
  const {root,steps,model,id,n,done,params}=trip;
  const wrong=steps.find(({at,k})=>at.best!==score(k,at));
  const cash=tripCash(trip);
  const without=solve(reportModel({...params,audit:undefined}));
  return `<small>${t('Decisions on this path','本轮路径评分')}</small>
    <h2>${wrong?t('A better move was available','有一步可以更好'):t('Optimal throughout','全程最优')}</h2>
    ${wrong?`<p>${t('First missed opportunity','首次错失的机会')} · ${labAction(wrong.k)} → ${labAction(wrong.at.pick)}
    (${t('expected gain then','当时期望改善')} ${gbp((wrong.at.best-score(wrong.k,wrong.at))/wrong.at.mass)})</p>`:''}
    ${line(t('Realised net after fees','本轮实际净收益'),gbp(cash))}
    <div class="result"><b>${t('From the start · best expected net','从零开始 · 最优期望净收益')}</b>
    ${line(t('Audit available','可核查来源'),labMoney(root.best/root.mass))}
    ${line(t('No audit available','无法核查来源'),labMoney(without.best/without.mass))}
    ${Object.keys(pilot).every(k=>params[k]===pilot[k])?`
    ${line(t('A → B if A+ → audit if B+','A 看好买 B，B 也看好才核查'),gbp(-model.cost[0]+root.choices[0].children.get('1').choices[1].score/root.mass))}
    ${line(t('Audit first','先核查来源'),gbp(root.choices[2].score/root.mass))}
    <p>${t('If A is positive, check its origin before paying for B. A copy cannot improve the odds. Buy B only for a separate reading, then act only if it is positive.',
      'A 看好时，先查来源。若 B 是复制件就放弃，若独立才买 B，且仅在 B 也看好时行动。')}</p>`:''}</div>
    <details><summary>${t('Inspect the full policy','查看完整策略')}</summary>
      ${line(t('First move','第一步'),labAction(root.pick))}${labPath(root)}</details>
    <div class="actions">${srcButton('lab',t('Edit & save →','更改假设与保存 →'),'primary')}
    ${srcButton('again',t('New draw','重新抽取'))}</div>`;
}
function tripView(){
  const tr=expedition,{n,model,seen,done,params}=tr;
  const shown=done?model.worlds[tr.id].signals:seen;
  const controls=model.cost.map((cost,i)=>{
    const used=seen[i]!=='?',available=!!n.choices[i];
    const note=used?signalLabel(i,seen[i]):available?gbp(cost):t('Over budget','超预算');
    return srcButton(String(i),labAction(i)+'<span>'+note+'</span>','choice',!available);
  }).join('');
  return srcHeading(t('From the beginning','从零开始'),t('Which evidence is worth buying?','哪些证据值得买？'),
    t('New draw. All readings and their origin are fixed before play. Maximise expected net value. You can stop at any time.',
    '全新抽样。观测和来源已在开局确定。目标是最高期望净收益，随时可以停止。'))+
    `<div class="grid challenge"><section class="answerHead">
    <small>${done?t('Revealed after choosing','决策后揭示全部结果'):t('Evidence collected','已获证据')}</small>
    ${sourceMap(shown)}
    ${line(t('Success at decision time','决策时成功概率'),prob2(n.good/n.mass))}
    ${line(t('Gain / loss','收益 / 损失'),gbp(model.win)+' / '+gbp(-model.loss))}
    ${line(t('Accuracy / prior sharing','准确率 / 同源先验'),params.accuracy+'% / '+params.copy+'%')}
    <p class="fine">${historyText(tr)}</p>
    ${done?line(t('Underlying trial','试验真实状态'),model.worlds[tr.id].safe?t('Success','成功'):t('Failure','失败')):''}
    </section><section class="box">${done?tripResult(tr):`
    <div class="money"><small>${t('Remaining','剩余预算')}</small><b>${gbp(n.budget)} / ${gbp(model.budget)}</b></div>
    ${controls}
    <p class="note">${t('An audit reveals whether B copies A, even before either report is opened. Only the source IDs are checked. A copy repeats A exactly. Otherwise readings are conditionally independent.',
    '即使还没读报告，也能核查观测编号，确定 B 是否复制 A。核查不透露报告内容。异源时给定成败，两次观测独立。')}</p>
    <p class="note">${accuracyNote(params.accuracy)}</p>
    <div class="duo">${srcButton('act',labAction('send'),'primary')}${srcButton('stop',labAction('hold'),'secondary')}</div>`}
    </section></div>`;
}
function sourceScreen(){
  if(sourcePage==='desk')return desk();
  const view=sourcePage==='reveal'?deskResult():sourcePage==='trip'?tripView():labView();
  return view+`<footer>${srcButton('reset',t('Restart the case','回到原题'))}
    ${sourcePage==='trip'&&!expedition.done?srcButton('lab',t('End round & open calculator','结束本轮并试算')):''}
    ${sourcePage==='lab'&&commitment?srcButton('review',t('Review original choice','回看原题选择')):''}</footer>`;
}
function sourceCommand(action){
  if(action==='reset'){
    commitment=expedition=null;
    terms={...pilot}; personalTitle=''; sourcePage='desk';
  }else if(action==='lab')sourcePage='lab';
  else if(action==='review'&&commitment)sourcePage='reveal';
  else if(sourcePage==='desk'&&['send','hold','audit'].includes(action)){
    commitment=action; lens='?'; sourcePage='reveal';
  }else if(sourcePage==='reveal'&&action.startsWith('see'))lens=action.slice(3);
  else if(['play','again','custom'].includes(action)){
    const p=action==='play'?pilot:action==='again'?expedition.params:terms;
    if(action==='play'){terms={...pilot};personalTitle='';}
    expedition=beginTrip(p); sourcePage='trip';
  }else if(sourcePage==='trip'){
    const move={'0':0,'1':1,'2':2,act:'send',stop:'hold'}[action];
    if(move!==undefined)takeStep(expedition,move);
  }
}
