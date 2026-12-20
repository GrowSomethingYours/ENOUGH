'use strict';
// Two starting points. The vignette conditions on ++. The expedition draws
// from the full distribution, with neither favourable report guaranteed.
const pilot=Object.freeze({prior:50,accuracy:80,copy:50,win:1000,loss:5000,budget:130,a:20,b:60,audit:50});
let deskPractice=false;
let sourcePage='intro', commitment=null, expedition=null, lens='?';
function srcButton(key,label,style='plain',disabled=false){
  return `<button type="button" data-go="src-${key}" class="${style}" ${disabled?'disabled':''}>${label}</button>`;
}
const srcLabel=s=>s==='1'?t('Shared','同源'):s==='0'?t('Independent','独立'):t('Source unknown','来源未知');
const signalLabel=(i,s)=>i===2?srcLabel(s):s==='1'?t('Positive','看好'):s==='0'?t('Negative','不看好'):t('Unopened','还没打开');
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
  return heading(t('Two reports. Both say go. Would you?','两份报告都建议启动。你呢？'),
    t('Featured case · Both teams recommend going ahead. Make your call before you see their sources.','两个团队都建议启动试验。先做个决定，再看他们的依据。'))+
    `<div class="grid challenge"><section class="answerHead">
    ${papers(0)}
    ${line(t('Accuracy of each report','每份报告的准确率'),p.accuracy+'%')}${stakeBars(1000,5000)}</section>
    <section class="box"><h2>${t('£50 left','还剩 £50')}</h2>
    <p>${t('You’ve paid £20 for A and £60 for B. You can spend your last £50 to check whether they used the same observation.','报告 A 花了 £20，B 花了 £60。剩下的 £50，够你查清两份报告用的是不是同一次观测。')}</p>
    ${srcButton('send',labAction('send')+'<span>+£1,000 / −£5,000</span>','choice')}
    ${srcButton('hold',labAction('hold')+'<span>£0</span>','choice')}
    ${srcButton('audit',labAction(2)+'<span>£50</span>','choice')}
    ${srcButton('lab',t('Skip to the answer and decision tree →','跳过选择，查看答案和决策树 →'))}</section></div>`+
    maths(line(t('Chance of success before reading the reports','读报告前的成功概率'),p.prior+'%')+line(t('Chance of a shared source before reading the reports','读报告前，两份报告同源的概率'),p.copy+'%')+t('If the reports share a source, B repeats A exactly. Otherwise their readings are independent for a given trial outcome. A source check always settles which case applies. The aim is to maximise average profit after costs.','在这个模型里，同源时 B 的读数与 A 完全相同。不同源时，给定试验结果，两次读数相互独立。核查一定能查清是否同源。目标是让扣费后的平均收益最高。'));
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
  const info=`${line(t('Your initial choice','你最初的选择'),label)}${gap?line(t('Average gain from checking the source first','先查来源，平均能多赚'),gbp(gap)):''}${line(t('Start now without checking','不查来源，直接启动'),gbp(n.send/n.mass))}
      ${line(t('Check first, then decide · fee deducted','先查再决定 · 已扣核查费'),labMoney(Number((auditNet/n.mass).toFixed(2))))}
      ${line(t('Value of the check before fees','核查能带来的收益 · 未扣核查费'),gbp(value/n.mass))}
      ${line(t('Chance of sharing','同源概率'),pilot.copy+'% → '+prob2(shared/n.mass))}
      <p>${t('In 100 trials, you’d expect both teams to recommend going ahead about 42 times. In 25 of those cases they used the same observation. Agreement itself makes a shared source more likely.','平均每 100 次试验，约有 42 次两队都看好，其中 25 次用的是同一次观测。两队意见一致，反而让同源的可能性升高了。')}</p>
      ${line(t('Average return if you start in this scenario','这种情况下启动试验的平均收益'),gbp(card.send/card.mass))}
      ${line(t('Success rate needed to break even','至少要多大的成功把握，才不亏'),prob2(pilot.loss/(pilot.win+pilot.loss)))}
      <p>${gbp((value+n.stop)/n.mass)} − ${gbp(n.stop/n.mass)} ≈ ${gbp(value/n.mass)}. ${t('Cash left','余额')} ${gbp(left)}.</p>`;
  const why=lens==='1'?t(`Both teams used the same observation. The chance of success is still ${pilot.accuracy}%. ${Math.ceil(pilot.loss/pilot.win)-1} gains of ${gbp(pilot.win)} won’t cover a single ${gbp(pilot.loss)} loss.`,`两队用的是同一次观测，成功率仍是 ${pilot.accuracy}%。赢一次赚 ${gbp(pilot.win)}，输一次亏 ${gbp(pilot.loss)}。赢 ${Math.ceil(pilot.loss/pilot.win)-1} 次都抵不过输一次。`):lens==='0'?
    t('Two independent observations point the same way. The chance of success is now high enough to make the trial profitable on average.','两次独立观测都支持启动。成功的把握更大了，已经足以让这项试验平均赚到钱。'):
    t('Checking the source lets you go ahead if the readings are independent and walk away if they’re the same observation.','查清来源后：独立观测都看好，就启动；同一次观测，就放弃。');
  return heading(t('Would you change your mind if the reports were independent?','如果两队是各自观测的，你会改主意吗？'),
    t('Both teams cited ICE-047. Switch to two independent observations and see what changes. Switching here is free.','两队引用的都是 ICE-047。切换到「独立观测」看看结论会不会变——在这里切换，不扣钱。'))+
    `<div class="grid challenge"><section class="answerHead">
    ${sourceMap(['1','1',lens])}
    <div class="lenses">${['?','0','1'].map(k=>`<button data-go="src-see${k}" aria-pressed="${k===lens}">${srcLabel(k)}</button>`).join('')}</div>
    ${line(t('Chance of success','成功概率'),prob2(card.good/card.mass))}${line(t('Success rate needed to break even','至少要多大的成功把握，才不亏'),'83.33%')}</section>
    <section class="box"><small>${t('Your initial choice','你最初的选择')} · ${label}</small>
    <h2>${branch?(lens==='0'?t('Independent observations? Go ahead.','如果是两次独立观测，就启动试验。'):t('Same observation? Walk away.','如果是同一次观测，就放弃。')):
      t('Unsure? Check the source first.','还不清楚？先查来源。')}</h2>
    <p>${why}</p>
    ${srcButton('play',t('New trial · You decide how to spend £130 →','随机开一局，自己分配 £130 →'),'primary')}
    ${srcButton('lab',t('Skip the replay and explore the decision tree →','跳过重玩，看看决策树 →'))}</section></div>`+maths(info);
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
      return t('A advised against the trial. Even if B backed it, the trial would still lose money on average. Checking the source wouldn’t change the decision.','A 已经不看好。就算 B 看好，启动平均还是亏；再查来源，也改变不了放弃的决定。');
    }
    if(aFirst&&seen[0]==='1'){
      const shared=afterAgreement(params,solve).branches.get('1');
      const chance=prob2(shared.good/shared.mass);
      const cost=gbp(-shared.send/shared.mass);
      const optimal=gbp(root.best/root.mass),direct=gbp(buyBAfterA(root,model));
      const why=seen[2]==='0'?t('This time the observations were independent. The check might feel like a waste now, but when you read A you had no way of knowing that.','这次两队确实是各自观测的，回头看核查费好像白花了。可刚读完 A 的时候，你还不知道这一点。'):
        t('The second report might just be another account of the same observation.','第二份报告，可能只是把同一次观测又说了一遍。');
      return why+' '+t(`If both reports rely on the same observation, your chance of success stays at ${chance}. Going ahead would cost you ${cost} on average.`,`如果两份报告用的是同一次观测，成功率仍是 ${chance}。这时启动试验，平均会亏 ${cost}。`)+
        `<p class="why">${t(`Checking the source before buying B averages ${optimal} a trial over many trials; buying B straight away averages ${direct}.`,`先查来源再买 B，重复很多局平均每局赚 ${optimal}；直接买 B，平均赚 ${direct}。`)}</p>`;
    }
    if(miss&&miss.at===root)return t('A is just as accurate as B and costs less. If A advises against the trial, you can stop there.','A 和 B 一样准，价格却更低。要是 A 不看好，查到这里就够了。');
  }
  if(miss){
    const gain=labMoney((miss.at.best-score(miss.k,miss.at))/miss.at.mass);
    return t(`With what you knew then, choosing “${labAction(miss.at.pick)}” would have left you ${gain} better off on average, after all further fees.`,`按当时的线索，如果选「${labAction(miss.at.pick)}」，算上后续费用，平均还能多赚 ${gain}。`);
  }
  return t('At each step you chose the option with the highest average return after costs. That still leaves room for a loss on any one trial.','按当时的线索，你每一步都选了扣费后平均收益最高的方案。即便如此，单次试验仍有可能亏钱。');
}


function tripResult(trip){
  const {root,steps,model,id,n,done,params}=trip;
  const wrong=steps.find(({at,k})=>at.best!==score(k,at));
  const cash=tripCash(trip);
  const outcome=done==='send'?(model.worlds[id].safe?t('You went ahead, and the trial succeeded.','你启动了试验，试验成功。'):t('You went ahead, and the trial failed.','你启动了试验，试验失败。')):t('You walked away.','你放弃了试验。');
  const actual=(cash>=0?t(`You made ${gbp(cash)} this time.`,`这一局，你净赚了 ${gbp(cash)}。`):t(`You lost ${gbp(-cash)} this time.`,`这一局，你净亏了 ${gbp(-cash)}。`));
  const without=solve(reportModel({...params,audit:undefined}));
  return `<div class="journey"><small>${t('Your decisions','你做过的选择')}</small>${historyText(trip)}</div>
    <small>${t('Your result this trial','这一局的结果')}</small><p>${outcome}</p>${big(gain(cash))}
    <h2>${wrong?t('Another option paid more on average','当时还有平均收益更高的选法'):t('Your plan had the highest expected return','你的方案平均收益最高')}</h2>
    ${wrong?`<p>${t('First decision to revisit','先回看这一步')} · ${labAction(wrong.k)} → ${labAction(wrong.at.pick)}
</p>`:''}
    <div class="reason">${explainTrip(trip,wrong)}</div>
    ${maths(`${line(t('Actual trial outcome','试验实际结果'),model.worlds[id].safe?t('Success','成功'):t('Failure','失败'))}${sourceMap(model.worlds[id].signals)}${reportTrail(trip)}
    ${wrong?line(t('Average gain from switching','换个选法，平均能多赚'),labMoney((wrong.at.best-score(wrong.k,wrong.at))/wrong.at.mass)):''}
    ${line(t('Your result this trial','这一局的结果'),gbp(cash))}
    <div class="result"><b>${t('Best average return available at the start','开局时，平均最多能赚')}</b>
    ${line(t('With source checks available','可以核查来源'),labMoney(root.best/root.mass))}
    ${line(t('Without source checks','不能核查来源'),labMoney(without.best/without.mass))}
    ${Object.keys(pilot).every(k=>params[k]===pilot[k])?`
    ${line(t('Buy B if A is positive. Check the source only if both are positive.','A 看好就买 B，两份都看好才查来源'),gbp(buyBAfterA(root,model)))}
    ${line(t('Audit first','先核查来源'),gbp(root.choices[2].score/root.mass))}
    <p>${t('If A is positive, check the source. Stop if both reports use the same observation. Otherwise buy B and go ahead only if B is positive too.','如果 A 看好，先查来源：同源就停手，独立才买 B；只有 B 也看好，才启动试验。')}</p>`:''}</div>
    <details><summary>${t('See the full plan','查看完整方案')}</summary>
      ${line(t('First move','第一步'),labAction(root.pick))}${labPath(root)}</details>`)}
    ${standardCase(params)?`<p class="why">${t('One last challenge. One route through the best plan costs exactly £130. Cut the budget to £129. Which step can you no longer afford?','最后一个挑战：最划算的方案里，有一条走法刚好花完 £130。预算减到 £129，哪一步就付不起了？')}</p>`:''}
    <div class="actions">${standardCase(params)?srcButton('puzzle',t('Accept the challenge →','接受挑战 →'),'primary'):
      srcButton('lab',t('Explore tree →','查看决策树 →'),'primary')}
    ${srcButton('again',t('New random trial','随机开新局'))}</div>`;
}
function sourceIntro(){
  return heading(t('A new trial. A decision to make.','一项新的试验，等你拍板。'),
    t('The expedition is over. You’re now in charge of the ice station. A new trial needs your approval.','探险结束了，现在由你负责冰站的项目，一项新试验正等你拍板。'))+
    `<section class="box single"><small>${t('New case · New budget','新案例 · 新预算')}</small>
      ${big(gbp(pilot.budget))}
      ${stakeBars(pilot.win,pilot.loss)}
      <p>${t('Two teams have each assessed the trial and written a report. You have £130 to spend on reading them and checking where they came from. The trial earns £1,000 if it succeeds and loses £5,000 if it fails. Walk away and you break even.','两个团队各自评估了这项试验，各写了一份报告。你有 £130，可以用来读报告、查来源。试验成功赚 £1,000，失败亏 £5,000；放弃的话，不赚也不亏。')}</p>
      <p>${t('How much is knowing more worth? Checks aren’t refunded.','弄清情况，值得花多少钱？查过的钱，不退。')}</p>
      ${srcButton('desk',t('Open the reports →','查看报告 →'),'primary')}</section>`;
}
function tripView(){
  const tr=expedition,{n,model,seen,done,params}=tr;
  if(done)return heading(t('How did your plan work out?','这一局，你的选择划算吗？'),'')+
    `<section class="box single">${tripResult(tr)}</section>`;
  const available=model.cost.map((_,k)=>k).filter(k=>n.choices[k]);
  const final=tr.menu==='final'||!available.length;
  const opening=tr.steps.length===0&&n.choices[0]&&!tr.menu;
  const other=tr.menu==='other';
  const spend=k=>srcButton(String(k),labAction(k)+'<span>'+gbp(model.cost[k])+'</span>','choice');
  const title=final?t('Go ahead with the trial or walk away?','启动试验，还是放弃？'):
    opening?t(`Read report A for ${gbp(model.cost[0])}?`,`花 ${gbp(model.cost[0])} 读报告 A 吗？`):
    available.length===1?t(`${labAction(available[0])} for ${gbp(model.cost[available[0]])}?`,`花 ${gbp(model.cost[available[0]])} ${labAction(available[0])}吗？`):
    t('What would you like to check next?','接下来，你想查什么？');
  const controls=final?
    srcButton('act',labAction('send')+'<span>'+gain(model.win)+' / '+gain(-model.loss)+'</span>','choice')+
    srcButton('stop',labAction('hold')+'<span>£0</span>','choice'):
    (opening?spend(0)+(available.length>1?srcButton('other',t('See my other options','看看其他查法'),'choice'):''):
      available.filter(k=>!other||k!==0).map(spend).join(''))+
    srcButton('decide',t('Decide now without spending more →','不再花钱，直接决定 →'),'plain');
  const facts=seen.map((v,k)=>v==='?'?'':line(k===2?t('Source','来源'):t('Report ','报告 ')+['A','B'][k],signalLabel(k,v))).join('');
  const help=final?t('You pay for the checks you’ve already made either way.','无论怎么选，花掉的调查费都不会退。'):
    seen[2]==='?'?t('A source check tells you whether the teams used the same observation. It won’t reveal either team’s conclusion.','核查只能告诉你两队用的是不是同一次观测。想知道各队的结论，还得读报告。'):
    seen[2]==='1'?t('Both reports cite the same observation.','两份报告引用的是同一次观测。'):
    t('The teams made independent observations.','两个团队各自做了独立观测。');
  return heading(title,'')+`<section class="box single">
    <div class="money"><small>${t('Remaining','剩余预算')}</small><b>${gbp(n.budget)}</b></div>
    <div class="reading">${facts||t('New random trial. Neither report has been opened.','这是一局随机试验，两份报告都还没打开。')}</div>
    <p>${opening?t('Read either report, check the source first or decide now.','你可以先读 A 或 B，也可以先查来源，或者直接做决定。'):help}</p>${controls}</section>`+
    maths(sourceMap(seen)+line(t('Chance of success','成功率'),prob2(n.good/n.mass))+
      line(t('Gain / loss','收益 / 损失'),gbp(model.win)+' / '+gbp(-model.loss))+
      line(t('Accuracy / prior chance of a shared source','报告准确率 / 读报告前的同源概率'),params.accuracy+'% / '+params.copy+'%')+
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
  else if(action==='ending2')sourcePage='ending2';
  else if(action==='ending3')sourcePage='ending3';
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
