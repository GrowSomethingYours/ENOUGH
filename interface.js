'use strict';
const $=s=>document.querySelector(s);
let zh=navigator.language.startsWith('zh'),stage=0, game, memoOpen=false;
const t=(en,cn)=>zh?cn:en;
const gbp=n=> (n<0?'−':'')+'£'+Math.abs(n).toLocaleString('en-GB',{maximumFractionDigits:2});
const pct=n=>Number((n*100).toFixed(1))+'%';
function start(i,price,repeat,settings){
  stage=i;
  const m=missions()[i];
  if(settings){
    m.win=settings.win;
    m.loss=settings.loss;
    m.budget=settings.budget;
    m.cost=settings.cost.slice();
  }
  if(price!=null)m.cost[m.cost.length-1]=price;
  const root=solve(m);
  let real=repeat;
  if(real==null){
    let draw=Math.random()*root.mass;
    real=m.worlds.findIndex(w=>(draw-=w.weight)<0);
  }
  game={m,root,n:root,real,shown:real,log:[],done:null,
        practice:repeat!=null,custom:!!settings,quote:m.cost.at(-1)};
  memoOpen=false;
}
// Sensor statistics are properties of the world table, even when the
// current budget makes a survey unavailable in the decision tree.
function observation(i,value){
  let mass=0,good=0;
  for(const w of game.m.worlds)if(w.signals[i]===value){
    mass+=w.weight;
    if(w.safe)good+=w.weight;
  }
  return {mass,good};
}
function echoAccuracy(){
  const {root:r}=game;
  const yes=observation(0,'1'), no=observation(0,'0');
  const hit=pct(yes.good/r.good), reject=pct((no.mass-no.good)/(r.mass-r.good));
  return t('Correct when open / blocked','畅通时 / 封堵时报对的概率')+' · '+hit+' / '+reject;
}
function oddsText(){
  if(stage){
    const chance=i=>pct(observation(i,'1').mass/game.root.mass);
    return t('Independent gates. Chance of opening','两处通道独立。畅通概率')+
      ' · A '+chance(0)+' · B '+chance(1);
  }
  return t('Open routes by echo reading','不同声波结果下通道畅通的概率')+' · '+
    ['1','0'].map(v=>{
      const n=observation(0,v);
      return gate(v)+' '+n.good+'/'+n.mass;
    }).join(' · ');
}
function tests(){
  return stage ? [
    ['A',t('West bore','西侧探孔'),t('Reveals gate A exactly.','准确揭示 A 的状态。')],
    ['B',t('East bore','东侧探孔'),t('Reveals gate B exactly.','准确揭示 B 的状态。')],
    ['AB',t('Full survey','联合勘测'),t('Reveals both gates at once.','一次查清两处通道。')]
  ]:[
    ['S',t('Echo sounder','声波探测'),echoAccuracy()],
    ['X',t('Ice bore','钻孔确认'),t('Reveals the gate with certainty.','准确揭示通道状态。')]
  ];
}
function name(a){
  if(typeof a==='number')return tests()[a][1];
  return a==='send'?t('Send probe','派出探测器'):t('Stay at base','留在基地');
}
const gate=x=>x==='1'?t('Open','畅通'):t('Blocked','封堵');
function reading(i,s){
  const value=[...s].map(gate).join(' / ');
  return !stage&&i===0?t('Echo · ','回声 · ')+value:value;
}
function act(a){
  const {n,m,real,log}=game;
  if(game.done)return;
  if(typeof a==='number'){
    const opt=n.choices[a];
    if(!opt)return;
    const signal=m.worlds[real].signals[a];
    log.push({n,i:a,signal});
    game.n=opt.children.get(signal);
  }else if(a==='send'||a==='hold'){
    game.done=a;
  }
  drawUI();
}
function sectionArt(){
  const {m,shown,log,done}=game;
  const w=m.worlds[shown];
  const known=done?[...w.gates]:[null,null];
  if(!done)for(const {i,signal} of log){
    if(stage&&i===2){known[0]=signal[0];known[1]=signal[1];}
    else if(stage)known[i]=signal;
    else if(i===1)known[0]=signal;
  }
  let shapes='';
  (stage?[240,491]:[360]).forEach((x,i)=>{
    const v=known[i],color=v==='1'?'#9af0c4':v==='0'?'#ff9868':'#ffce82';
    const label=v?gate(v):t('Unknown','未知');
    shapes+='<g transform="translate('+x+' 0)">';
    if(!v)shapes+='<rect x="-48" y="148" width="96" height="119" rx="8" fill="#143746"/><rect x="-48" y="148" width="96" height="119" rx="8" fill="url(#fog)" stroke="#acc8cb" stroke-dasharray="4 5"/>';
    if(v==='0')shapes+='<path fill="#285566" stroke="#94c4c9" d="M-45 175L-12 148 33 169 45 217 33 250 -7 260 -41 245 -33 218Z"/>';
    shapes+='<circle cy="210" r="18" fill="'+color+'"/><text y="217" font-size="22" fill="#113740">'+(!v?'?':v==='1'?'✓':'×')+'</text><path d="M0 270v17" stroke="'+color+'"/><text y="310" fill="'+color+'" font-size="19">'+(i?'B':'A')+' · '+label+'</text></g>';
  });
  return `<svg viewBox="0 0 740 336" role="img" aria-label="${t('Cross section of the route','冰下通道剖面')}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="night" x2="0" y2="1"><stop stop-color="#102a3c"/><stop offset="1" stop-color="#53989a"/></linearGradient>
    <linearGradient id="ice" x2="0" y2="1"><stop stop-color="#d0f3e8"/><stop offset="1" stop-color="#38768a"/></linearGradient>
    <pattern id="fog" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M-1 1L1 -1M0 10L10 0M9 11L11 9" stroke="#36586b" stroke-width="3"/></pattern>
  </defs>
  <path fill="url(#night)" d="M0 0H740V190H0Z"/>
  ${Array.from({length:53},(_,i)=>`<circle cx="${i*97%737}" cy="${i*i*13%100}" r="${i%3*.39+.5}" fill="#fff" opacity=".62"/>`).join('')}
  <circle cx="559" cy="84" r="52" fill="#ffcc9a"/><path d="M0 149L96 92 128 102 203 58 242 86 269 74 374 126 444 66 511 92 563 76 606 91 663 45 740 100V156Z" fill="#639399"/>
  <path fill="#aed6d6" d="M0 133L163 107 230 77 266 82 322 17 365 74 409 96 435 88 483 112 561 105 618 89 681 74 740 119V156H0Z"/>
  <path fill="#568794" d="M322 17L326 49 355 97 383 112 333 103 291 88 306 80 294 62 260 96 178 110 90 139 478 139 409 96 365 74Z"/>
  <path fill="#f3fcf1" d="M322 17L267 81 296 58 289 72 322 42 340 58 333 42 365 74Z"/>
  <path fill="url(#ice)" d="M0 113Q122 102 219 122T462 118L654 102 740 111V238H0Z"/>
  <path fill="#5296a3" opacity=".66" d="M0 156Q122 125 244 150T500 147L740 120V227H0Z"/>
  <path fill="#183f52" d="M0 183L89 151 134 176 239 187 307 163 371 173 461 160 545 184 634 157 740 166V310H0Z"/>
  <path fill="#12535a" d="M0 205Q147 183 247 195T492 184L740 181V259H0Z"/>
  <path fill="#0a2930" d="M0 241L109 253 190 230 292 241 363 251 472 235 548 247 678 232 740 242V336H0Z"/>
  <path fill="none" stroke="#72a8aa" opacity=".5" d="M0 251L109 263 190 240 292 251 363 261 472 245 548 257 678 242 740 252M0 262L109 274 190 251 292 262 363 272 472 256 548 268 678 253 740 263"/>
  <path d="M78 108V210H664" fill="none" stroke="#ebf6ed" stroke-width="2" stroke-dasharray="5 6"/>
  <path d="M56 110V97L78 83 100 97V110Z" fill="#f16a31"/><path d="M75 110V96H84V110" fill="#113544"/><path stroke="#fff" d="M105 110V72"/><path d="M105 72h25l-8 6 8 6h-25" fill="#ff9550"/>
  <rect x="54" y="199" width="48" height="22" rx="11" fill="#ff9958"/><circle cx="90" cy="210" r="7" fill="#153941"/>
  <circle cx="664" cy="210" r="18" stroke="#95e5c9" fill="none"/><circle cx="664" cy="210" r="8" fill="#95e5c9"/>
  <g text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" fill="#eefbf7" font-size="17">
  <text x="79" y="52">${t('CAMP','营地')}</text><text x="664" y="303">${t('TARGET','目标')}</text>${shapes}</g></svg>`;
}
function testPanel(){
  const {n,m,log}=game;
  return `<div class="money"><small>${t('Survey funds left','剩余勘测预算')}</small><b>${gbp(n.budget)}</b></div>
  <div class="track"><div style="width:${m.budget?100*n.budget/m.budget:0}%"></div></div>
  <h3>${t('Buy a clue or decide now','再探一次，还是现在做决定？')}</h3>
  ${tests().map(([sym,label,help],i)=>{
    const used=log.find(a=>a.i===i);
    return `<button class="test ${used?'used':''}" data-go="${i}" ${n.choices[i]?'':'disabled'}>
    <span class="num">${sym}</span><span>${label}<em>${used?reading(i,used.signal):help}</em></span>
    <strong>${used?'✓':m.cost[i]>n.budget?t('Over budget','超预算'):gbp(m.cost[i])}</strong></button>`;
  }).join('')}
  <div class="duo"><button class="primary" data-go="send">${name('send')}</button>
  <button class="secondary" data-go="hold">${name('hold')}</button></div>
  <p class="note">${t('Stay for £0 before fees. Every survey you buy is paid for either way.','留在基地的行动收益为 £0。勘测费一经支出，任何结局都要扣除。')}</p>
  <details ${memoOpen?'open':''}><summary>${t('How are the odds updated?','概率怎么算？')}</summary>
  <p>${oddsText()}</p>
  <p>${t('Your objective is highest expected net value over many expeditions. The hidden route and sensor readings are drawn together before play.','目标是让多次探险的平均净收益最高。开局即抽定隐藏世界及全部信号。')}</p></details>`;
}
function line(label,v){
  return '<div class="line"><span>'+label+'</span><strong>'+v+'</strong></div>';
}
function score(a,n){
  return typeof a==='number'?n.choices[a].score:a==='send'?n.send:0;
}
function verdict(){
  const {n,root,m,real,shown,log,done}=game;
  const w=m.worlds[shown], fee=m.budget-n.budget;
  const cash=(done==='hold'?0:w.safe?m.win:-m.loss)-fee;
  const gap=(n.stop-score(done,n))/n.mass;
  const history=[...log.map(e=>[e.n,e.i]),[n,done]];
  const wrong=history.find(([at,a])=>at.best!==score(a,at));
  const alt=n.ids.find(i=>m.worlds[i].safe!==w.safe);
  const expected=score(done,n)/n.mass-fee;
  const remark=wrong?t('At the first avoidable loss, the best next step was ','第一次可以改善选择时，最佳下一步是')+name(wrong[0].pick)+
    t('. Expected shortfall there: ','，当时的期望差额为 ')+gbp((wrong[0].best-score(wrong[1],wrong[0]))/wrong[0].mass)+'.':
    t('Every step maximised expected net value using only the clues you had.','按每一步当时掌握的信息，你的选择都使期望净收益最大。');
  return `<div class="row"><small class="tag">${shown===real?(game.practice?t('Practice · same draw','练习 · 原抽样'):t('Actual outcome','本轮结局')):t('Illustration · no redraw','相容示例 · 未重新抽取')}</small>
    <small>${gbp(fee)} ${t('spent','已花费')}</small></div>
    <h2>${wrong?t('A better strategy existed','当时有更优策略'):t('Optimal decisions','决策最优')}</h2>
    <p>${remark}</p>
    ${line(t('Final action','最终行动'),name(done))}
    ${line(t('Loss vs best immediate action','仅比较出发和留守的期望差额'),gbp(gap))}
    ${line(t('Expected net at commitment','决定当时的期望净收益'),gbp(expected))}
    ${line(shown===real?t('Net in this draw','本轮净收益'):t('Net in this example','示例净收益'),gbp(cash))}
    <div class="result"><b>${w.safe?t('The route is open.','通道畅通。'):t('The route is blocked.','通道被堵。')}</b>
    <p>${alt==null?t('Your evidence already fixes the route outcome. No opposite world remains.','已知证据已确定通行结果，不存在相反结局。'):
    t('Keep every purchased reading and your decision. Only the hidden world changes.','保持已买线索和决策不变，只切换到另一种相容的世界。')}</p>
    ${alt==null?'':`<button class="plain" data-go="flip">${shown===real?t('See the opposite world ↗','换一个世界 ↗'):t('Return to actual world ↩','回到原世界 ↩')}</button>`}</div>
    <div class="duo"><button class="secondary" data-go="reset">${t('Reset & redraw','恢复默认并重抽')}</button>
    <button class="primary" data-go="next">${stage?t('Your call →','试试自己的问题 →'):t('Next mission →','挑战第二关 →')}</button></div>`;
}
// After the reveal, reprice only the full survey and solve the original prior.
function bestMoves(n){
  const first=n.choices.flatMap((c,i)=>c && c.score===n.best?[name(i)]:[]);
  if(n.send===n.best)first.unshift(name('send'));
  if(n.best===0)first.unshift(name('hold'));
  return first;
}
function priceLab(fee){
  const m=game.m;
  const cost=m.cost.slice();
  cost[cost.length-1]=fee;
  const trial=solve({...m,cost});
  const first=bestMoves(trial);
  return line(t('Full survey price','全查报价'),gbp(fee)+(fee>m.budget?t(' · Over budget',' · 超预算'):''))+
         line(t('Optimal first move','最优第一步'),first.join(' / '))+
         (fee===m.cost.at(-1)?'':branches(trial))+
         line(t('Best expected net','最优期望净收益'),gbp(trial.best/trial.mass));
}
// Show one optimal continuation. All tied first moves are listed above it.
function branches(n){
  const choice=n.choices[n.pick];
  if(!choice)return '';
  return [...choice.children].map(([signal,child])=>{
    const tag=tests()[n.pick][0]+' · '+reading(n.pick,signal);
    const row=line(tag+' ('+pct(child.mass/n.mass)+')','→ '+name(child.pick));
    const sub=branches(child);
    return row+(sub?'<div class="follow">'+sub+'</div>':'');
  }).join('');
}
function expectedFees(n,m){
  const choice=n.choices[n.pick];
  if(!choice)return 0;
  let sum=n.mass*m.cost[n.pick];
  for(const child of choice.children.values())sum+=expectedFees(child,m);
  return sum;
}
function lesson(){
  const {root:r,m}=game;
  const avg=expectedFees(r,m)/r.mass;
  const clue=observation(0,'1');
  const threshold=m.win+m.loss ? pct(m.loss/(m.win+m.loss)) : t('All actions pay £0 before fees','两项行动费前均为 £0');
  const pairZero=stage && r.choices[0]?.oneGain===0 && r.choices[1]?.oneGain===0;
  const heading=stage?(pairZero?t('Two clues worth £0 alone','两条单独价值为零的线索'):
    t('Which gate should you check first?','先查哪一处，还是直接决定？')):
    t('How much is certainty worth?','真相最多值多少钱？');
  const note=(stage?t('Success if A is open','若 A 畅通，成功率')+' '+pct(clue.good/clue.mass):
    t('Value of perfect information','完全预知的价值')+' '+gbp(r.cap/r.mass))+
    ' · '+t('Break-even','盈亏平衡点')+' '+threshold;
  const unavailable=t('Over budget','超预算');
  const plan=t('Start with ','第一步选')+name(r.pick)+' · '+
    t('Expected fees ','平均勘测费 ')+gbp(avg);
  return `<div class="readout"><h3>${heading}</h3>
  <p class="note">${note}</p>
  <div class="result"><b>${t('Best opening plan · net','开局最优方案 · 期望净收益')} · ${gbp(r.best/r.mass)}</b><p>${plan}</p>${branches(r)}</div>
  <div class="lab"><h3>${t('When does certainty win?','真相降到多少钱值得买？')}</h3>
  <p class="note">${t('Rewind to the start. Change the price of a perfect survey. Your score stays put.','回到开局试试另一份全查报价。原评分不变。')}</p>
  <input type="range" min="0" max="${Math.max(1,m.budget,m.cost.at(-1))}" step="1" value="${game.quote}" id="fee" aria-label="${t('Full survey price','全查报价')}">
  <div id="estimate" aria-live="polite">${priceLab(game.quote)}</div>
  <button class="secondary" data-go="practice">${t('Try this price · same draw','按此报价重试 · 保留原抽样')}</button></div>
  <details><summary>${t('God mode · inspect the maths','上帝视角 · 查验计算')}</summary>
  ${line(t('Best immediate action','立即行动的最优期望值'),gbp(r.stop/r.mass))}
  ${line(t('Free perfect foresight','免费预知后的期望值'),gbp(r.good*m.win/r.mass))}
  ${line(t('Value of perfect information','完美信息的价值'),gbp(r.cap/r.mass))}
  <p>${t('Gross value of a single clue before its fee','单独一条信息的价值，未扣成本')}</p>
  ${r.choices.map((c,i)=>line(name(i),c?gbp(c.oneGain/r.mass):unavailable)).join('')}
  <p>${t('Expected net by first purchase, including all fees and optimal follow-up','以不同调查开局，扣除费用并按最优策略继续的期望净收益')}</p>
  ${r.choices.map((c,i)=>line(name(i),c?gbp(c.score/r.mass):unavailable)).join('')}</details></div>`;
}
function sandbox(){
  const {m}=game;
  const field=(id,label,value)=>`<label>${label}
    <input required type="number" min="0" max="10000000" step="1" inputmode="numeric" name="${id}" value="${value}"></label>`;
  return `<details class="tune"><summary>${t('Challenge the model','挑战模型')} <span>${t('Set your own prices and budget','自定预算和价格')}</span></summary>
    <form id="settings">
      <p>${t('Keep the same probabilities. Enter whole pounds from 0 to 10,000,000. A new round draws a fresh world.',
       '保留各项概率，金额可填 0 至 10,000,000 的整数英镑。开始新一轮时重新抽取世界。')}</p>
      <div class="inputs">
        ${field('win',t('Success gain','成功收益'),m.win)}
        ${field('loss',t('Failure cost','失败损失'),m.loss)}
        ${field('budget',t('Survey budget','勘测预算'),m.budget)}
        ${tests().map(([,label],i)=>field('cost'+i,label,m.cost[i])).join('')}
      </div>
      <div class="actions"><button class="primary" type="submit">${t('Play these terms','按此设定开局')}</button>
        <button class="plain" type="button" data-go="inspect">${t('Preview optimal plan','预览最优策略')}</button>
        <button class="plain" type="button" data-go="defaults">${t('Fill defaults','填入默认值')}</button>
      </div>
      <div id="preview" aria-live="polite"></div>
    </form></details>`;
}
function bindSettings(){
  const form=$('#settings');
  const amount=id=>form.elements.namedItem(id).valueAsNumber;
  const settings=()=>({win:amount('win'),loss:amount('loss'),budget:amount('budget'),
    cost:game.m.cost.map((_,i)=>amount('cost'+i))});
  const preview=$('#preview');
  form.oninput=()=>preview.innerHTML='';
  form.onsubmit=e=>{
    e.preventDefault();
    start(stage,undefined,undefined,settings());
    drawUI();
    window.scrollTo(0,0);
  };
  form.querySelector('[data-go="defaults"]').onclick=()=>{
    const m=missions()[stage];
    for(const k of ['win','loss','budget'])form.elements.namedItem(k).value=m[k];
    m.cost.forEach((v,i)=>form.elements.namedItem('cost'+i).value=v);
    form.oninput();
  };
  form.querySelector('[data-go="inspect"]').onclick=()=>{
    if(!form.reportValidity())return;
    const m={...game.m,...settings()}, r=solve(m);
    preview.innerHTML=`<div class="result"><b>${bestMoves(r).join(' / ')} · ${gbp(r.best/r.mass)}</b>
      ${line(t('Gain over deciding immediately','相对立即决策的期望增益'),gbp((r.best-r.stop)/r.mass))}
      ${branches(r)}</div>`;
  };
}
const demoTerms={prior:50,accuracy:80,copy:0,win:1000,loss:4000,budget:80,a:20,b:60};
let terms={...demoTerms}, personalTitle='';
function labView(){
  const field=(id,label,max=10000000)=>`<label>${label}
    <input required type="number" min="0" max="${max}" step="1" inputmode="numeric"
      name="${id}" value="${terms[id]}"></label>`;
  return `<div class="intro"><div class="tag">${t('03 / Your decision','03 / 你的决策')}</div>
  <h1>${t('Two reports. How many sources?','两份报告，几个来源？')}</h1>
  <p>${t('Try a decision of your own. You can act, walk away for £0, or pay for evidence. Maximise expected net value.',
  '用自己的问题试一次。行动、放弃（收益为 £0），或付费调查。目标是让期望净收益最高。')}</p></div>
  <div class="grid workbench"><form id="terms" class="box">
    <label>${t('Your decision · optional, kept on this page','决策名称 · 可选，仅留在本页')}
    <input id="title" type="text" maxlength="100" placeholder="${t('Should we launch a pilot?','要不要启动试点？')}"></label>
    <div class="inputs">
      ${field('prior',t('Success chance %','先验成功率 %'),100)}
      ${field('win',t('Gain if right £','成功收益 £'))}
      ${field('loss',t('Loss if wrong £','失败损失 £'))}
      ${field('budget',t('Survey budget £','调查预算 £'))}
      ${field('a',t('Report A £','报告 A 价格 £'))}
      ${field('b',t('Report B £','报告 B 价格 £'))}
      ${field('accuracy',t('Accuracy %','准确率 %'),100)}
    </div>
    <p class="note">${t('Both reports have the same accuracy for success and failure. Enter whole percentages and pounds. Fees come out of the survey budget.',
     '两份报告的准确率相同，判断成功和失败的准确率也相同。百分数和金额均填整数。调查费受预算限制。')}</p>
    <div class="dependency"><label for="copy">${t('Chance of a shared reading','共用同一次观测的概率')} <output id="share">${terms.copy}%</output></label>
    <input id="copy" name="copy" type="range" min="0" max="100" value="${terms.copy}">
    <div class="row"><small>${t('Independent','独立观测')}</small><small>${t('Exact copy','完全重复')}</small></div>
    <p class="note">${t('Drag to change only the source relationship. Otherwise the reports are independent given the outcome.',
      '拖动只改变来源关系。未共用观测时，给定真实结果，两份报告彼此独立。')}</p></div>
    <button type="button" class="plain" id="example">${t('Restore example','恢复示例')}</button>
  </form><div>
    <div id="answer" aria-live="polite"></div>
    <button class="secondary" id="save">${t('Save decision record ↓','保存决策记录 ↓')}</button>
    <p class="note">${t('Uses the assumptions you enter. Risk preferences, delays and uncertain input estimates are outside this model.',
     '结论取决于你填入的假设。模型未纳入风险偏好、等待成本或输入估计本身的不确定性。')}</p>
  </div></div>`;
}
function labAction(k){
  if(typeof k==='number')return t('Buy report ','购买报告 ')+(k?'B':'A');
  return k==='send'?t('Act','行动'):t('Walk away','放弃');
}
function labPath(n){
  const choice=n.choices[n.pick];
  if(!choice)return '';
  const key=n.pick?'B':'A';
  return [...choice.children].map(([v,child])=>{
    const label=key+(v==='1'?t(' positive',' 看好'):t(' negative',' 不看好'));
    return '<div class="follow">'+line(label+' · '+t('success ','成功率 ')+pct(child.good/child.mass),labAction(child.pick))+labPath(child)+'</div>';
  }).join('');
}
function labResult(params){
  const model=reportModel(params),r=solve(model);
  const positives=model.worlds.filter(w=>w.signals.every(v=>v==='1'));
  const mass=positives.reduce((sum,w)=>sum+w.weight,0);
  const good=positives.reduce((sum,w)=>sum+(w.safe?w.weight:0),0);
  const agreement=mass?pct(good/mass):t('Impossible','不会发生');
  const buy=buyingRanges(params,solve).filter(v=>v.buy);
  const ranges=buy.map(v=>v.start===v.end?v.start+'%':v.start+'–'+v.end+'%').join(' / ');
  const gain=(r.best-r.stop)/r.mass;
  const money=n=>n>0&&n<0.005?'&lt; £0.01':gbp(n);
  const tie=[0,r.send,...r.choices.filter(Boolean).map(c=>c.score)].filter(s=>s===r.best).length>1;
  return `<section class="answerHead"><small>${t('Best first move','最优第一步')}</small>
    <h2>${labAction(r.pick)}${tie?t(' · tied',' · 并列'):''}</h2>
    ${line(t('Success if both report positive','两份都看好时的成功率'),agreement)}
    ${line(t('Best expected net','最优期望净收益'),gbp(r.best/r.mass))}
    ${line(t('Gain over deciding now','比立即决定多赚的期望值'),money(gain))}</section>
    <div class="result"><b>${t('When is evidence worth buying?','什么情况下值得花钱调查？')}</b>
    <p>${buy.length?t(`Buying first strictly improves the decision at shared-reading probabilities of ${ranges}.`,
       `共用观测概率为 ${ranges} 时，先调查的期望净收益严格高于立即决定。`):
       t('At every setting, deciding now is at least as good.','所有设置下，立即决定的期望净收益都不低于先调查。')}</p>
    <p>${t('All 101 whole percentages checked. Other inputs held fixed.','已逐一验算 101 个整数百分比，其他输入保持不变。')}</p></div>
    <div class="comparison"><h3>${t('Compare first moves','比较第一步')}</h3>
    <p class="note">${t('Expected net with optimal follow-up. Each fee is charged only when incurred.','按后续最优选择计算期望净收益，仅扣实际发生的费用。')}</p>
    ${line(labAction('send'),gbp(r.send/r.mass))}${line(labAction('hold'),gbp(0))}
    ${r.choices.map((c,i)=>line(labAction(i),c?gbp(c.score/r.mass):t('Over budget','超预算'))).join('')}
    ${typeof r.pick==='number'?'<h3>'+t('If you follow this plan','按此方案继续')+'</h3>'+labPath(r):''}</div>`;
}
function bindLab(){
  const form=$('#terms');
  $('#title').value=personalTitle;
  function update(){
    personalTitle=$('#title').value;
    $('#share').textContent=$('#copy').value+'%';
    const valid=form.checkValidity();
    $('#save').disabled=!valid;
    if(!valid){
      $('#answer').textContent=t('Check the highlighted amounts. Use whole pounds from 0 to 10,000,000 and percentages from 0 to 100.',
        '请检查标出的输入框。英镑填 0 至 10,000,000 的整数，百分比填 0 至 100 的整数。');
      return;
    }
    for(const k of Object.keys(terms))terms[k]=form.elements.namedItem(k).valueAsNumber;
    $('#answer').innerHTML=labResult(terms);
  }
  form.onsubmit=e=>e.preventDefault();
  form.oninput=update;
  $('#example').onclick=()=>{terms={...demoTerms};personalTitle='';drawUI();};
  $('#save').onclick=()=>{
    const rows=Object.keys(terms).map(k=>k+' = '+terms[k]);
    const assumptions=t('GBP, whole percentages. Shared observation with probability copy%, otherwise conditionally independent. Equal symmetric accuracy. Maximise expected net. Display rounded to pennies.',
      '金额单位为英镑，概率为百分数。copy 为共用观测的概率，其余情况按给定真实结果后相互独立处理。两报告正确率相同且对称。目标为最高期望净收益，显示值保留至便士。');
    const body=['ENOUGH. / '+personalTitle,assumptions,...rows,'',$('#answer').innerText].join('\n');
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}));
    link.download='ENOUGH-decision.txt';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  };
  update();
}

function drawUI(){
  document.documentElement.lang=zh?'zh':'en';
  const header=`<header><span class="logo">ENOUGH<i>.</i></span>
  <nav>${[t('01 / Ice','01 冰下'),t('02 / Rift','02 裂谷'),t('03 / Your call','03 自定义')].map((x,i)=>`<button data-go="m${i}" class="${stage===i?'active':''}" aria-pressed="${i===stage}">${x}</button>`).join('')}</nav>
  <button class="lang" data-go="lang">${zh?'EN':'中文'}</button></header>`;
  if(stage===2){
    $('#app').innerHTML=header+labView();
    bindLab();
    return;
  }
  const {n,done,m}=game;
  const headline=done?t('Good decision or good luck?','好决策，还是好运气？'):
    stage?t('How much do you need to know?','你需要知道多少才够？'):t('What would you pay for certainty?','你愿意为确定性付多少钱？');
  const prior=pct(game.root.good/game.root.mass);
  const desc=stage?t('Your probe must pass both independent ice gates. One blockage ends the expedition.','探测器要穿过两处独立的冰下通道。任何一处封堵都会导致任务失败。'):
    t(`The passage has a ${prior} chance of being open. Will you pay to look first?`,`冰下暗道有 ${prior} 的概率畅通。你愿意先花钱看一眼吗？`);
  $('#app').innerHTML=header+`
  <div class="intro"><div class="tag">${t('Decision lab / Expedition','决策实验室 / 极地探险')} 0${stage+1}${game.practice?t(' · Practice · original draw',' · 练习 · 沿用原抽样'):game.custom?t(' · Custom',' · 自定参数'):''}</div>
  <h1>${headline}</h1><p>${done?t('Your choices are scored against the information available at the time.','我们只用选择当时已有的信息评价你的决定。'):desc}</p></div>
  <div class="goal">${t('Goal · Maximise average net earnings over repeated trips, after survey fees.','评分目标 · 让多次探险扣除勘测费后的平均净收益最高。')}</div>
  ${sandbox()}
  <div class="grid"><div><div class="frame">${sectionArt()}<div class="bar">
  ${[[done?t('Odds at decision','决策时成功率'):t('Current odds','当前成功率'),pct(n.good/n.mass),''],[t('Success','成功收益'),'+'+gbp(m.win),'win'],[t('Failure','失败损失'),gbp(-m.loss),'loss']].map(([l,v,c])=>`<div><small>${l}</small><b class="${c}">${v}</b></div>`).join('')}</div></div>
  ${done?'<div class="note">'+[...game.log.map(e=>name(e.i)+' · '+reading(e.i,e.signal)),name(done)].join(' → ')+'</div>':''}
  <div class="desktopLesson"></div></div>
  <div class="box" aria-live="polite">${done?verdict():testPanel()}</div></div>
  ${done?lesson():''}
  <footer><span>${t('Fictional scenarios · Expected net value · GBP','虚构场景 · 按期望净收益评分 · 英镑')}</span><button class="plain" data-go="reset">${t('Reset prices & redraw ↻','恢复原价并重新抽取 ↻')}</button></footer>`;
  if(done&&innerWidth>850) $('.desktopLesson').append($('.readout'));
  if(done)$('#fee').oninput=e=>{
    game.quote=Number(e.target.value);
    $('#estimate').innerHTML=priceLab(game.quote);
  };
  bindSettings();
  if(!done)$('.box details').ontoggle=e=>memoOpen=e.target.open;
}
$('#app').addEventListener('click',e=>{
  const cmd=e.target.closest('[data-go]')?.dataset.go;
  if(!cmd||cmd==='inspect'||cmd==='defaults')return;
  if(cmd==='lang')zh=!zh;
  else if(cmd==='practice')start(stage,game.quote,game.real,game.m);
  else if(cmd==='reset')start(stage);
  else if(cmd==='next'){if(stage===1)stage=2;else start(1);}
  else if(cmd.startsWith('m')){if(stage===Number(cmd[1]))return;
    if(cmd==='m2')stage=2;else start(Number(cmd[1]));}
  else if(cmd==='flip'){
    const g=game;
    g.shown=g.shown===g.real?g.n.ids.find(i=>g.m.worlds[i].safe!==g.m.worlds[g.real].safe):g.real;
  }else{act(/^\d$/.test(cmd)?Number(cmd):cmd);if(game.done)window.scrollTo(0,0);return;}
  drawUI();
  if(cmd!=='lang')window.scrollTo(0,0);
});
start(0);
drawUI();
