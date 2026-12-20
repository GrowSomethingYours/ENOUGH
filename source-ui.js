'use strict';
// Two starting points. The vignette conditions on ++. The expedition draws
// from the full distribution, with neither favourable report guaranteed.
const pilot=Object.freeze({prior:50,accuracy:80,copy:50,win:1000,loss:5000,budget:130,a:20,b:60,audit:50});
let sourcePage='desk', commitment=null, expedition=null, lens='?';
function srcButton(key,label,style='plain',disabled=false){
  return `<button type="button" data-go="src-${key}" class="${style}" ${disabled?'disabled':''}>${label}</button>`;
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
  return heading(1,t('Would you trust both reports?','两份报告都看好，你信吗？'),
    t('Fixed case · Two reports back an ice station trial. Did they use the same ice core reading?',
      '固定谜题 · 两份报告都支持冰站试验，但可能引用了同一次冰芯观测。'))+
    `<div class="grid challenge"><section class="answerHead">
    ${sourceMap(['1','1','?'])}
    ${line(t('Success before reading','原本成功概率'),p.prior+'%')}
    ${line(t('Chance of a shared source before reading','原本同源概率'),p.copy+'%')}
    ${line(t('Each report’s accuracy','每份报告的准确率'),p.accuracy+'%')}</section>
    <section class="box"><h2>${t('£50 left','还剩 £50')}</h2>
    <p>${t('Both reports are paid for. An audit checks the original IDs before you decide.',
      '报告已付费。你可以花掉最后的 £50 查明两份报告是否同源，再决定是否行动。')}</p>
    ${srcButton('send',labAction('send')+'<span>+£1,000 / −£5,000</span>','choice')}
    ${srcButton('hold',labAction('hold')+'<span>£0</span>','choice')}
    ${srcButton('audit',labAction(2)+'<span>£50</span>','choice')}
    ${srcButton('lab',t('Skip to solution & tree →','跳过，查看答案和决策树 →'))}</section></div>`+
    maths(t('A copy repeats A exactly. Otherwise the readings are independent given the outcome. The audit is perfect in this fictional case. Aim for the highest average net return.',
    '本题同源时 B 完全复制 A。异源时给定试验成败，两次读数独立。核查能确定来源。目标是让多次试验的平均净收益最高。'));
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
  const info=`${gap?line(t('Average gain from choosing an audit','先核查平均可多赚'),gbp(gap)):''}${line(t('Before checking · act now','核查前 · 直接行动'),gbp(n.send/n.mass))}
      ${line(t('Audit then choose · after fee','核查后决定 · 已扣费'),labMoney(Number((auditNet/n.mass).toFixed(2))))}
      ${line(t('Value before the fee','核查价值，未扣费'),gbp(value/n.mass))}
      ${line(t('Chance of sharing','同源概率'),pilot.copy+'% → '+prob2(shared/n.mass))}
      <p>${t('Out of 100 trials, expect 42 positive pairs. Of these, 25 share a source. Agreement itself is evidence of copying.',
      '每 100 个试验，预计 42 个收到两份好消息，其中 25 个同源。两份一致，本身也提高了同源的可能性。')}</p>
      ${line(t('Act with this origin · average','按图示来源行动，平均收益'),gbp(card.send/card.mass))}
      ${line(t('Break-even success chance','行动门槛'),prob2(pilot.loss/(pilot.win+pilot.loss)))}
      <p>${gbp((value+n.stop)/n.mass)} − ${gbp(n.stop/n.mass)} ≈ ${gbp(value/n.mass)}. ${t('Cash left','余额')} ${gbp(left)}.</p>`;
  const why=lens==='1'?t('A copied reading adds no evidence. One positive is too risky for this trial.',
    '两份报告只读了一次冰芯。只凭一次好消息，启动试验的风险太大。'):lens==='0'?
    t('Two independent readings support the trial. Here, taking the risk pays on average.',
      '两次独立观测都支持试验。这种情况下，行动平均能赚钱。'):
    t('The audit lets you act on two separate readings and walk away from a copy.',
      '查完来源，你可以在两次独立观测都看好时行动，同源时放弃。');
  return heading(2,t('What if they shared one reading?','如果两份报告用的是同一次观测呢？'),
    t('Switch the source. Both reports stay positive.','切换观测来源。两份报告的内容始终不变。'))+
    `<div class="grid challenge"><section class="answerHead">
    ${sourceMap(['1','1',lens])}
    <div class="lenses">${['?','0','1'].map(k=>`<button data-go="src-see${k}" aria-pressed="${k===lens}">${srcLabel(k)}</button>`).join('')}</div>
    ${line(t('Chance of success','成功概率'),prob2(card.good/card.mass))}</section>
    <section class="box"><small>${t('Your choice','你的选择')} · ${label}</small>
    <h2>${gap?t('An audit would improve the odds of a good decision','先查来源会更划算'):t('The audit was worth it','这 £50 值得花')}</h2>
    <p>${why}</p>${branch?line(t('With this source','在这个情景下'),labAction(branch.pick)):''}
    ${srcButton('play',t('New random trial · spend £130 →','随机开新局，自己分配 £130 →'),'primary')}
    ${srcButton('lab',t('Skip replay · explore tree →','跳过重玩，查看决策树 →'))}</section></div>`+maths(info);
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
  return payoff(model,id,done,paid);
}
function tripResult(trip){
  const {root,steps,model,id,n,done,params}=trip;
  const wrong=steps.find(({at,k})=>at.best!==score(k,at));
  const cash=tripCash(trip);
  const without=solve(reportModel({...params,audit:undefined}));
  return `<small>${t('This trip · after fees','本轮实际净收益')}</small>${big(gain(cash))}
    <h2>${wrong?t('A better move was available','有一步可以更好'):t('Optimal throughout','全程最优')}</h2>
    ${wrong?`<p>${t('First missed opportunity','首次错失的机会')} · ${labAction(wrong.k)} → ${labAction(wrong.at.pick)}
</p>`:''}
    ${maths(`${wrong?line(t('Possible average improvement','改选后平均可多赚'),labMoney((wrong.at.best-score(wrong.k,wrong.at))/wrong.at.mass)):''}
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
      ${line(t('First move','第一步'),labAction(root.pick))}${labPath(root)}</details>`)}
    <div class="actions">${standardCase(params)?srcButton('puzzle',t('Solve the missing pound →','解开消失的 £1 →'),'primary'):
      srcButton('lab',t('Explore tree →','查看决策树 →'),'primary')}
    ${srcButton('again',t('New random trial','随机开新局'))}</div>`;
}
function tripView(){
  const tr=expedition,{n,model,seen,done,params}=tr;
  const last=tr.steps.at(-1)?.k;
  const shown=done?model.worlds[tr.id].signals:seen;
  const controls=model.cost.map((cost,i)=>{
    const used=seen[i]!=='?',available=!!n.choices[i];
    const note=used?signalLabel(i,seen[i]):available?gbp(cost):t('Over budget','超预算');
    return srcButton(String(i),labAction(i)+'<span>'+note+'</span>','choice',!available);
  }).join('');
  return heading(3,done?t('How did your plan work out?','这次调查结果怎样？'):
    stepsTitle(tr),
    done?t('The grade uses only what you knew at each step.','每一步的评分只看你当时知道的事。'):
    tr.steps.length?t('You can decide now or buy another clue.','你可以现在决定，也可以再买一条线索。'):
    t('The trial and readings are randomly drawn. Both reports are sealed. You can check the IDs before opening either report.',
    '试验结果和读数已随机抽好。你可以先核对来源编号，也可以先读任意一份。'))+
    `<div class="grid challenge"><section class="answerHead">
    <small>${done?t('Revealed after choosing','决策后揭示全部结果'):t('Evidence collected','已获证据')}</small>
    ${sourceMap(shown)}
    ${line(done?t('Success at decision time','决策时成功概率'):t('Chance of success','当前成功率'),prob2(n.good/n.mass))}
    ${line(t('Gain / loss','收益 / 损失'),gbp(model.win)+' / '+gbp(-model.loss))}
    ${!done?line(t('Accuracy / prior sharing','准确率 / 同源先验'),params.accuracy+'% / '+params.copy+'%'):''}
    ${done?line(t('Underlying trial','试验真实状态'),model.worlds[tr.id].safe?t('Success','成功'):t('Failure','失败')):''}
    </section><section class="box">${done?tripResult(tr):`
    ${last==null?'':`<div class="reading"><small>${t('Just received','刚收到的读数')}</small><strong>${labAction(last)} · ${signalLabel(last,seen[last])}</strong></div>`}
    <div class="money"><small>${t('Remaining','剩余预算')}</small><b>${gbp(n.budget)} / ${gbp(model.budget)}</b></div>
    ${controls}
    ${maths(t('An audit reveals whether B copies A, even before either report is opened. Only the source IDs are checked. A copy repeats A exactly. Otherwise readings are conditionally independent.',
    '即使还没读报告，也能核查观测编号，确定 B 是否复制 A。核查不透露报告内容。异源时给定成败，两次观测独立。'))}
    <p class="note">${accuracyNote(params.accuracy)}</p>
    <div class="duo">${srcButton('act',labAction('send'),'primary')}${srcButton('stop',labAction('hold'),'secondary')}</div>`}
    </section>${reportTrail(tr)}</div>`;
}
function sourceCommand(action){
  if(action==='reset'){
    commitment=expedition=null;
    terms={...pilot}; personalTitle=''; sourcePage='desk';
  }else if(action==='puzzle')sourcePage='puzzle';
  else if(action==='lab')sourcePage='lab';
  else if(action==='review'&&commitment)sourcePage='reveal';
  else if(sourcePage==='desk'&&['send','hold','audit'].includes(action)){
    commitment=action; lens='0'; sourcePage='reveal';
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
