const EPI_ART=["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 112\" aria-hidden=\"true\"><rect width=\"180\" height=\"112\" rx=\"10\" fill=\"#10373e\"/><circle cx=\"140\" cy=\"36\" r=\"17\" fill=\"#ffc48a\"/>\n<path fill=\"#42737a\" d=\"M0 54L30 32 47 41 82 12 107 36 120 31 180 55V63H0Z\"/>\n<path fill=\"#d6f2e9\" d=\"M43 46L82 12 107 36 87 25 95 39 79 28 70 34 68 28Z\"/>\n<path fill=\"#80b8b9\" d=\"M0 50L34 45 76 52 107 48 153 41 180 44V61L154 57 95 67 63 62 29 66 0 62Z\"/>\n<path fill=\"#f2f1db\" d=\"M0 50L34 45 76 52 107 48 153 41 180 44 146 46 88 57 30 50Z\"/>\n<path d=\"M24 47V31l14 5-14 4\" stroke=\"#f49755\" fill=\"#f49755\"/>\n<path d=\"M24 52V82H140\" fill=\"none\" stroke=\"#aacbc3\" stroke-dasharray=\"2 4\" stroke-width=\"1.5\"/>\n<rect x=\"14\" y=\"77\" width=\"22\" height=\"10\" rx=\"5\" fill=\"#ffa459\"/><circle cx=\"29\" cy=\"82\" r=\"2.5\" fill=\"#10373e\"/>\n<path d=\"M45 77q4 5 0 10m6-14q8 9 0 18m7-22q11 13 0 26\" stroke=\"#ecb887\" stroke-width=\"2\" fill=\"none\"/>\n<path d=\"M115 64l-6 17 7 12 8-4 3-26\" fill=\"#589197\"/><path d=\"M4 98l26-6 74 10 46-12 26 5\" stroke=\"#417077\" fill=\"none\"/></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 112\" aria-hidden=\"true\"><rect width=\"180\" height=\"112\" rx=\"10\" fill=\"#10373e\"/><path fill=\"#35646b\" d=\"M0 40l30-12 31 7 22-22 29 21 28-9 40 17v14H0Z\"/><path d=\"M0 43l41-5 42 6 44-8 53 8v8l-45-5-51 7-52-5-32 4Z\" fill=\"#a4d5cf\"/>\n<path d=\"M0 94l52-8 53 11 75-12\" fill=\"none\" stroke=\"#518289\" stroke-width=\"2\"/>\n<path d=\"M16 68H62\" stroke=\"#ffb57c\" stroke-width=\"2.5\" stroke-dasharray=\"4 3\"/><circle cx=\"16\" cy=\"68\" r=\"5\" fill=\"#ffa459\"/>\n<path d=\"M75 68H165\" stroke=\"#64878a\" stroke-width=\"2\" stroke-dasharray=\"3 4\"/>\n<rect x=\"47\" y=\"34\" width=\"29\" height=\"61\" rx=\"4\" fill=\"#1b4246\" stroke=\"#ffa467\" stroke-width=\"2\"/>\n<path d=\"M55 61l13 14m0-14L55 75\" fill=\"none\" stroke=\"#ffa467\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n<rect x=\"116\" y=\"34\" width=\"29\" height=\"61\" rx=\"4\" fill=\"#17383e\" stroke=\"#799b9b\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/>\n<g font-family=\"sans-serif\" font-weight=\"bold\" font-size=\"14\" text-anchor=\"middle\"><text x=\"61\" y=\"26\" fill=\"#ffeacb\">A</text><text x=\"130\" y=\"26\" fill=\"#b7d4d1\">B</text><text x=\"130\" y=\"74\" font-size=\"20\" fill=\"#9ab7b4\">?</text></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 112\" aria-hidden=\"true\"><rect width=\"180\" height=\"112\" rx=\"10\" fill=\"#10373e\"/><path d=\"M50 65v9Q50 81 58 81H82Q90 81 90 92Q90 81 98 81H122Q130 81 130 74V65M90 92v6\" fill=\"none\" stroke=\"#9be1cc\" stroke-width=\"2.5\"/><circle cx=\"90\" cy=\"98\" r=\"5\" fill=\"#ffab68\"/><g transform=\"translate(27 13)\"><rect width=\"46\" height=\"54\" rx=\"3\" fill=\"#fff1d7\"/><path d=\"M7 10h17\" stroke=\"#1a494c\" stroke-width=\"4\"/><path d=\"M7 19h32M7 25h32M7 31h22\" stroke=\"#86a49f\" stroke-width=\"2\"/><path d=\"M6 43h6l4-4 6 9 5-7 5 2h8\" fill=\"none\" stroke=\"#c24a21\" stroke-width=\"2\"/></g><g transform=\"translate(107 13)\"><rect width=\"46\" height=\"54\" rx=\"3\" fill=\"#d6efe8\"/><path d=\"M7 10h17\" stroke=\"#1a494c\" stroke-width=\"4\"/><path d=\"M7 19h32M7 25h32M7 31h22\" stroke=\"#86a49f\" stroke-width=\"2\"/><path d=\"M6 43h6l4-4 6 9 5-7 5 2h8\" fill=\"none\" stroke=\"#c24a21\" stroke-width=\"2\"/></g></svg>"];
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
  const stats=[[done?t('Chance of success when you decided','做决定时的成功概率'):t('Success chance','当前成功率'),prob2(n.good/n.mass),''],
    [t('Success','成功'),gain(m.win),'win'],[t('Failure','失败'),gbp(-m.loss),'loss']];
  return `<div class="bar">${stats.map(([l,v,c])=>`<div><small>${l}</small><b class="${c}">${v}</b></div>`).join('')}</div>`;
}
function intent(){
  const prior=prob2(game.root.good/game.root.mass);
  return scene(t('What’s your first instinct?','凭直觉，你会怎么选？'),
    t(`There’s a ${prior} chance the passage is clear. If it’s blocked, you’ll lose the probe.`,`通道畅通的概率是 ${prior}。如果堵住了，探测器就损毁了。`),
    `<small>${t('First instinct','第一直觉')}</small>

    <p>${t('Aim for the highest average profit after costs.','目标是扣除费用后，平均每次赚得最多。')}</p>
    ${button('bet-send',t('I’d send the probe','我倾向于派出探测器'),'choice')}
    ${button('bet-hold',t('I’d stay at base','我倾向于留在基地'),'choice')}
    ${button('bet-look',t('Show me the survey options first','先看看能怎么查'),'choice')}`);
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
    const method=i===0?t('Send a sound wave through the ice and listen for the echo. A blocked passage can sound clear, and vice versa.','向冰下发出声波，听回声判断通道是否畅通。通道堵住和畅通时，回声听起来有时很像，可能误判。'):
      t('Drill through the ice to see the passage directly. Here, drilling always gives a definite answer.','钻穿冰层，直接查看通道。在这里，钻孔一定能查清楚。');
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
    ?t(`When the echo says “clear”, the passage is actually blocked about ${count} times in 100.`,`声波报「畅通」时，100 次里约有 ${count} 次其实是堵的。`)
    :t(`When the echo says “blocked”, the passage is actually clear about ${count} times in 100.`,`声波报「封堵」时，100 次里约有 ${count} 次其实是通的。`);
}
function investigate(){
  const {n,log,intent:first}=game;
  const latest=log.at(-1);
  const last=latest?name(latest.i)+' · '+(stage?reading(latest.i,latest.signal):gate(latest.signal)):'';
  const preset=first&&first!=='look'?t('First instinct · ','第一直觉 · ')+name(first):'';
  const title=latest?t('What would you do next?','你下一步怎么做？'):
    stage?t('How will you approach the rift?','面对这道裂谷，你打算怎么做？'):
    t('Would you pay to find out more?','你愿意先花钱探探路吗？');
  const sub=latest?last+'　·　'+t('Chance of passage','通行概率')+' '+prob2(latest.n.good/latest.n.mass)+' → '+prob2(n.good/n.mass):
    stage?t('Both passages must be clear. Each has a 50% chance, independent of the other. The survey results are exact.','两段都通才能过去。每段畅通的概率都是 50%，互不影响，勘测结果完全可靠。'):
    t('A survey can tell you whether the passage is blocked. It can’t clear it. You can also decide now.','勘测能查出通道堵没堵，却不能把它疏通。你也可以不查，直接做决定。');
  const decision=latest?t('Decide with what you know','就凭现在的线索做决定'):
    t('Or skip the surveys and decide now','也可以不做勘测，直接决定');
  const actions=`<div class="decision-label" id="decision-label">${decision}</div>
    <div class="duo" role="group" aria-labelledby="decision-label">${button('send',name('send'),'secondary')}${button('hold',name('hold'),'secondary')}</div>`;
  const more=surveyButtons();
  const noisy=latest&&!stage&&latest.i===0&&n.good>0&&n.good<n.mass;
  const note=t('You pay for any surveys you’ve ordered, even if you stay.','就算留在基地，花掉的勘测费也不会退。');
  return scene(title,sub,
    `${latest?`<div class="reading"><small>${t('Latest reading','最新结果')} · ${gbp(game.m.cost[latest.i])}</small>
      <strong>${last}</strong>${noisy?`<span class="signal-risk">${echoRisk(n,latest.signal)}</span>`:t('This reading is exact.','这个结果是确定的。')}</div>`:''}
    ${preset&&!latest?`<small>${preset}</small>`:''}
    <div class="money"><b>${t('Survey budget left','剩余勘测预算')}</b><b>${gbp(n.budget)}</b></div>
    ${!latest&&n.choices.some(Boolean)?`<strong class="survey-label">${t('Choose a survey','选一种勘测方式')}</strong>`:''}
    ${!stage&&!latest?`<p>${t('The number after each arrow is the chance the passage is clear if you get that reading.','箭头后是收到这个结果时，通道真的畅通的概率。')}</p>`:''}
    ${latest&&!n.choices.some(Boolean)?actions+extra(t('Review past surveys and prices','查看已做的勘测和其他报价'),more):more+actions}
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
    <strong>${t('Same route. What if you’d chosen differently?','同一条路，换个选法会怎样？')}</strong>
    <p class="note">${t('Here’s what you’d have earned on this route after paying for one survey or none at all.','下面只算这一局：开局只做一项勘测，或完全不查，扣费后分别剩多少。')}</p>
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
  return firstMiss()?t('Another choice had a higher expected return','当时有一步，换个选法更划算'):t('Your choices maximised average profit','按当时的线索，每一步都划算');
}
function verdict(){
  const {m,n,real,done}=game;
  const paid=m.budget-n.budget;
  const miss=firstMiss();
  const net=score(done,n)/n.mass-paid;
  return `<h3>${grade()}</h3>${line(t('This trip’s result','本轮实际净收益'),gbp(cashAt(real)))}
    ${line(t('Expected net return when you decided','按当时的选择，预计扣费后平均收益'),gbp(net))}
    ${miss?line(t('First decision to revisit','先回看这一步'),name(miss[1])+' → '+name(miss[0].pick)):''}`;
}
function outcome(){
  const {m,real,done}=game;
  const open=m.worlds[real].safe;
  const label=done==='hold'?t('You stayed at base.','你留在了基地。'):
    open?t('The probe made it through.','探测器成功通过了！'):t('The probe was lost to a blockage.','探测器撞上封堵，损毁了。');
  return scene(stage?t('What happened on this trip?','这次探险结果怎样？'):t('Would you make the same choice again?','再来一次，你还会这样选吗？'),label,
    `<small>${t('This trip · after fees','这一次 · 已扣除勘测费')}</small>${receiptFor(real)}
    <p>${open?t('The route was open.','通道实际畅通。'):t('The route was blocked.','通道实际封堵。')}</p>
    ${stage?button('judge',t('Was it worth it? →','当时这么选，划算吗？ →')):
      `<p class="puzzle">${t('Think back to what you knew at each step, before you saw the outcome.','先把结果放在一边，回想一下每一步你当时知道什么。')}</p>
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
  const copy=miss?t(`Here’s the first choice worth revisiting. Choosing “${name(at.pick)}” instead of “${name(a)}” would have earned you ${gbp(gap)} more on average.`,`先看这一步：当时你选了「${name(a)}」。如果换成「${name(at.pick)}」，平均能多赚 ${gbp(gap)}。`):
    t('You made the most of the evidence at every step. No other plan would have earned more on average.','按每一步当时掌握的线索，你已经选了平均收益最高的方案。即使重复很多次，也没有别的选法平均赚得更多。');
  const check=game.prediction==null?'':game.prediction===!miss?t('You called it. ','猜对了。'):t('Not quite. ','猜错了。');
  return scene(t('Did your decision make sense at the time?','回到当时，这样选划算吗？'),
    t('Set the outcome aside. What did you know when you made the call?','先不看输赢——做决定的那一刻，你知道些什么？'),
    `<small>${name(game.done)} · ${gain(cashAt(game.real))}</small><h2>${grade()}</h2><p>${check}${copy}</p>
    ${button(stage?'riddle':'mirror',stage?t('Solve the passage puzzle →','解开两段通道的谜题 →'):
      otherWorld()==null?t('What did the drill reveal? →','看看钻孔查到了什么 →'):oppositeQuestion()+' →')}`);
}
function mirror(){
  const {real,shown,done}=game;
  const fixed=otherWorld()==null;
  const here=shown===real;
  const sub=fixed?t('Drilling gave you a definite answer. You can still compare the alternatives below.','钻孔已经查清了路况，下表列出了换个选法会怎样。'):
    t('Keep your choices and readings fixed. See how the same decision plays out on a clear route and a blocked one.','保持你的选择和读数不变，对比通道畅通和堵住时，同一个决定结果有何不同。');
  return scene(fixed?t('What did the bore confirm?','钻孔证实了什么？'):
    here?t('What happened on your trip?','你这次探险的结果如何？'):oppositeQuestion(),sub,
    `<small>${here?t('Your original result','原来的结局'):t('What if','假设的结局')}</small>
    ${receiptFor(shown)}<h2>${grade()}</h2>
    <p>${done==='hold'?t('You stayed at base, so your balance is the same either way.','你没派出探测器，所以通道堵不堵，都不影响这笔账。'):
      t('The outcome changed. Your decision was judged on the same evidence either way.','结果变了，但判断不变——做决定时，你手里的线索完全一样。')}</p>
    ${here?'':line(t('Your original result','你原来的净收益'),gain(cashAt(real)))}

    ${button('same',t('Try a different choice · practice','换个选法 · 练习'),'plain')}
    ${fixed?'':button('flip',here?oppositeQuestion():t('Return to my original result','回到我原来的结局'),'secondary')}
`);
}


// The optional price puzzle uses the same solver as the debrief.
// Compare first moves with optimal follow-up, always from the opening budget.
function priceHint(fee,trial=quoteRoot(fee)){
  const full=trial.choices.at(-1);
  if(!full)return t('Over budget. Lower the quote to try again.','超出开局预算了，把报价往左调低一点。');
  const other=Math.max(trial.stop,...trial.choices.slice(0,-1).map(c=>c?.score??-Infinity));
  const delta=full.score-other;
  const gap=gbp(Math.abs(delta)/trial.mass);
  const plan=stage?t('checking both together','一次查完'):t('drilling first','先钻孔');
  if(delta<0)return t(`At this price, ${plan} costs you ${gap} in average profit. Drag left to try a lower price.`,`按这个报价，${plan}平均会少赚 ${gap}。往左拖，试试降价。`);
  const next=fee<game.m.budget?quoteRoot(fee+1):null;
  const higher=next&&next.choices.at(-1).score===next.best;
  return higher?t(`At this price, ${plan} is a good deal. Drag right to see when that changes.`,`按这个报价，${plan}划算。往右拖，看看涨到多少你会改主意。`):
    t('That’s the most you can pay in whole pounds and still come out ahead or break even against the alternative.','找到了！再贵一英镑，就超出预算或不如别的方案划算了。');
}
function priceReason(){
  const n=game.root;
  if(stage){
    const blocked=prob2(1-observation(0,'1').mass/n.mass);
    return t(`When A is blocked (${blocked} of trips), checking A first saves you the cost of B. A package deal has to be cheap enough to beat that saving.`,`A 堵住的概率是 ${blocked}；先查 A，这时就能省下查 B 的钱。打包价得足够低，才能抵得过这笔节省。`);
  }
  const value=gbp(n.cap/n.mass);
  return t(`Knowing in advance whether the passage is clear lets you skip the losing trips. That’s worth at most ${value} a trip on average — so above that price, drilling isn’t worth it, especially with the cheaper echo available.`,`提前知道通道通不通，就能避开会亏的那几次。平均下来，这最多值 ${value}——钻孔报价超过这个数就不值得，何况还有更便宜的声波可选。`);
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
  return scene(t('How often could you skip B?','有多少次可以省下查 B 的钱？'),
    t(`Imagine 100 trips, and on every one you check A first. A is clear ${p} of the time — and remember, both passages must be clear to get through.`,`假设探险 100 次，每次都先查 A。A 畅通的概率是 ${p}——别忘了，两段都通才能过去。`),
    `<h2>${t('100 trips','100 次探险')}</h2>
    <p>${t('You check A on every trip. On how many of the 100 could you then stop — no need to check B at all?','每次都要查 A。其中有多少次，查完 A 就能停下，根本不用查 B？')}</p>
    ${[0,50,100].map(v=>button('avoid'+v,v+t(' checks',' 次'),'choice')).join('')}
    ${button('explain',t('Show why','直接看原因'),'plain')}`);
}
function gateAnswer(){
  const saved=100*(game.root.mass-observation(0,'1').mass)/game.root.mass;
  const label=game.saving==null?'':game.saving===saved?t('Correct. ','猜对了。'):t('Not quite. Think about the trips where A is blocked. ','不对。想想 A 堵住的时候。');
  return `<p class="solve">${label}${t(`A is blocked on ${saved} trips out of 100, on average. On those trips, checking A alone settles it — whatever B holds, the probe can’t get through.`,`平均 100 次里有 ${saved} 次 A 是堵的。那些时候，只查 A 就够了——无论 B 通不通，探测器都过不去。`)}</p>`;
}
function gateDebrief(){
  return scene(t('When is one reading enough?','什么时候只查一段通道就够了？'),'',
    `<section class="box single">${gateAnswer()}

    ${button('lesson',t('Try a joint survey price →','试试联合勘测的报价 →'))}</section>`);
}
function pricing(){
  const {m,quote}=game;
  const label=stage?t('Joint survey','联合勘测'):t('Ice bore','钻孔');
  const task=stage?t('How low would the package price have to go for you to check both at once?','拖动滑杆试试：打包价降到多少，你会一次查完？'):
    t('How cheap would drilling have to be for you to try it first?','拖动滑杆试试：钻孔降到多少钱，你会先选它？');
  return scene(task,t('Optional challenge · You can go straight to the next act.','这一步可以跳过，直接进入下一幕。'),`<section class="box single offer">
    <label for="fee">${label} · ${t('Opening budget','开局预算')} ${gbp(m.budget)}</label>
    ${big(`<output id="quote">${gbp(quote)}</output>`)}
    <input type="range" min="0" max="${Math.max(1,m.budget,m.cost.at(-1))}" step="1" value="${quote}" id="fee">
    <p id="hint" aria-live="polite">${priceHint(quote)}</p>
    <p class="why">${priceReason()}</p>
    <p class="why">${stage?t('Next: two reports both say go. Are they really two?','下一幕：两份报告都说可以。它们真的是两份吗？'):t('Next: a rift with two passages. Both must be clear. Which do you check first?','下一幕：裂谷里有两段通道，都通才能过。先查哪一段？')}</p>
    ${button('next',stage?t('Start Act 3 →','进入第三幕 · 来源 →'):t('Enter the rift →','进入第二幕 · 裂谷 →'))}
    ${button('practice',t('Try this price on the original route · practice','按新报价重玩原路线 · 练习'),'plain')}
  </section>`);
}
function priceDetails(){
  const trial=quoteRoot(game.quote);
  return `<div class="fineTune">${[-1000,-1,1,1000].map(d=>`<button data-quote="${d}">${gain(d)}</button>`).join('')}</div>
    <p>${t('Try a new quote with your full starting budget. Your original result stays put. The table compares average net returns assuming you make the best choice at each later step.','用开局的全部预算试价，原来的结果不变。下表比较不同开局方式的平均净收益，假设之后每一步都选最划算的方案。')}</p>
    <div id="compare">${comparison(trial)}</div><div id="estimate">${priceLab(game.quote,trial)}</div>`;
}

function drawNotice(){
  if(game.log.length||game.done)return '';
  if(game.featured&&!game.returned)return caseNote();
  const label=game.practice||game.returned?t('Same round','沿用原局'):t('Random start','随机开局');
  const text=game.returned?t('You have seen this result. Practise here or start a fresh round.','你已看过结局，可以在这里练习，或随机开新局。'):game.replay?t('Same route, readings and prices. Try a different choice.','这条路线、读数和报价都不变。试试另一种选择。'):game.practice?t('Only the price changed. The route and readings are the same.',
      '只改报价，通道和读数都和上次相同。'):
    t('A fresh round starts over with a new route.','本局的路线和读数已经随机选定。退回上一步不会变，开新局才会换一条路线。');
  return `<div class="draw-note"><b>${label}</b><span>${text}</span></div>`;
}
function iceView(){
  const special={forecast:predictPassage,impact:iceImpact,account:iceAccount,
    opening,riftOpening,order:chooseOrder,gateImpact,gateBill}[game.scene];
  if(special)return special();
  const screens={intent,survey:investigate,reading:investigate,outcome,judge:judgement,mirror,riddle:gateRiddle,explain:gateDebrief,lesson:pricing};
  const view=screens[game.scene]();
  const info=`<p>${oddsText()}</p>${stage?'':line(t('Echo accuracy','声波准确率'),echoAccuracy())}
    <p>${t('Aim for the highest average profit after survey costs. You still pay for surveys if you stay at base.','目标是让扣除勘测费后的平均收益最高。即使留守，也要支付已经花掉的勘测费。')}</p>`;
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
    button('lesson',t('What if drilling were cheaper? →','如果钻孔能便宜一点呢？ →'),'primary quoteNext'):game.log.length&&!game.done?missionTrail():''}</div>`+(game.scene==='mirror'?maths(alternatives()+info+review):'')+(game.done?sandbox():'');
}


const standardCase=p=>Object.keys(pilot).every(k=>p[k]===pilot[k]);
// The reference route is computed at a sufficient budget. We invite a
// prediction before revealing which purchase fails at a pound less.
let guess=null;
function missingPound(){
  const {reference,model}=analyse(pilot);
  const chips=reference.steps.map(({k,signal})=>`<div class="token">${labAction(k)}
    <b>${gbp(model.cost[k])}</b><small>${signalLabel(k,signal)}</small></div>`).join('');
  const options=reference.steps.map(({k},i)=>{
    const step=t('Step '+(i+1),'第 '+(i+1)+' 步');
    return button('guess'+k,step+' · '+labAction(k)+' — '+gbp(model.cost[k]),'choice');
  }).join('');
  return heading(t('One pound short.','预算少了 £1。'),
    t('This route costs £130. With £129, follow the same steps in the same order.','这条路线共花 £130。现在预算只有 £129，仍按原来的顺序走。'))+
    `<div class="grid challenge"><div class="answerHead"><small>${t('One possible route','一条可能的路径')}</small>
    ${chips}</div><div class="box"><h2>${t('Which step can you no longer afford?','走到哪一步，钱就不够了？')}</h2>
    <p>${t('Make a prediction. You won’t spend any money.','猜一猜就好，点击选项不会扣钱。')}</p>
    ${options}${srcButton('ending',t('Skip to the ending','跳过挑战，查看结尾'))}</div></div>`+
    maths(t('You need enough money for the most expensive path in your plan, even if you often stop early.','有时你能提早停手，但预算得够走完这套方案里花钱最多的那条路。'));
}
function puzzleAnswer(){
  if(guess==null)return '';
  const result=analyse({...pilot,budget:pilot.budget-1});
  const stop=result.reference.steps.find(s=>s.blocked);
  const right=guess===stop.k;
  return `<div class="recap"><small>${t('Your £129 prediction','你的 £129 预测')} · ${labAction(guess)}</small><br><b>${right?t('Solved. ','答对了。'):t('Check the balance. ','再看余额。')}
    ${labAction(stop.k)} · ${gbp(result.model.cost[stop.k])}</b>
    <p>${t(`After report A and the source check, you have ${gbp(stop.left)} left. Skip the check and you can afford B. Try adjusting the budget below.`,`读完 A、核查完来源，只剩 ${gbp(stop.left)}。跳过核查就买得起 B 了。试着调一调下面的预算。`)}</p></div>`;
}
function budgetReveal(){
  return heading(t('What changed at £129?','预算少了 £1，发生了什么？'),'')+puzzleAnswer()+
    treeFrame()+`<div class="wrapup">${line(t('Average net return at this budget','按这个预算，平均每局能赚多少'),'<span id="net"></span>')}
    ${srcButton('ending',t('The end →','尾声 →'),'primary')}</div>`;
}
function bindBudgetReveal(){
  const tree=bindTree(budget=>{
    terms={...pilot,budget};
    tree.show(analyse(terms));
  });
  tree.show(analyse(terms));
}
function ending(){
  const rows=[
    ['01 / ICE',0,t('You can make the right call and still lose.','你可能做对了，却依然输了。')],
    ['02 / RIFT',1,t('Sometimes you save more by finding out less.','有时候，知道得少一点，反而能省下更多。')],
    ['03 / SOURCE',null,t('Two reports can come from a single observation. Winning doesn’t mean the bet was worth it.','两份报告，可能只依据同一次观测。即使赢了，这场冒险也未必划算。')]
  ];
  return heading('EPILOGUE',t('Three decisions. Three lessons.','三次决定。三个教训。'))+
    `<section class="box single ending endingScreen epilogue">${rows.map(([a,i,b],k)=>`<div class="epiRow"><div class="epiArt">${EPI_ART[k]}</div>${''}<div class="epiHead"><span>${a}</span><span class="epiCash">${i===null ? (expedition?.done ? gain(tripCash(expedition)) : '') : (i in actScores ? gain(actScores[i]) : '')}</span></div><p>${b}</p></div>`).join('')}
      ${srcButton('ending2',t('Continue →','继续 →'),'primary')}</section>`;
}
function ending2(){
  return `<section class="box single ending endingScreen">
    <h1 tabindex="-1" class="reflection">${t('You don’t need to know everything.','你不需要知道一切。')}</h1><p><b>${t('You need to know what would change your mind.','你需要知道，什么会让你改变主意。')}</b></p><p>${t('The numbers can tell you whether a risk pays off on average.','数学能帮你算清，这场冒险划不划算。')}</p>
    <p>${t('Only you can decide whether it’s worth taking.','但只有你能决定，它值不值得。')}</p>
    ${srcButton('ending3',t('Continue →','继续 →'),'primary')}</section>`;
}
function ending3(){
  return `<section class="box single ending endingScreen">
    <h1 tabindex="-1" class="reflection">${t('We built a machine to tell you when you know enough.','我们造了一台机器，想告诉你，知道多少才算够。')}</h1>
    <p>${t('Now that you know enough, do you have the courage to act?','现在，你知道得够多了。你有勇气迈出那一步了吗？')}</p>
    <p>${t('Perhaps this is what’s so precious about being human.','或许，人最难能可贵的地方就在于——')}</p>
    <p><b>${t('The courage to risk it all. The resolve no probability can measure.','破釜沉舟的勇气，和概率无法计算的决心。')}</b></p>
    <p class="final">ENOUGH.</p>
    ${srcButton('lab',t('Optional · try the lab →','可选 · 进入实验室 →'),'secondary')}
    ${srcButton('restart',t('Start again','从头再玩'),'plain')}</section>`;
}


function sourceScreen(){
  const view={intro:sourceIntro,desk,trace:traceSource,merge:mergeSource,reveal:deskResult,trip:tripView,lab:labView,puzzle:missingPound,budget:budgetReveal,ending,ending2,ending3}[sourcePage]();
  if(['intro','trip','ending','ending2','ending3','budget','trace','merge'].includes(sourcePage))return view;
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
      {opening:1,intent:2,survey:3,reading:end,forecast:end+1,account:receipt,judge:receipt+1,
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
  const mode=practice?t(' · Practice',' · 练习'):'';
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
const actScores={};
function scoreBar(){
  if(stage===2 && ['ending','ending2','ending3'].includes(sourcePage))return '';
  if(stage===0 && game.scene==='opening')for(const k in actScores)delete actScores[k];
  if(stage<2 && !game.done)delete actScores[stage];
  if(stage<2&&game.done&&!game.practice&&!game.returned&&!['impact','gateImpact','forecast'].includes(game.scene))actScores[stage]=cashAt(game.real);
  if(['impact','gateImpact','forecast'].includes(game.scene))return '';
  const parts=[0,1].filter(i=>i in actScores).map(i=>t(`Act ${i+1}`,'第'+(i+1)+'幕')+' '+gain(actScores[i]));
  if(!parts.length)return '';
  const total=Object.values(actScores).reduce((a,b)=>a+b,0);
  return `<div class="scorebar">${parts.join(' · ')} · <b>${t('Total','累计')} ${gain(total)}</b></div>`;
}
function drawUI(){
  document.documentElement.lang=zh?'zh':'en';
  const header=`<header><span class="logo">ENOUGH<i>.</i></span>
  <nav>${[t('01 / Ice','01 冰下'),t('02 / Rift','02 裂谷'),t('03 / Source','03 来源')].map((x,i)=>`<button data-go="m${i}" class="${stage===i?'active':''}" aria-pressed="${i===stage}">${x}</button>`).join('')}</nav>
  <button class="lang" data-go="lang">${zh?'EN':'中文'}</button></header><div class="actbar" aria-hidden="true"><div style="width:${Math.min(100,(stage*33)+(stage===2?sourceStep*3:10))}%"></div></div>`+scoreBar();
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
  if(cmd==='begin'){game.scene='intent';return;}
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
if(typeof location!=='undefined'&&location.hash==='#epilogue'){stage=2;sourcePage='ending';}
drawUI();
