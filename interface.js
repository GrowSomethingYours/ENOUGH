'use strict';
const $=s=>document.querySelector(s);
let zh=navigator.language.startsWith('zh'),stage=0, game, memoOpen=false;
const t=(en,cn)=>zh?cn:en;
const gbp=n=> (n<0?'−':'')+'£'+Math.abs(n).toLocaleString('en-GB',{maximumFractionDigits:2});
const pct=n=>Number((n*100).toFixed(1))+'%';
function start(i){
  stage=i;
  const m=missions()[i],root=solve(m);
  let draw=Math.random()*root.mass;
  const real=m.worlds.findIndex(w=>(draw-=w.weight)<0);
  game={m,root,n:root,real,shown:real,log:[],done:null};
  memoOpen=false;
}
function tests(){
  return stage ? [
    ['A',t('West bore','西侧探孔'),t('Reveals gate A exactly.','准确揭示 A 的状态。')],
    ['B',t('East bore','东侧探孔'),t('Reveals gate B exactly.','准确揭示 B 的状态。')],
    ['AB',t('Full survey','联合勘测'),t('Reveals both gates at once.','一次查清两处通道。')]
  ]:[
    ['S',t('Echo sounder','声波探测'),t('80% correct for either gate state.','通或堵，分别有 80% 机会报对。')],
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
    shapes+='<circle cy="210" r="18" fill="'+color+'"/><text y="217" font-size="22" fill="#113740">'+(!v?'?':v==='0'?'✓':'×')+'</text><path d="M0 270v17" stroke="'+color+'"/><text y="310" fill="'+color+'" font-size="19">'+(i?'B':'A')+' · '+label+'</text></g>';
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
