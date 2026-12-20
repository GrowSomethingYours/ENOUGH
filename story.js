'use strict';
// A scene describes one question. No recommendations are built until the
// player has made a final decision. Undo snapshots share immutable solver nodes.
const button=(key,text,style='primary')=>`<button class="${style}" data-go="${key}">${text}</button>`;
const extra=(title,body,cls='')=>`<details class="${cls}"><summary>${title}</summary>${body}</details>`;
const maths=body=>extra(t('God mode · behind the numbers','上帝视角 · 查看依据'),body,'maths');
const scene=(step,title,sub,body)=>({step,title,sub,body});
const gain=x=>(x>0?'+':'')+gbp(x);
const big=x=>`<div class="figure">${x}</div>`;
function oddsBar(){
  const {n,m,done}=game;
  const stats=[[done?t('When you chose','决定时成功率'):t('Success chance','当前成功率'),prob2(n.good/n.mass),''],
    [t('Success','成功'),gain(m.win),'win'],[t('Failure','失败'),gbp(-m.loss),'loss']];
  return `<div class="bar">${stats.map(([l,v,c])=>`<div><small>${l}</small><b class="${c}">${v}</b></div>`).join('')}</div>`;
}
function intent(){
  const prior=prob2(game.root.good/game.root.mass);
  return scene(1,t('Would you send the probe?','你愿意派出探测器吗？'),
    t(`There’s a ${prior} chance the passage is open. A blockage would destroy the probe.`,
      `冰下通道有 ${prior} 的概率畅通。如果堵了，探测器就会损毁。`),
    `<small>${t('First instinct · unscored','第一直觉 · 不计分')}</small>
    <h2>${t('What’s your instinct?','凭直觉选一次')}</h2>
    <p>${t('You can investigate before making the real call. Staying at base pays £0.',
      '留在基地收益为 £0。正式决定前，你还有机会花钱调查。')}</p>
    ${button('bet-send',t('I’d send it','我倾向出发'),'choice')}
    ${button('bet-hold',t('I’d stay','我倾向留守'),'choice')}
    ${button('bet-look',t('Show me the surveys first →','先看看能做哪些调查 →'),'plain')}`);
}
// Forecast both possible readings from the current information set. Neither
// the hidden draw nor any branch's optimal decision is used by this view.
function forecasts(i){
  const {n,m}=game;
  return ['1','0'].map(signal=>{
    const rows=n.ids.map(j=>m.worlds[j]).filter(w=>w.signals[i]===signal);
    const mass=rows.reduce((s,w)=>s+w.weight,0);
    if(!mass)return '';
    const open=rows.reduce((s,w)=>s+(w.safe?w.weight:0),0);
    return '<span class="forecast">'+gate(signal)+' → '+prob2(open/mass)+'</span>';
  }).filter(Boolean).join(' ');
}
function surveyButtons(){
  const {m,n,log}=game;
  return tests().map(([symbol,label,help],i)=>{
    const used=log.find(e=>e.i===i);
    const desc=used?reading(i,used.signal):stage?help:
      (i===0?t(`${pct(observation(0,'1').good/game.root.good)} accurate`,`准确率 ${pct(observation(0,'1').good/game.root.good)}`):help)+'<br>'+forecasts(i);
    return `<button class="test ${used?'used':''}" data-go="${i}" ${n.choices[i]?'':'disabled'}>
      <span class="num">${symbol}</span><span>${label}<em>${desc}</em></span>
      <strong>${used?'✓':n.choices[i]?gbp(m.cost[i]):t('Over budget','超预算')}</strong></button>`;
  }).join('');
}
// The risk message uses only worlds compatible with what the player saw.
// In particular, two identical echoes always have identical hints.
function echoRisk(n,signal){
  const saysOpen=signal==='1';
  const misses=saysOpen?n.mass-n.good:n.good;
  const count=Math.round(100*misses/n.mass);
  return saysOpen
    ?t(`About ${count} in 100 “open” echoes hide a blocked route.`,
       `每 100 次声波报「畅通」，约有 ${count} 次通道其实是堵的。`)
    :t(`About ${count} in 100 “blocked” echoes hide an open route.`,
       `每 100 次声波报「封堵」，约有 ${count} 次通道其实是通的。`);
}
function investigate(){
  const {n,log,intent:first}=game;
  const latest=log.at(-1);
  const last=latest?tests()[latest.i][1]+' · '+reading(latest.i,latest.signal):'';
  const preset=first&&first!=='look'?t('First instinct · ','第一直觉 · ')+name(first):'';
  const title=latest?(stage&&latest.i!==2&&log.length===1?
    (latest.signal==='1'?t('One gate is open. Check the other?','一道门开了，还要查另一道吗？'):
      t('One gate is blocked. What now?','一道门堵了，你会怎么做？')):
    t('Would you send it now?','现在还要出发吗？')):
    stage?t('Which gate would you check first?','你会先查哪一道门？'):
    t('Would you pay for a clearer picture?','你愿意花钱再确认一下吗？');
  const sub=latest?last+'　·　'+t('Chance of passage','通行概率')+' '+prob2(latest.n.good/latest.n.mass)+' → '+prob2(n.good/n.mass):
    stage?t('Both gates must open. Each has an independent 50% chance. Every survey gives an exact answer.',
      '两道门都开才能通过。每道门各有 50% 的概率畅通，彼此独立。探孔会给出确定答案。'):
    t('A survey tells you more about the passage. It cannot open it. You can also decide without buying one.',
      '勘测能帮你判断通道是否畅通，无法疏通它。你也可以不买，直接决定。');
  const actions=`<div class="duo">${button('send',name('send'),'secondary')}${button('hold',name('hold'),'secondary')}</div>`;
  const more=surveyButtons();
  const noisy=latest&&!stage&&latest.i===0&&n.good>0&&n.good<n.mass;
  const note=t('You pay for surveys even if you stay.','即使留守，已花的勘测费也不退。');
  return scene((stage?1:2)+(latest?1:0),title,sub,
    `${preset&&!latest?`<small>${preset}</small>`:''}
    <div class="money"><b>${t('Survey budget left','剩余勘测费')}</b><b>${gbp(n.budget)}</b></div>
    ${!stage&&!latest?`<p>${t('Below each test, see your chance of passage if it reads open or blocked.',
      '下方箭头后的数字，是收到该读数后，通道真正畅通的概率。')}</p>`:''}
    ${noisy?`<p class="signal-risk">${echoRisk(n,latest.signal)}</p>`:''}
    ${latest?actions+(n.choices.some(Boolean)?more:extra(t('Review survey costs','查看已买与超预算的勘测'),more)):more+actions}
    <p class="note">${note}</p>`);
}
function otherWorld(){
  const {m,real,n}=game;
  return n.ids.find(id=>m.worlds[id].safe!==m.worlds[real].safe);
}
function cashAt(id){
  const {m,n,done}=game;
  return (done==='hold'?0:m.worlds[id].safe?m.win:-m.loss)-(m.budget-n.budget);
}
function firstMiss(){
  const history=[...game.log.map(e=>[e.n,e.i]),[game.n,game.done]];
  return history.find(([at,a])=>at.best!==score(a,at));
}
function grade(){
  return firstMiss()?t('A better move was available','有一步可以做得更好'):t('Optimal decisions','每一步都选得划算');
}
function verdict(){
  const {m,n,real,done}=game;
  const paid=m.budget-n.budget;
  const miss=firstMiss();
  const net=score(done,n)/n.mass-paid;
  return `<h3>${grade()}</h3>${line(t('This draw','本轮实际净收益'),gbp(cashAt(real)))}
    ${line(t('Average for your final choice, after fees','按最终选择，扣费后平均收益'),gbp(net))}
    ${miss?line(t('First missed move','第一次可以改善的选择'),name(miss[1])+' → '+name(miss[0].pick)):''}`;
}
function outcome(){
  const {m,real,done}=game;
  const open=m.worlds[real].safe;
  const label=done==='hold'?t('You stayed at base.','你留在了基地。'):
    open?t('The probe made it through.','探测器成功通过了！'):t('The probe hit a blockage.','探测器被困在冰下。');
  return scene(stage?3:4,stage?t('What happened on this trip?','这次探险结果怎样？'):t('Would you choose the same way again?','再来一次，还会这样选吗？'),label,
    `<small>${t('This trip · after fees','这一次 · 已扣除勘测费')}</small>${big(gain(cashAt(real)))}
    <p>${open?t('The route was open.','通道实际畅通。'):t('The route was blocked.','通道实际封堵。')}</p>
    ${stage?button('judge',t('Was my choice sound? →','看看当时这样选划不划算 →')):
      `<p class="puzzle">${t('Judge your whole plan using only the clues you had.','只看当时的线索，想想你整轮的选择。')}</p>
      ${button('predict-yes',t('Keep my plan','保留原来的选法'),'choice')}
      ${button('predict-no',t('I could do better','我觉得可以改进'),'choice')}
      ${button('judge',t('Show the reasoning','直接看判断依据'),'plain')}`}`);
}
function judgement(){
  const miss=firstMiss();
  const [at,a]=miss||[game.n,game.done];
  const gap=(at.best-score(a,at))/at.mass;
  const copy=miss?t(`At the first missed opportunity, choosing “${name(at.pick)}” instead of “${name(a)}” would earn ${gbp(gap)} more on average with the same information.`,
    `第一次可以改进的地方是把「${name(a)}」换成「${name(at.pick)}」。在当时的信息下，平均每次能多赚 ${gbp(gap)}。`):
    t('Each choice gave you the highest average return possible with the clues you had.',
      '每一步只看当时已知的线索。即使重复很多次，也没有别的选法能让你平均赚得更多。');
  const check=game.prediction==null?'':game.prediction===!miss?t('You called it. ','猜对了。'):t('A surprise. ','再想一想。');
  return scene(stage?3:4,t('Was it a good decision?','当时这样选，划算吗？'),
    t('Imagine facing the same clues many times. Judge the choice before seeing how the trip ends.',
      '想象你反复遇到同样的线索。先遮住结局，只看当时知道的事。'),
    `<small>${name(game.done)} · ${gain(cashAt(game.real))}</small><h2>${grade()}</h2><p>${check}${copy}</p>
    ${button(stage?'riddle':'mirror',stage?t('Solve the gate puzzle →','解开两道门的谜题 →'):
      otherWorld()==null?t('Check what the reading settled →','看看证据能确定什么 →'):t('Visit another possible world →','换一个可能的世界 →'))}`);
}
function mirror(){
  const {real,shown,done}=game;
  const fixed=otherWorld()==null;
  const here=shown===real;
  const sub=fixed?t('Every world that fits your readings agrees on the route. No opposite ending is possible.',
      '与你读数相符的世界，通道状态都一样。没有证据相同、结果相反的世界。'):
    t('Same readings. Same decision. Only the hidden route changes. This is an illustration, not a new draw.',
      '读数和你的选择都保留，只换一条同样符合证据的通道。这是情景对照，不会重新抽样。');
  return scene(5,fixed?t('Could the route have been different?','通道还有别的可能吗？'):
    t('What if the hidden route changed?','换个世界，结局会变吗？'),sub,
    `<small>${here?t('Original world','原来的世界'):t('Another possible world','另一个可能的世界')}</small>
    ${big(gain(cashAt(shown)))}<h2>${grade()}</h2>
    <p>${done==='hold'?t('You stayed, so the route cannot change your payout.','你选择留守，通道开不开都不影响这笔收入。'):
      t('The grade uses only the evidence you had.','评分始终只看做决定时的证据。')}</p>
    ${fixed?'':button('flip',here?t('Show the other world','再看另一个世界'):t('Compare with my draw','与原来那局对照'),'secondary')}
    ${button('lesson',t('Put a price on certainty →','给确定的答案定个价 →'))}`);
}


// The optional price puzzle uses the same solver as the debrief.
function priceHint(fee){
  const m=game.m;
  const cost=m.cost.slice();
  cost[cost.length-1]=fee;
  const trial=solve({...m,cost});
  const full=trial.choices.at(-1);
  if(!full)return t('The survey costs more than your entire budget.','这笔报价超过了全部预算。');
  if(full.score===trial.best)return t('Solved. Buying certainty first is now one of the best choices.',
    '解开了。现在一开局就买确定答案，至少和其他方案一样划算。');
  return t('Still too expensive. Try a lower quote.','这个报价还是太贵，试着往下降。');
}
function gateRiddle(){
  const p=prob2(observation(0,'1').mass/game.root.mass);
  return scene(3,t('How often can you skip B?','多少次可以省下查 B 的钱？'),
    t(`Imagine 100 trips. Check A first every time. It opens ${p} of the time. Both gates must open.`,
    `假设有 100 次探险，每次都先查 A。它有 ${p} 的概率畅通。必须两道门都开才能通过。`),
    `<h2>${t('A plan for 100 trips','计划 100 次探险')}</h2>
    <p>${t('Skip B only when A alone proves the journey is blocked. How many checks of B would you expect to save?',
    '只有当 A 的结果已经证明整条路走不通时，才不查 B。平均能省下多少次？')}</p>
    ${[0,50,100].map(v=>button('avoid'+v,v+t(' checks',' 次'),'choice')).join('')}
    ${button('lesson',t('Show why','直接看原因'),'plain')}`);
}
function gateAnswer(){
  const saved=100*(game.root.mass-observation(0,'1').mass)/game.root.mass;
  const label=game.saving==null?'':game.saving===saved?t('Correct. ','猜对了。'):t('Look at the blocked trips. ','看 A 封堵的那些情况。');
  return `<p class="solve">${label}${t(`A blocks ${saved} trips out of 100 on average. Checking B on those trips cannot change the outcome.`,
    `平均每 100 次中有 ${saved} 次 A 封堵。这些时候，再查 B 也改变不了结果。`)}</p>`;
}
function pricing(){
  const {m,quote,root}=game;
  const paired=stage&&root.choices[0]?.oneGain===0&&root.choices[1]?.oneGain===0&&root.best>root.stop;
  const title=stage?(paired?t('Why do two clues work together?','两条单独没用的线索，为何合起来有用？'):
    t('When is a joint survey worth it?','联合勘测什么时候划算？')):
    t('What would you pay for certainty?','确定的答案，值多少钱？');
  const sub=stage?(paired?t('One open gate still leaves a coin flip. If it is blocked, you can save the cost of checking the other.',
      '一道门开了，另一道仍只有一半概率畅通。第一道若堵住，就能省下查另一道的钱。'):
      t('Compare a joint survey with checking gates one at a time.','比较一次查完和逐个探孔。')):
    t('Try lowering the bore price until drilling first makes sense. Your round stays on record.',
      '把钻孔的价格调低，找一个开局直接钻孔也划算的报价。原来的分数保留。');
  const prompt=stage?t('Can you price both gates low enough to buy them together?','把联合勘测调到多少钱，才值得一次查完？'):
    t('Bore price','钻孔报价');
  return scene(stage?3:6,title,sub,`${stage?gateAnswer():''}<div class="lab"><label for="fee">${prompt}</label>
    ${big(`<output id="quote">${gbp(quote)}</output>`)}
    <input type="range" min="0" max="${Math.max(1,m.budget,m.cost.at(-1))}" step="1" value="${quote}" id="fee">
    <p id="hint" aria-live="polite">${priceHint(quote)}</p></div>
    ${button('next',stage?t('Open the field archive →','打开第三幕 · 野外档案 →'):t('Enter the rift →','进入第二幕 · 裂谷 →'))}
    ${button('practice',t('Retry this round at the new price','按新报价重试这局 · 不重抽'),'plain')}`);
}
function drawNotice(){
  if(game.log.length||game.done)return '';
  const label=game.practice?t('Same round','沿用原局'):t('Random start','随机开局');
  const text=game.practice?t('Only the price changed. The route and readings are the same.',
      '只改报价，通道和读数都和上次相同。'):
    t('The route and readings are already drawn. Going back keeps them. A new round can be different.',
      '通道和读数已随机抽好。退回上一步不会变，重新开局可能不同。');
  return `<div class="draw-note"><b>${label}</b><span>${text}</span></div>`;
}
function iceView(){
  const screens={intent,survey:investigate,reading:investigate,outcome,judge:judgement,mirror,riddle:gateRiddle,lesson:pricing};
  const view=screens[game.scene]();
  const info=`<p>${oddsText()}</p>${stage?'':line(t('Echo accuracy','声波准确率'),echoAccuracy())}
    <p>${t('The goal is the highest average return after fees across many trips. A survey is paid for even if you stay.',
           '目标是让多次探险扣除勘测费后的平均收益最高。即便留守，也要支付已买的勘测费。')}</p>`;
  const review=game.done?verdict()+lesson():'';
  const quote=game.scene==='lesson'?`<h3>${t('At your new price','按新报价')}</h3><div id="estimate">${priceLab(game.quote)}</div>`:'';
  const visual=`<div class="frame">${sectionArt()}${oddsBar()}</div>`;
  return heading(view.step,view.title,view.sub)+drawNotice()+`<div class="grid mission">${visual}
    <section class="box">${view.body}</section>${game.log.length?missionTrail():''}</div>`+maths(info+review+quote)+sandbox();
}


const standardCase=p=>Object.keys(pilot).every(k=>p[k]===pilot[k]);
function stepsTitle(tr){
  const last=tr.steps.at(-1);
  if(!last)return t(`How would you spend ${gbp(tr.model.budget)}?`,`你会怎么花这 ${gbp(tr.model.budget)}？`);
  const label=signalLabel(last.k,tr.seen[last.k]);
  return t(`${label}. What would you do next?`,`${label}。你下一步怎么做？`);
}
// The reference route is computed at a sufficient budget. We invite a
// prediction before revealing which purchase fails at a pound less.
let guess=null;
function missingPound(){
  const {reference,model}=analyse(pilot);
  const chips=reference.steps.map(({k,signal})=>`<div class="token">${labAction(k)}
    <b>${gbp(model.cost[k])}</b><small>${signalLabel(k,signal)}</small></div>`).join('');
  const options=reference.steps.map(({k})=>button('guess'+k,labAction(k),'choice')).join('');
  return heading(4,t('Where does the last pound matter?','少了 £1，哪一步会卡住？'),
    t('This path fits £130. Keep the same order and readings. Which purchase fails at £129?',
      '这条路线刚好花掉 £130。保持顺序和读数不变，预算降到 £129 后，哪一步付不起了？'))+
    `<div class="grid challenge"><div class="answerHead"><small>${t('One possible route','一条可能的路径')}</small>
    ${chips}</div><div class="box"><h2>${t('Pick the blocked step','选出付不起的那一步')}</h2>
    ${options}${srcButton('lab',t('Skip to the tree','跳过，查看决策树'))}</div></div>`+
    maths(t('The limit applies to the whole route, even if some trips end earlier.',
    '预算要能支付整条路径的费用，即使有些调查会提前结束。'));
}
function puzzleAnswer(){
  if(guess==null)return '';
  const result=analyse({...pilot,budget:pilot.budget-1});
  const stop=result.reference.steps.find(s=>s.blocked);
  const right=guess===stop.k;
  return `<div class="recap"><small>${t('Your £129 prediction','你的 £129 预测')} · ${labAction(guess)}</small><br><b>${right?t('Solved. ','答对了。'):t('Check the balance. ','再看余额。')}
    ${labAction(stop.k)} · ${gbp(result.model.cost[stop.k])}</b>
    <p>${t(`After A and the audit, only ${gbp(stop.left)} remains. Skip the audit and B fits again. Try restoring £1 below.`,
    `买 A 再核查后，只剩 ${gbp(stop.left)}。跳过核查，就又买得起 B 了。试着把 £1 加回来。`)}</p></div>`;
}
function sourceScreen(){
  const view={desk,reveal:deskResult,trip:tripView,lab:labView,puzzle:missingPound}[sourcePage]();
  const links=sourcePage==='trip'&&!expedition.done?srcButton('lab',t('End round & explore tree','结束本轮，查看决策树')):
    sourcePage==='lab'&&commitment?srcButton('review',t('Review original choice','回看原题选择')):'';
  return view+`<footer>${srcButton('reset',t('Restart the case','回到原题'))}${links}</footer>`;
}
function heading(step,title,sub){
  const total=[6,3,4][stage];
  const mode=stage===2?'':game.practice?t(' · Same draw',' · 原抽样'):game.previewed?t(' · Plan previewed',' · 已预览'):game.custom?t(' · Custom',' · 自定'):'';
  return `<div class="intro"><div class="progress"><div class="tag">
    ${t(`Act 0${stage+1} · Question ${step} / ${total}`,`第 ${stage+1} 幕 · 第 ${step} / ${total} 问`)}${mode}</div>
    <span class="ticks" aria-hidden="true">${Array.from({length:total},(_,i)=>`<i class="${i<step?'lit':''}"></i>`).join('')}</span>
    ${past.length?button('back',t('← Back','← 上一步'),'return'):''}</div>
    <h1 tabindex="-1">${title}</h1><p>${sub}</p></div>`;
}
const past=[];
function remember(){
  // Arrays of readings are mutable. Copy them but keep the original draw,
  // so going back cannot turn a disappointing reading into a fresh roll.
  const round={...game,log:game.log.slice()};
  const trip=expedition&&{...expedition,seen:expedition.seen.slice(),steps:expedition.steps.slice()};
  past.push({stage,game:round,sourcePage,commitment,lens,expedition:trip,terms:{...terms},personalTitle,guess});
  if(past.length>80)past.shift();
}
function restore(){
  if(!past.length)return;
  ({stage,game,sourcePage,commitment,lens,expedition,terms,personalTitle,guess}=past.pop());
}
function drawUI(){
  document.documentElement.lang=zh?'zh':'en';
  const header=`<header><span class="logo">ENOUGH<i>.</i></span>
  <nav>${[t('01 / Ice','01 冰下'),t('02 / Rift','02 裂谷'),t('03 / Source','03 来源')].map((x,i)=>`<button data-go="m${i}" class="${stage===i?'active':''}" aria-pressed="${i===stage}">${x}</button>`).join('')}</nav>
  <button class="lang" data-go="lang">${zh?'EN':'中文'}</button></header>`;
  if(stage===2){
    $('#app').innerHTML=header+sourceScreen();
    if(sourcePage==='lab')bindLab();
    return;
  }
  $('#app').innerHTML=header+iceView()+
    `<footer>${t('Fictional expedition · Aim for the highest average return after fees','虚构探险 · 目标是扣费后平均收益最高')}
     ${button('reset',t('New random round · reset prices ↻','随机开新局 · 恢复原价 ↻'),'plain')}</footer>`;
  bindSettings();
  if(game.scene==='lesson')$('#fee').oninput=e=>{
    game.quote=e.target.valueAsNumber;
    $('#quote').textContent=gbp(game.quote);
    $('#hint').textContent=priceHint(game.quote);
    $('#estimate').innerHTML=priceLab(game.quote);
  };
}
function renderStep(){
  drawUI();
  $('h1').focus({preventScroll:true});
  window.scrollTo(0,0);
}
function advance(cmd){
  if(cmd==='back')return restore();
  if(cmd==='lang'){zh=!zh;return;}
  if(cmd==='m'+stage)return;
  if(cmd.startsWith('src-see'))return sourceCommand(cmd.slice(4));
  if(cmd==='flip'){
    game.shown=game.shown===game.real?otherWorld():game.real;
    return;
  }
  remember();
  if(cmd.startsWith('guess')){
    guess=Number(cmd.slice(5));
    terms={...pilot,budget:pilot.budget-1};
    sourcePage='lab';
  }else if(stage===2&&cmd.startsWith('src-')){
    guess=null;
    sourceCommand(cmd.slice(4));
  }else if(cmd==='practice')start(stage,game.quote,game.real,game.m);
  else if(cmd==='reset')start(stage);
  else if(cmd==='next'){if(stage===1)stage=2;else start(1);}
  else if(/^m[012]$/.test(cmd)){if(cmd==='m2')stage=2;else start(Number(cmd[1]));}
  else if(cmd.startsWith('bet-')){
    game.intent=cmd.slice(4);
    game.scene='survey';
  }else if(cmd.startsWith('predict-')){
    game.prediction=cmd==='predict-yes';
    game.scene='judge';
  }else if(cmd.startsWith('avoid')){
    game.saving=Number(cmd.slice(5));
    game.scene='lesson';
  }else if(['judge','mirror','riddle','lesson'].includes(cmd)){
    game.scene=cmd;
    game.shown=cmd==='mirror'?(otherWorld()??game.real):game.real;
  }else act(/^\d$/.test(cmd)?Number(cmd):cmd);
}
$('#app').addEventListener('click',e=>{
  const cmd=e.target.closest('[data-go]')?.dataset.go;
  if(!cmd||cmd==='inspect'||cmd==='defaults'||cmd==='m'+stage)return;
  if(cmd.startsWith('src-see')||cmd==='flip'){
    advance(cmd);
    drawUI();
    $('#app [data-go="'+cmd+'"]').focus({preventScroll:true});
    return;
  }
  const reopen=cmd==='lang'&&$('.tools')?.open;
  advance(cmd);
  renderStep();
  if(reopen)$('.tools').open=true;

});
start(0);
drawUI();
