'use strict';
const $=s=>document.querySelector(s);
// English by default for judging; Chinese via header toggle.
let zh=false,stage=0, game;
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
  game.scene=i===0 && repeat==null?'intent':'survey';
  game.intent=null;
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
  return t('Accuracy if open / blocked','畅通 / 封堵时的准确率')+' · '+hit+' / '+reject;
}
function oddsText(){
  if(stage){
    const chance=i=>pct(observation(i,'1').mass/game.root.mass);
    return t('Independent passages · Chance each is clear','两段互不影响 · 每段畅通的概率')+
      ' · A '+chance(0)+' · B '+chance(1);
  }
  return t('Chance the passage is clear for each echo reading','不同回声读数下，通道实际畅通的概率')+' · '+
    ['1','0'].map(v=>{
      const n=observation(0,v);
      return gate(v)+' '+n.good+'/'+n.mass;
    }).join(' · ');
}
function tests(){
  return stage ? [
    ['A',t('West bore','西侧探孔'),t('Find out for sure whether A is clear.','查清 A 段通不通。')],
    ['B',t('East bore','东侧探孔'),t('Find out for sure whether B is clear.','查清 B 段通不通。')],
    ['AB',t('Full survey','联合勘测'),t('Check both passages at once.','一次查清两段通道。')]
  ]:[
    ['S',t('Echo sounder','声波探测'),echoAccuracy()],
    ['X',t('Ice bore','钻孔确认'),t('100% accurate','准确率 100%')]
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
    game.scene="reading";
  }else if(a==='send'||a==='hold'){
    game.done=a;
    game.scene='outcome';
  }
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
function line(label,v){
  return '<div class="line"><span>'+label+'</span><strong>'+v+'</strong></div>';
}
function score(a,n){
  return typeof a==='number'?n.choices[a].score:a==='send'?n.send:0;
}
// After the reveal, reprice only the full survey and solve the original prior.
function bestMoves(n){
  const first=n.choices.flatMap((c,i)=>c && c.score===n.best?[name(i)]:[]);
  if(n.send===n.best)first.unshift(name('send'));
  if(n.best===0)first.unshift(name('hold'));
  return first;
}
function quoteRoot(fee){
  const m=game.m;
  const cost=m.cost.slice();
  cost[cost.length-1]=fee;
  return solve({...m,cost});
}
function priceLab(fee,trial=quoteRoot(fee)){
  const m=game.m;
  const first=bestMoves(trial);
  return line(t('Price to check everything','一次查清的报价'),gbp(fee)+(fee>m.budget?t(' · Over budget',' · 超预算'):''))+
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
  const threshold=m.win+m.loss ? pct(m.loss/(m.win+m.loss)) : t('Both options pay £0 before fees','未扣费用时，两种选择的收益都是 £0');
  const pairZero=stage && r.choices[0]?.oneGain===0 && r.choices[1]?.oneGain===0;
  const heading=stage?(pairZero?t('Two clues, each worth £0 on its own','两条单独看都不值钱的线索'):
    t('Check a passage first, or decide now?','先查哪一段，还是直接决定？')):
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

  <details><summary>${t('Inspect the totals','查看分项计算')}</summary>
  ${line(t('Best expected return if you decide now','现在就决定，最高期望收益'),gbp(r.stop/r.mass))}
  ${line(t('Expected return with perfect information at no cost','免费知道答案时的期望收益'),gbp(r.good*m.win/r.mass))}
  ${line(t('Value of perfect information','完美信息的价值'),gbp(r.cap/r.mass))}
  <p>${t('Value of each clue on its own, before fees','只查一项能带来的收益 · 未扣费')}</p>
  ${r.choices.map((c,i)=>line(name(i),c?gbp(c.oneGain/r.mass):unavailable)).join('')}
  <p>${t('Expected net return for each first step, assuming the best choices thereafter','从不同的第一步出发，后续都选最优方案时的期望净收益')}</p>
  ${r.choices.map((c,i)=>line(name(i),c?gbp(c.score/r.mass):unavailable)).join('')}</details></div>`;
}
function sandbox(){
  const {m}=game;
  const field=(id,label,value)=>`<label>${label}
    <input required type="number" min="0" max="10000000" step="1" inputmode="numeric" name="${id}" value="${value}"></label>`;
  return `<details class="tune"><summary>${t('Custom round','自定义一局')} <span>${t('Set your own prices and budget','自定预算和价格')}</span></summary>
    <form id="settings">
      <p>${t('The probabilities stay the same. Enter whole pounds from 0 to 10,000,000. Starting a round draws a new scenario.','各项概率保持不变。金额请填 0 至 10,000,000 之间的整数英镑。开局后会重新随机抽取情境。')}</p>
      <div class="inputs">
        ${field('win',t('Success gain','成功收益'),m.win)}
        ${field('loss',t('Failure cost','失败损失'),m.loss)}
        ${field('budget',t('Survey budget','勘测预算'),m.budget)}
        ${tests().map(([,label],i)=>field('cost'+i,label,m.cost[i])).join('')}
      </div>
      <div class="actions"><button class="primary" type="submit">${t('Play these terms','按此设定开局')}</button>
        ${game.done?`<button class="plain" type="button" data-go="inspect">${t('Preview a strategy','预览策略')}</button>`:''}
        <button class="plain" type="button" data-go="defaults">${t('Fill defaults','填入默认值')}</button>
      </div>
      <div id="preview" aria-live="polite"></div>
    </form></details>`;
}
// Browsers tolerate tiny step mismatches. Check the text too, since a
// nonzero fractional tail can round away before valueAsNumber is read.
function wholeInput(text, max){
  return /^[0-9]+(?:\.0+)?$/.test(text) && Number(text)<=max;
}
function validateNumbers(form){
  for(const field of form.querySelectorAll('input[type="number"]')){
    const valid=wholeInput(field.value,Number(field.max));
    field.setCustomValidity(valid?'':t('Enter a whole number from 0 to '+field.max+' without exponents.',
      '请输入 0 到 '+field.max+' 之间的整数，不使用科学计数法。'));
  }
}
function bindSettings(){
  const form=$('#settings');
  const amount=id=>form.elements.namedItem(id).valueAsNumber;
  const settings=()=>({win:amount('win'),loss:amount('loss'),budget:amount('budget'),
    cost:game.m.cost.map((_,i)=>amount('cost'+i))});
  const preview=$('#preview');
  form.oninput=()=>{validateNumbers(form);preview.innerHTML='';};
  form.onsubmit=e=>{
    e.preventDefault();
    validateNumbers(form);
    if(!form.reportValidity())return;
    remember();
    start(stage,undefined,undefined,settings());
    game.previewed=!!preview.innerHTML;
    renderStep();
  };
  form.querySelector('[data-go="defaults"]').onclick=()=>{
    const m=missions()[stage];
    for(const k of ['win','loss','budget'])form.elements.namedItem(k).value=m[k];
    m.cost.forEach((v,i)=>form.elements.namedItem('cost'+i).value=v);
    form.oninput();
  };
  if(!game.done)return;
  form.querySelector('[data-go="inspect"]').onclick=()=>{
    validateNumbers(form);
    if(!form.reportValidity())return;
    const m={...game.m,...settings()}, r=solve(m);
    preview.innerHTML=`<div class="result"><b>${bestMoves(r).join(' / ')} · ${gbp(r.best/r.mass)}</b>
      ${line(t('Gain over deciding immediately','相对立即决策的期望增益'),gbp((r.best-r.stop)/r.mass))}
      ${branches(r)}</div>`;
  };
}
