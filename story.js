'use strict';
// A scene describes one question. No recommendations are built until the
// player has made a final decision. Undo snapshots share immutable solver nodes.
const button=(key,text,style='primary')=>`<button class="${style}" data-go="${key}">${text}</button>`;
const extra=(title,body,cls='')=>`<details class="${cls}"><summary>${title}</summary>${body}</details>`;
const maths=body=>extra(t('See the calculations','看看背后的计算'),body,'maths');
const scene=(title,sub,body)=>({title,sub,body});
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
  return scene(t('What’s your first instinct?','你的第一反应是什么？'),
    t(`There’s a ${prior} chance the passage is open. A blockage would destroy the probe.`,
      `冰下通道有 ${prior} 的概率畅通。如果堵了，探测器就会损毁。`),
    `<small>${t('First instinct · unscored','第一直觉 · 不计分')}</small>

    <p>${t('Aim for the highest average profit over many trips. Staying pays £0. Every choice below takes you to the surveys before you commit.',
      '想象你要反复执行任务，目标是平均每次赚得最多。留守得 £0。选哪一项都能先看勘测方案，之后再正式决定。')}</p>
    ${button('bet-send',t('I’d send it','我倾向出发'),'choice')}
    ${button('bet-hold',t('I’d stay','我倾向留守'),'choice')}
    ${button('bet-look',t('Show me the surveys first','我想先看勘测方案'),'choice')}`);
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
    const method=i===0?t('Send a sound pulse through the ice. Similar echoes can make a blockage sound like an open route, or vice versa.',
      '从冰面发出声波，听回声判断通道是否畅通。两种情况的回声有时很像，可能听错。'):
      t('Drill through the ice to inspect the passage directly. In this game the result is certain.',
      '钻穿冰层，直接查看通道。游戏中，钻孔一定能看清。');
    const desc=used?reading(i,used.signal):stage?help:
      method+'<br>'+(i===0?t(`${pct(observation(0,'1').good/game.root.good)} accurate`,`准确率 ${pct(observation(0,'1').good/game.root.good)}`):help)+'<br>'+forecasts(i);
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
  const last=latest?name(latest.i)+' · '+(stage?reading(latest.i,latest.signal):gate(latest.signal)):'';
  const preset=first&&first!=='look'?t('First instinct · ','第一直觉 · ')+name(first):'';
  const title=latest?t('What would you do next?','你下一步怎么做？'):
    stage?t('How will you approach the rift?','面对这道裂谷，你打算怎么做？'):
    t('Would you pay for a clearer picture?','你愿意花钱再确认一下吗？');
  const sub=latest?last+'　·　'+t('Chance of passage','通行概率')+' '+prob2(latest.n.good/latest.n.mass)+' → '+prob2(n.good/n.mass):
    stage?t('Both gates must open. Each has an independent 50% chance. Every survey gives an exact answer.',
      '两道门都开才能通过。每道门各有 50% 的概率畅通，彼此独立。探孔会给出确定答案。'):
    t('A survey tells you more about the passage. It cannot open it. You can also decide without buying one.',
      '勘测能帮你判断通道是否畅通，无法疏通它。你也可以不买，直接决定。');
  const decision=latest?t('Decide using your readings','根据已有读数做决定'):
    t('Or skip all surveys and decide now','或者，不做任何勘测，直接决定');
  const actions=`<div class="decision-label" id="decision-label">${decision}</div>
    <div class="duo" role="group" aria-labelledby="decision-label">${button('send',name('send'),'secondary')}${button('hold',name('hold'),'secondary')}</div>`;
  const more=surveyButtons();
  const noisy=latest&&!stage&&latest.i===0&&n.good>0&&n.good<n.mass;
  const note=t('You pay for surveys even if you stay.','即使留守，已花的勘测费也不退。');
  return scene(title,sub,
    `${latest?`<div class="reading"><small>${t('Just received','刚收到的读数')} · ${gbp(game.m.cost[latest.i])}</small>
      <strong>${last}</strong>${noisy?`<span class="signal-risk">${echoRisk(n,latest.signal)}</span>`:t('This reading is exact.','这项读数完全可靠。')}</div>`:''}
    ${preset&&!latest?`<small>${preset}</small>`:''}
    <div class="money"><b>${t('Survey budget left','剩余勘测费')}</b><b>${gbp(n.budget)}</b></div>
    ${!latest&&n.choices.some(Boolean)?`<strong class="survey-label">${t('Choose a survey to get a reading first','想先看读数？点选一项勘测')}</strong>`:''}
    ${!stage&&!latest?`<p>${t('After each possible reading, the arrow shows the chance the route really is open.',
      '箭头后是收到对应读数后，通道真正畅通的概率。')}</p>`:''}
    ${latest&&!n.choices.some(Boolean)?actions+extra(t('Review survey costs','查看已买与超预算的勘测'),more):more+actions}
    <p class="note">${note}</p>`);
}
function otherWorld(){
  const {m,real,n}=game;
  return n.ids.find(id=>m.worlds[id].safe!==m.worlds[real].safe);
}
// A realised payout is distinct from the strategy's expected value.
function payoff(m,id,action,paid=0){
  return (action==='hold'?0:m.worlds[id].safe?m.win:-m.loss)-paid;
}
function cashAt(id){
  const {m,n,done}=game;
  return payoff(m,id,done,m.budget-n.budget);
}
function receiptFor(id){
  const {m,done,log,n}=game;
  const status=m.worlds[id].safe?t('Route open','实际畅通'):t('Route blocked','实际封堵');
  const fees=log.map(({i})=>line(name(i),gbp(-m.cost[i]))).join('');
  return `<div class="ledger">${line(status+' · '+name(done),gain(payoff(m,id,done)))}
    ${fees||line(t('No surveys','未买勘测'),gbp(0))}
    <small>${t('Net result','本次净收益')}</small>${big(gain(cashAt(id)))}</div>`;
}
// Unbought readings are illustrative only. They never enter the player's log.
function alternatives(){
  const {m,shown}=game;
  const row=(title,fee)=>`<tr><th scope="row">${title}</th>${fee>m.budget?
    `<td colspan="2">${t('Over budget','超预算')}</td>`:
    ['send','hold'].map(a=>`<td>${gain(payoff(m,shown,a,fee))}</td>`).join('')}</tr>`;
  return `<section class="compare">
    <strong>${t('Same route, different choice?','通道状况不变，换个选法呢？')}</strong>
    <p class="note">${t('Rewind to the start. Try one survey or none. These are possible payouts after fees for this route alone.',
      '回到开局，只买一项勘测或都不买。下面是这条路线扣费后的结果，换条路线就可能不同。')}</p>
    <table><thead><tr><th>${t('Reading','读数')}</th><th>${t('Send','出发')}</th><th>${t('Stay','留守')}</th></tr></thead>
    <tbody>${row(t('No survey','不勘测'),0)}
    ${m.cost.map((fee,i)=>row((i?t('Drill','钻孔'):t('Echo','声波'))+' · '+gate(m.worlds[shown].signals[i])+'<br>'+gbp(fee),fee)).join('')}
    </tbody></table>

  </section>`;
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
  return scene(stage?t('What happened on this trip?','这次探险结果怎样？'):t('Would you choose the same way again?','再来一次，还会这样选吗？'),label,
    `<small>${t('This trip · after fees','这一次 · 已扣除勘测费')}</small>${receiptFor(real)}
    <p>${open?t('The route was open.','通道实际畅通。'):t('The route was blocked.','通道实际封堵。')}</p>
    ${stage?button('judge',t('Was my choice sound? →','看看当时这样选划不划算 →')):
      `<p class="puzzle">${t('Judge your whole plan using only the clues you had.','只看当时的线索，想想你整轮的选择。')}</p>
      ${button('predict-yes',t('Keep my plan','保留原来的选法'),'choice')}
      ${button('predict-no',t('I could do better','我觉得可以改进'),'choice')}
      ${button('judge',t('Show the reasoning','直接看判断依据'),'plain')}`}`);
}
function oppositeQuestion(){
  return game.m.worlds[game.real].safe?
    t('What if the passage had been blocked?','假如通道其实堵了呢？'):
    t('What if the passage had been open?','假如通道其实是通的呢？');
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
  return scene(t('Was it a good decision?','当时这样选，划算吗？'),
    t('Imagine facing the same clues many times. Judge the choice before seeing how the trip ends.',
      '想象你反复遇到同样的线索。先遮住结局，只看当时知道的事。'),
    `<small>${name(game.done)} · ${gain(cashAt(game.real))}</small><h2>${grade()}</h2><p>${check}${copy}</p>
    ${button(stage?'riddle':'mirror',stage?t('Solve the gate puzzle →','解开两道门的谜题 →'):
      otherWorld()==null?t('Check what the reading settled →','看看证据能确定什么 →'):oppositeQuestion()+' →')}`);
}
function mirror(){
  const {real,shown,done}=game;
  const fixed=otherWorld()==null;
  const here=shown===real;
  const sub=fixed?t('Drilling confirmed the route. You can still compare different choices below.',
      '钻孔已经查明了通道状况。你还可以在下表中试试其他选择。'):
    t('Keep your decision and any readings. Compare an open passage with a blocked one without drawing again.',
      '保留你的选择和已有读数，对比通道畅通和封堵时的结局。这里不会重新抽样。');
  return scene(fixed?t('What did the bore confirm?','钻孔证实了什么？'):
    here?t('What happened on your trip?','你这次探险的结果如何？'):oppositeQuestion(),sub,
    `<small>${here?t('Your original result','原来的结局'):t('What if','假设的结局')}</small>
    ${receiptFor(shown)}<h2>${grade()}</h2>
    <p>${done==='hold'?t('You stayed, so the route cannot change your payout.','你选择留守，通道开不开都不影响这笔收入。'):
      t('The outcome can change. Your score stays the same because you had the same clues.','即使结局改变，评分也不变。因为你当时看到的线索完全一样。')}</p>
    ${here?'':line(t('Your original result','你原来的净收益'),gain(cashAt(real)))}

    ${button('same',t('Try a different choice · practice','换个选法 · 练习不计分'),'plain')}
    ${fixed?'':button('flip',here?oppositeQuestion():t('Return to my original result','回到我原来的结局'),'secondary')}
`);
}


// The optional price puzzle uses the same solver as the debrief.
// Compare first moves with optimal follow-up, always from the opening budget.
function priceHint(fee,trial=quoteRoot(fee)){
  const full=trial.choices.at(-1);
  if(!full)return t('Over budget. Lower the quote to try again.','超出开局预算。把报价往左调低一点。');
  const other=Math.max(trial.stop,...trial.choices.slice(0,-1).map(c=>c?.score??-Infinity));
  const delta=full.score-other;
  const gap=gbp(Math.abs(delta)/trial.mass);
  const plan=stage?t('checking both together','一次查完'):t('drilling first','先钻孔');
  if(delta<0)return t(`At this price, ${plan} earns ${gap} less per trip. Try a lower price.`,
    `这个价${plan}，平均每次少赚 ${gap}。往左拖，试试更低的价格。`);
  const next=fee<game.m.budget?quoteRoot(fee+1):null;
  const higher=next&&next.choices.at(-1).score===next.best;
  return higher?t(`At this price, ${plan} pays. Slide right to see how high you can go.`,
    `这个价${plan}划算。往右拖，看看贵到多少就不划算了。`):
    t('You found the highest whole-pound price that still works within budget.','找到了，这是预算内仍划算的最高整镑报价。');
}
function priceReason(){
  const n=game.root;
  if(stage){
    const blocked=prob2(1-observation(0,'1').mass/n.mass);
    return t(`If you check A first and it is blocked (${blocked} of trips), you can skip B. A joint survey charges for both every time, so its price has to be low enough to beat that saving.`,
      `先查 A，遇到封堵（约 ${blocked} 的情况）就能省下查 B 的钱。联合勘测每次都要付两道门的钱，报价得足够低才划算。`);
  }
  const value=gbp(n.cap/n.mass);
  return t(`Drilling tells you the answer in advance. Compared with no survey, that’s worth at most ${value} on average. Above that price, walk away. A cheaper echo can push the price worth paying even lower.`,
    `钻孔能让你提前知道答案。跟不查相比，这个答案平均最多值 ${value}。报价比这贵，就不值得了。还有更便宜的声波可选，钻孔可能得再降价才轮得到它。`);
}
function comparison(n){
  const rows=[[name('send'),n.send],[name('hold'),0],
    ...n.choices.map((c,i)=>[name(i),c?.score])];
  const scale=Math.max(1,...rows.map(([,v])=>Math.abs(v??0)));
  return rows.map(([label,v])=>{
    const best=v===n.best;
    const amount=v==null?t('Over budget','超预算'):gain(v/n.mass);
    return `<div class="option ${best?'leader':''}">
      ${line(label+(best?t(' · Best',' · 最高'):''),amount)}
      <div class="track" aria-hidden="true"><i class="${v<0?'lossbar':''}" style="width:${100*Math.abs(v??0)/scale}%"></i></div>
    </div>`;
  }).join('');
}
function bindQuote(){
  const slider=$('#fee');
  function update(){
    const fee=game.quote=Number(slider.value);
    const trial=quoteRoot(fee);
    $('#quote').textContent=gbp(fee);
    $('#hint').textContent=priceHint(fee,trial);
    $('#compare').innerHTML=comparison(trial);
    $('#estimate').innerHTML=priceLab(fee,trial);
  }
  slider.oninput=update;
  for(const b of document.querySelectorAll('[data-quote]')){
    b.onclick=()=>{
      slider.value=Number(slider.value)+Number(b.dataset.quote);
      update();
    };
  }
}

function gateRiddle(){
  const p=prob2(observation(0,'1').mass/game.root.mass);
  return scene(t('How often can you skip B?','多少次可以省下查 B 的钱？'),
    t(`Imagine 100 trips. Check A first every time. It opens ${p} of the time. Both gates must open.`,
    `假设有 100 次探险，每次都先查 A。它有 ${p} 的概率畅通。必须两道门都开才能通过。`),
    `<h2>${t('A plan for 100 trips','计划 100 次探险')}</h2>
    <p>${t('You want to know whether the whole route is open. On how many trips would A alone settle that question, on average?',
    '你要判断整条路能不能走通。平均有多少次，只看 A 的读数就能确定答案？')}</p>
    ${[0,50,100].map(v=>button('avoid'+v,v+t(' checks',' 次'),'choice')).join('')}
    ${button('explain',t('Show why','直接看原因'),'plain')}`);
}
function gateAnswer(){
  const saved=100*(game.root.mass-observation(0,'1').mass)/game.root.mass;
  const label=game.saving==null?'':game.saving===saved?t('Correct. ','猜对了。'):t('Look at the blocked trips. ','看 A 封堵的那些情况。');
  return `<p class="solve">${label}${t(`A blocks ${saved} trips out of 100 on average. Checking B on those trips cannot change the outcome.`,
    `平均每 100 次中有 ${saved} 次 A 封堵。这些时候，再查 B 也改变不了结果。`)}</p>`;
}
function gateDebrief(){
  return scene(t('When is one reading enough?','什么时候只查一道门就够了？'),'',
    `<section class="box single">${gateAnswer()}

    ${button('lesson',t('Try a joint survey price →','试试联合勘测的报价 →'))}</section>`);
}
function pricing(){
  const {m,quote}=game;
  const label=stage?t('Joint survey','联合勘测'):t('Ice bore','钻孔');
  const task=stage?t('Slide the price. When would you check both gates at once?','拖动滑杆，联合勘测降到多少钱你会改主意？'):
    t('Slide the price. When would you drill first?','拖动滑杆，钻孔降到多少钱你会改主意？');
  return scene(task,t('Optional challenge. You can go straight to the next act.','可选挑战。想跳过，直接进入下一幕就好。'),`<section class="box single offer">
    <label for="fee">${label} · ${t('Opening budget','开局预算')} ${gbp(m.budget)}</label>
    ${big(`<output id="quote">${gbp(quote)}</output>`)}
    <input type="range" min="0" max="${Math.max(1,m.budget,m.cost.at(-1))}" step="1" value="${quote}" id="fee">
    <p id="hint" aria-live="polite">${priceHint(quote)}</p>
    <p class="why">${priceReason()}</p>
    ${button('next',stage?t('Start Act 3 →','进入第三幕 · 来源 →'):t('Enter the rift →','进入第二幕 · 裂谷 →'))}
    ${button('practice',t('Try this price on the original route · practice','按新报价重玩原路线 · 练习不计分'),'plain')}
  </section>`);
}
function priceDetails(){
  const trial=quoteRoot(game.quote);
  return `<div class="fineTune">${[-1000,-1,1,1000].map(d=>`<button data-quote="${d}">${gain(d)}</button>`).join('')}</div>
    <p>${t('Use the full starting budget. Each row shows average net profit for a first move with the best follow-up. The original round stays unchanged.',
      '试价使用完整开局预算，不改原局。下表比较每种开局选择的平均净收益，假设后续每一步都选最划算的做法。')}</p>
    <div id="compare">${comparison(trial)}</div><div id="estimate">${priceLab(game.quote,trial)}</div>`;
}

function drawNotice(){
  if(game.log.length||game.done)return '';
  if(game.featured&&!game.returned)return caseNote();
  const label=game.practice||game.returned?t('Same round','沿用原局'):t('Random start','随机开局');
  const text=game.returned?t('You have seen this result. Practise here or start a fresh round.','你已看过结局。可在这里练习，或随机开新局。'):game.replay?t('Same route, readings and prices. Try a different choice.','这条路线、读数和报价都不变。试试另一种选择。'):game.practice?t('Only the price changed. The route and readings are the same.',
      '只改报价，通道和读数都和上次相同。'):
    t('The route and readings are already drawn. Going back keeps them. A new round can be different.',
      '通道和读数已随机抽好。退回上一步不会变，重新开局可能不同。');
  return `<div class="draw-note"><b>${label}</b><span>${text}</span></div>`;
}
function iceView(){
  const special={forecast:predictPassage,impact:iceImpact,account:iceAccount,
    order:chooseOrder,gateImpact,gateBill}[game.scene];
  if(special)return special();
  const screens={intent,survey:investigate,reading:investigate,outcome,judge:judgement,mirror,riddle:gateRiddle,explain:gateDebrief,lesson:pricing};
  const view=screens[game.scene]();
  const info=`<p>${oddsText()}</p>${stage?'':line(t('Echo accuracy','声波准确率'),echoAccuracy())}
    <p>${t('The goal is the highest average return after fees across many trips. A survey is paid for even if you stay.',
           '目标是让多次探险扣除勘测费后的平均收益最高。即便留守，也要支付已买的勘测费。')}</p>`;
  const review=game.done?verdict()+lesson()+(game.log.length?missionTrail():''):'';
  if(game.scene==='lesson'||game.scene==='explain'){
    const details=game.scene==='lesson'?priceDetails():'';
    return heading(view.title,view.sub)+view.body+maths(details+info+review);
  }
  if(['judge','riddle'].includes(game.scene)){
    return heading(view.title,view.sub)+`<section class="box single">${view.body}</section>`+maths(info+review);
  }
  const visual=`<div class="frame">${sectionArt()}${oddsBar()}</div>`;
  return heading(view.title,view.sub)+drawNotice()+`<div class="grid mission">${visual}
    <section class="box">${view.body}</section>${game.scene==='mirror'?
    button('lesson',t('What if drilling were cheaper? →','如果钻孔能便宜一点呢？ →'),'primary quoteNext'):game.log.length&&!game.done?missionTrail():''}</div>`+maths((game.scene==='mirror'?alternatives():'')+info+review)+sandbox();
}


const standardCase=p=>Object.keys(pilot).every(k=>p[k]===pilot[k]);
// The reference route is computed at a sufficient budget. We invite a
// prediction before revealing which purchase fails at a pound less.
let guess=null;
function missingPound(){
  const {reference,model}=analyse(pilot);
  const chips=reference.steps.map(({k,signal})=>`<div class="token">${labAction(k)}
    <b>${gbp(model.cost[k])}</b><small>${signalLabel(k,signal)}</small></div>`).join('');
  const options=reference.steps.map(({k})=>button('guess'+k,labAction(k),'choice')).join('');
  return heading(t('Where does the last pound matter?','少了 £1，哪一步会卡住？'),
    t('This path fits £130. Keep the same order and readings. Which purchase fails at £129?',
      '这条路线刚好花掉 £130。保持顺序和读数不变，预算降到 £129 后，哪一步付不起了？'))+
    `<div class="grid challenge"><div class="answerHead"><small>${t('One possible route','一条可能的路径')}</small>
    ${chips}</div><div class="box"><h2>${t('Pick the blocked step','选出付不起的那一步')}</h2>
    ${options}${srcButton('ending',t('Skip to the ending','跳过挑战，查看结尾'))}</div></div>`+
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
    <p>${t(`After A and the audit, only ${gbp(stop.left)} remains. Skip the audit and B fits again. Try changing the budget below.`,
    `买 A 再核查后，只剩 ${gbp(stop.left)}。跳过核查，就又买得起 B 了。试着改变下方预算。`)}</p></div>`;
}
function budgetReveal(){
  return heading(t('What changed at £129?','预算少了 £1，发生了什么？'),'')+puzzleAnswer()+
    treeFrame()+`<div class="wrapup">${line(t('Average profit at this budget','这个预算下每局平均净收益'),'<span id="net"></span>')}
    ${srcButton('ending',t('Finish the story →','看看三幕的结尾 →'),'primary')}</div>`;
}
function bindBudgetReveal(){
  const tree=bindTree(budget=>{
    terms={...pilot,budget};
    tree.show(analyse(terms));
  });
  tree.show(analyse(terms));
}
function ending(){
  const lines=[
    [t('Ice','冰下'),t('Certainty has a price. Sometimes a rough reading is enough.','确定性有价格。有时，一条不完美的线索就够了。')],
    [t('Rift','裂谷'),t('Order can save money. Start with a check that could let you stop.','顺序能省钱。先查那个可能让你停手的问题。')],
    [t('Source','来源'),t('Count sources, not reports. Before paying for more evidence, check that it is new.','数来源，不数报告。买第二份证据之前，先确认它真的是第二份。')]
  ];
  return heading(t('How much was enough?','知道多少，才算够？'),'')+
    `<section class="box single ending">${lines.map(([a,b],i)=>`<p><small>0${i+1} · ${a}</small>${b}</p>`).join('')}
      <h2>${t('The last time you made a decision, did you count reports or sources?','你上一次做决定，数的是报告，还是来源？')}</h2>
      ${srcButton('lab',t('Optional · try the lab →','可选 · 进入实验室 →'),'secondary')}
      ${srcButton('restart',t('Start again','从头再玩'),'plain')}</section>`;
}


function sourceScreen(){
  const view={intro:sourceIntro,desk,trace:traceSource,merge:mergeSource,reveal:deskResult,trip:tripView,lab:labView,puzzle:missingPound,budget:budgetReveal,ending}[sourcePage]();
  if(['intro','trip','ending','budget','trace','merge'].includes(sourcePage))return view;
  const links=sourcePage==='lab'&&commitment?srcButton('review',t('Review original choice','回看原题选择')):'';
  return view+`<footer>${srcButton('reset',t('Restart the case','回到原题'))}${links}</footer>`;
}
// Optional readings and skipped clues change the length of each path.
function stepNumber(){
  if(stage===2)return sourceStep;
  if(game.featured){
    const end=2+game.log.length;
    const receipt=end+(game.forecast==null?2:3);
    const sequential=game.log[0]?.i===0;
    const reading=game.log.length+(sequential?1:3);
    const chosen=reading+Number(sequential&&game.log.length===1&&game.done==='hold');
    return stage?{order:1,gateImpact:2,gateBill:3,reading,outcome:chosen+1,
      judge:chosen+2,riddle:chosen+3,explain:chosen+4,lesson:chosen+5}[game.scene]:
      {intent:1,survey:2,reading:end,forecast:end+1,account:receipt,judge:receipt+1,
      mirror:receipt+2,lesson:receipt+3}[game.scene];
  }
  const first=stage||game.practice?1:2;
  const after=first+game.log.length;
  return {intent:1,survey:first,reading:after,outcome:after+1,judge:after+2,
    mirror:after+3,riddle:after+3,explain:after+4,lesson:after+(stage?5:4)}[game.scene];
}
let sourceStep=1;
const revealed=new WeakSet();
function heading(title,sub){
  const step=stepNumber();
  const practice=stage===2?(sourcePage==='trip'&&expedition.practice)||(['desk','reveal'].includes(sourcePage)&&deskPractice):game.practice||game.returned||game.previewed;
  const mode=practice?t(' · Practice · unscored',' · 练习不计分'):'';
  return `<div class="intro"><div class="progress"><div class="tag">
    ${t(`Act 0${stage+1} · Step ${step}`,`第 ${stage+1} 幕 · 第 ${step} 步`)}${mode}</div>
    ${past.length?button('back',t('← Back','← 上一步'),'return'):''}</div>
    <h1 tabindex="-1">${title}</h1>${sub?`<p>${sub}</p>`:''}</div>`;
}
const past=[];
function remember(){
  // Arrays of readings are mutable. Copy them but keep the original draw,
  // so going back cannot turn a disappointing reading into a fresh roll.
  const round={...game,log:game.log.slice()};
  const trip=expedition&&{...expedition,seen:expedition.seen.slice(),steps:expedition.steps.slice()};
  past.push({stage,game:round,sourceStep,sourcePage,commitment,lens,expedition:trip,terms:{...terms},personalTitle,guess});
  if(past.length>80)past.shift();
}
function restore(){
  if(!past.length)return;
  if(stage===2&&commitment&&past.at(-1).sourcePage==='desk')deskPractice=true;
  ({stage,game,sourceStep,sourcePage,commitment,lens,expedition,terms,personalTitle,guess}=past.pop());
  if(revealed.has(game.root)&&!game.done)game.returned=true;
  if(expedition&&!expedition.done&&revealed.has(expedition.root))expedition.practice=true;
}
function drawUI(){
  document.documentElement.lang=zh?'zh':'en';
  const header=`<header><span class="logo">ENOUGH<i>.</i></span>
  <nav>${[t('01 / Ice','01 冰下'),t('02 / Rift','02 裂谷'),t('03 / Source','03 来源')].map((x,i)=>`<button data-go="m${i}" class="${stage===i?'active':''}" aria-pressed="${i===stage}">${x}</button>`).join('')}</nav>
  <button class="lang" data-go="lang">${zh?'EN':'中文'}</button></header>`;
  if(stage===2){
    $('#app').innerHTML=header+sourceScreen();
    if(sourcePage==='lab')bindLab();
    if(sourcePage==='budget')bindBudgetReveal();
    return;
  }
  const content=iceView();
  if(['impact','gateImpact'].includes(game.scene)){
    $('#app').innerHTML=header+content;
    return;
  }
  $('#app').innerHTML=header+content+
    `<footer>${t('Fictional expedition · Aim for the highest average return after fees','虚构探险 · 目标是扣费后平均收益最高')}
     ${button('reset',t('New random round · reset prices ↻','随机开新局 · 恢复原价 ↻'),'plain')}</footer>`;
  if($('#settings'))bindSettings();
  if(game.scene==='lesson')bindQuote();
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
  if(stage!==2&&game.featured&&storyAction(cmd))return;
  if(stage===2&&(cmd.startsWith('guess')||cmd.startsWith('src-')))sourceStep++;
  if(cmd.startsWith('guess')){
    guess=Number(cmd.slice(5));
    terms={...pilot,budget:pilot.budget-1};
    sourcePage='budget';
  }else if(stage===2&&cmd.startsWith('src-')){
    guess=null;
    if(cmd==='src-reset'&&commitment)deskPractice=true;
    sourceCommand(cmd.slice(4));
  }else if(cmd==='same'){
    start(stage,undefined,game.shown,game.m);
    game.replay=true;
  }else if(cmd==='practice')start(stage,game.quote,game.real,game.m);
  else if(cmd==='reset')start(stage);
  else if(cmd==='next'){if(stage===1)stage=2;else if(game.featured)featured(1);else start(1);}
  else if(/^m[012]$/.test(cmd)){if(cmd==='m2')stage=2;else featured(Number(cmd[1]));}
  else if(cmd.startsWith('bet-')){
    game.intent=cmd.slice(4);
    game.scene='survey';
  }else if(cmd.startsWith('predict-')){
    game.prediction=cmd==='predict-yes';
    game.scene='judge';
  }else if(cmd.startsWith('avoid')){
    game.saving=Number(cmd.slice(5));
    game.scene='explain';
  }else if(['judge','mirror','riddle','explain','lesson'].includes(cmd)){
    game.scene=cmd;
    game.shown=cmd==='mirror'?(otherWorld()??game.real):game.real;
  }else {
    act(/^\d$/.test(cmd)?Number(cmd):cmd);
    if(game.done)revealed.add(game.root);
  }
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
featured(0);
drawUI();
