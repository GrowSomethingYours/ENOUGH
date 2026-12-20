'use strict';
// Two starting points. The vignette conditions on ++. The expedition draws
// from the full distribution, with neither favourable report guaranteed.
const pilot=Object.freeze({prior:50,accuracy:80,copy:50,win:1000,loss:5000,budget:130,a:20,b:60,audit:50});
let deskPractice=false;
let sourcePage='intro', commitment=null, expedition=null, lens='?';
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
  return heading(t('Would you approve the trial?','你会批准试验吗？'),
    t('Selected case · Two teams sent their verdicts. Make your call before the archive opens.',
      '精选案例 · 两个团队都交来了结论。档案解封前，先做一次选择。'))+
    `<div class="grid challenge"><section class="answerHead">
    ${papers(0)}
    ${line(t('Each report’s accuracy','每份报告的准确率'),p.accuracy+'%')}</section>
    <section class="box"><h2>${t('£50 left','还剩 £50')}</h2>
    <p>${t('You paid £20 and £60 for the reports. You can spend the last £50 to verify their records.',
      '两份报告分别花了 £20 和 £60。你可以用最后的 £50 核对原始记录。')}</p>
    ${srcButton('send',labAction('send')+'<span>+£1,000 / −£5,000</span>','choice')}
    ${srcButton('hold',labAction('hold')+'<span>£0</span>','choice')}
    ${srcButton('audit',labAction(2)+'<span>£50</span>','choice')}
    ${srcButton('lab',t('Skip to solution & tree →','跳过，查看答案和决策树 →'))}</section></div>`+
    maths(line(t('Success before reading','原本成功概率'),p.prior+'%')+line(t('Chance of a shared source before reading','原本同源概率'),p.copy+'%')+t('A copy repeats A exactly. Otherwise the readings are independent given the outcome. The audit is perfect in this fictional case. Aim for the highest average net return.',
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
  const info=`${line(t('Your prediction','你的预判'),label)}${gap?line(t('Average gain from choosing an audit','先核查平均可多赚'),gbp(gap)):''}${line(t('Before checking · act now','核查前 · 直接行动'),gbp(n.send/n.mass))}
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
  return heading(t('Would the source change your decision?','来源不同，你会改主意吗？'),
    t('Both teams used ICE-047. Compare that case with two independent readings. Your prediction was free.','两队都引用了 ICE-047。试试改成两次独立观测，看看结论会不会变。刚才的预判不扣钱。'))+
    `<div class="grid challenge"><section class="answerHead">
    ${sourceMap(['1','1',lens])}
    <div class="lenses">${['?','0','1'].map(k=>`<button data-go="src-see${k}" aria-pressed="${k===lens}">${srcLabel(k)}</button>`).join('')}</div>
    ${line(t('Chance of success','成功概率'),prob2(card.good/card.mass))}</section>
    <section class="box"><small>${t('Your prediction','你的预判')} · ${label}</small>
    <h2>${branch?(lens==='0'?t('If independent, start the trial.','如果是独立观测，就启动试验。'):t('If shared, walk away.','如果是同一次观测，就放弃。')):
      t('If the source is unknown, check it first.','如果还不知道来源，就先核查。')}</h2>
    <p>${why}</p>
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
// The comparison is from the unopened desk. A negative A ends either plan.
// A positive A triggers B in the alternative, with optimal follow-up after B.
function buyBAfterA(root,model){
  const positive=root.choices[0].children.get('1');
  return -model.cost[0]+positive.choices[1].score/root.mass;
}
function explainTrip(tr,miss){
  const {root,model,steps,params,seen}=tr;
  if(standardCase(params)){
    const aFirst=steps[0].k===0;
    if(aFirst&&seen[0]==='0'){
      return t('A was negative. Even a positive B could not make the trial pay on average. Checking the source would cost money without changing that decision.',
        'A 已经不看好，即使 B 看好，启动试验平均也会亏钱。再花钱查来源，也改变不了放弃的决定。');
    }
    if(aFirst&&seen[0]==='1'){
      const shared=afterAgreement(params,solve).branches.get('1');
      const chance=prob2(shared.good/shared.mass);
      const cost=gbp(-shared.send/shared.mass);
      const optimal=gbp(root.best/root.mass),direct=gbp(buyBAfterA(root,model));
      const why=seen[2]==='0'?t('This time the reports were independent. In hindsight the check looks unnecessary, but you didn’t know that when A came in.',
        '这次恰好是独立观测，回头看，核查费像是白花了。可刚读完 A 时，你还不知道这一点。'):
        t('A second positive report can repeat the first observation.','第二份好消息，可能只是把第一份说了一遍。');
      return why+' '+t(`If B copies A, two positives still give only a ${chance} chance of success. Starting then loses ${cost} on average.`,
        `如果 B 复制了 A，两份都看好也只有 ${chance} 的成功率，启动试验平均亏 ${cost}。`)+
        `<p class="why">${t(`Across fresh trials, both plans start with A. After a positive A, checking the source first averages ${optimal} per trial overall. Buying B next averages ${direct}. Judge the plan with what you knew then.`,
          `从开局算，两种方案都先读 A。A 看好后先查来源，平均每局赚 ${optimal}。直接买 B，平均每局赚 ${direct}。判断当时的选择，要用当时知道的信息。`)}</p>`;
    }
    if(miss&&miss.at===root)return t('A is cheaper than B and just as accurate. A negative reading lets you stop before paying for anything else.',
      'A 和 B 一样准，A 更便宜。如果 A 不看好，就可以停手，省下后面的调查费。');
  }
  if(miss){
    const gain=labMoney((miss.at.best-score(miss.k,miss.at))/miss.at.mass);
    return t(`With the same evidence, choosing ${labAction(miss.at.pick)} would improve average net profit by ${gain}, including later fees.`,
      `按那一步已知的线索，改选「${labAction(miss.at.pick)}」，扣除后续调查费后平均能多赚 ${gain}。`);
  }
  return t('At each step your choice had the highest average return after fees, even if this particular trial went badly.',
    '按每一步当时的线索，你选的做法扣费后平均收益最高。单次试验仍有可能失败。');
}


function tripResult(trip){
  const {root,steps,model,id,n,done,params}=trip;
  const wrong=steps.find(({at,k})=>at.best!==score(k,at));
  const cash=tripCash(trip);
  const without=solve(reportModel({...params,audit:undefined}));
  return `<div class="journey"><small>${t('Your path','你走的路线')}</small>${historyText(trip)}</div>
    <small>${t('This trip · after fees','本轮实际净收益')}</small>${big(gain(cash))}
    <h2>${wrong?t('A better move was available','有一步可以更好'):t('Optimal throughout','全程最优')}</h2>
    ${wrong?`<p>${t('First missed opportunity','首次错失的机会')} · ${labAction(wrong.k)} → ${labAction(wrong.at.pick)}
</p>`:''}
    <div class="reason">${explainTrip(trip,wrong)}</div>
    ${maths(`${line(t('Actual trial outcome','试验实际结果'),model.worlds[id].safe?t('Success','成功'):t('Failure','失败'))}${sourceMap(model.worlds[id].signals)}${reportTrail(trip)}
    ${wrong?line(t('Possible average improvement','改选后平均可多赚'),labMoney((wrong.at.best-score(wrong.k,wrong.at))/wrong.at.mass)):''}
    ${line(t('Realised net after fees','本轮实际净收益'),gbp(cash))}
    <div class="result"><b>${t('From the start · best expected net','从零开始 · 最优期望净收益')}</b>
    ${line(t('Audit available','可核查来源'),labMoney(root.best/root.mass))}
    ${line(t('No audit available','无法核查来源'),labMoney(without.best/without.mass))}
    ${Object.keys(pilot).every(k=>params[k]===pilot[k])?`
    ${line(t('A → B if A+ → audit if B+','A 看好买 B，B 也看好才核查'),gbp(buyBAfterA(root,model)))}
    ${line(t('Audit first','先核查来源'),gbp(root.choices[2].score/root.mass))}
    <p>${t('If A is positive, check its origin before paying for B. A copy cannot improve the odds. Buy B only for a separate reading, then act only if it is positive.',
      'A 看好时，先查来源。若 B 是复制件就放弃，若独立才买 B，且仅在 B 也看好时行动。')}</p>`:''}</div>
    <details><summary>${t('Inspect the full policy','查看完整策略')}</summary>
      ${line(t('First move','第一步'),labAction(root.pick))}${labPath(root)}</details>`)}
    ${standardCase(params)?`<p class="why">${t('One last challenge. One branch of the best plan costs exactly £130. Which step breaks if the budget falls to £129?',
      '最后一道挑战。最优方案中有一条路线刚好花掉 £130。预算降到 £129，哪一步会卡住？')}</p>`:''}
    <div class="actions">${standardCase(params)?srcButton('puzzle',t('Accept the challenge →','接受挑战 →'),'primary'):
      srcButton('lab',t('Explore tree →','查看决策树 →'),'primary')}
    ${srcButton('again',t('New random trial','随机开新局'))}</div>`;
}
function sourceIntro(){
  return heading(t('Would you fund a new experiment?','这项新试验，你会批准吗？'),
    t('A new assignment. Leave the expedition behind and take charge of an ice station trial.',
      '探险已经结束。现在你是冰站的项目负责人，要决定是否启动一项新试验。'))+
    `<section class="box single"><small>${t('Independent case · new budget','独立案例 · 预算重新计算')}</small>
      ${big(gbp(pilot.budget))}
      <p>${t('Spend this budget on evidence. Success earns £1,000. Failure costs £5,000. Walking away pays £0. You always pay for evidence.',
        '这是你能花在调查上的钱。试验成功赚 £1,000，失败亏 £5,000，放弃得 £0。调查费照扣。')}</p>
      <p>${t('Two teams have filed reports. How much would you spend before deciding?',
        '两个团队交来了报告。做决定前，你愿意花多少钱了解情况？')}</p>
      ${srcButton('desk',t('Open the two reports →','打开两份报告 →'),'primary')}</section>`;
}
function tripView(){
  const tr=expedition,{n,model,seen,done,params}=tr;
  if(done)return heading(t('How did your plan work out?','这次选择划算吗？'),'')+
    `<section class="box single">${tripResult(tr)}</section>`;
  const available=model.cost.map((_,k)=>k).filter(k=>n.choices[k]);
  const final=tr.menu==='final'||!available.length;
  const opening=tr.steps.length===0&&n.choices[0]&&!tr.menu;
  const other=tr.menu==='other';
  const spend=k=>srcButton(String(k),labAction(k)+'<span>'+gbp(model.cost[k])+'</span>','choice');
  const title=final?t('Start the trial or walk away?','启动试验，还是放弃？'):
    opening?t(`Read report A for ${gbp(model.cost[0])}?`,`花 ${gbp(model.cost[0])} 读报告 A 吗？`):
    available.length===1?t(`${labAction(available[0])} for ${gbp(model.cost[available[0]])}?`,`花 ${gbp(model.cost[available[0]])} ${labAction(available[0])}吗？`):
    t('What would you check next?','下一步你想查什么？');
  const controls=final?
    srcButton('act',labAction('send')+'<span>'+gain(model.win)+' / '+gain(-model.loss)+'</span>','choice')+
    srcButton('stop',labAction('hold')+'<span>£0</span>','choice'):
    (opening?spend(0)+(available.length>1?srcButton('other',t('See other checks','先看其他调查方式'),'choice'):''):
      available.filter(k=>!other||k!==0).map(spend).join(''))+
    srcButton('decide',t('Decide without another purchase →','不再花钱，直接做决定 →'),'plain');
  const facts=seen.map((v,k)=>v==='?'?'':line(k===2?t('Source','来源'):t('Report ','报告 ')+['A','B'][k],signalLabel(k,v))).join('');
  const help=final?t('Survey fees already paid are deducted either way.','无论怎么选，已花的调查费照扣。'):
    seen[2]==='?'?t('An audit checks whether B repeats A. It does not open either report.',
      '核查只确认两份报告是否用了同一次观测，不会打开报告。'):
    seen[2]==='1'?t('B repeats the same observation as A.','两份报告引用的是同一次观测。'):
    t('The two reports use separate observations.','两份报告各自使用独立观测。');
  return heading(title,'')+`<section class="box single">
    <div class="money"><small>${t('Remaining','剩余预算')}</small><b>${gbp(n.budget)}</b></div>
    <div class="reading">${facts||t('New random trial. Both reports are sealed.','随机新试验。两份报告都还没读。')}</div>
    <p>${opening?t('Start with either report, check the source or decide now.','你可以先读任一份报告、先查来源，或直接决定。'):help}</p>${controls}</section>`+
    maths(sourceMap(seen)+line(t('Chance of success','成功率'),prob2(n.good/n.mass))+
      line(t('Gain / loss','收益 / 损失'),gbp(model.win)+' / '+gbp(-model.loss))+
      line(t('Accuracy / prior sharing','准确率 / 同源先验'),params.accuracy+'% / '+params.copy+'%')+
      accuracyNote(params.accuracy)+model.cost.map((fee,i)=>line(labAction(i),gbp(fee)+
        (seen[i]!=='?'?t(' · Read',' · 已查'):!n.choices[i]?t(' · Over budget',' · 超预算'):''))).join('')+reportTrail(tr)+srcButton('lab',t('End this round and explore the tree','结束本轮，查看决策树')));
}

function sourceCommand(action){
  if(action==='desk'){sourcePage='desk';}
  else if(action==='reset'){
    sourceStep=1;
    commitment=expedition=null;
    terms={...pilot}; personalTitle=''; sourcePage='desk';
  }else if(action==='puzzle')sourcePage='puzzle';
  else if(action==='ending')sourcePage='ending';
  else if(action==='restart'){
    sourceStep=1;sourcePage='intro';expedition=commitment=null;
    personalTitle='';terms={...pilot};deskPractice=true;featured(0);
  }
  else if(action==='lab')sourcePage='lab';
  else if(action==='review'&&commitment)sourcePage='reveal';
  else if(sourcePage==='desk'&&['send','hold','audit'].includes(action)){
    commitment=action; lens='1'; sourcePage='trace';
  }else if(sourcePage==='trace'&&action==='merge'){
    sourcePage='merge';
  }else if(sourcePage==='merge'&&action==='interpret'){
    sourcePage='reveal';
  }else if(sourcePage==='reveal'&&action.startsWith('see'))lens=action.slice(3);
  else if(['play','again','custom'].includes(action)){
    const p=action==='play'?pilot:action==='again'?expedition.params:terms;
    if(action==='play'){terms={...pilot};personalTitle='';}
    expedition=beginTrip(p); sourcePage='trip';
  }else if(sourcePage==='trip'){
    if(['other','decide'].includes(action)){
      expedition.menu=action==='other'?'other':'final';
      return;
    }
    const move={'0':0,'1':1,'2':2,act:'send',stop:'hold'}[action];
    if(move!==undefined){
      expedition.menu=null;
      takeStep(expedition,move);
      if(expedition.done)revealed.add(expedition.root);
    }
  }
}
