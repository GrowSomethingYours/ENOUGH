'use strict';
let terms={...pilot}, personalTitle='';

// All report scores use mass 10^8. Keep all meaningful digits, including
// differences smaller than a penny, without displaying binary float noise.
function labMoney(n){
  const abs=Math.abs(n);
  return (n<0?'−':'')+'£'+abs.toLocaleString('en-GB',{
    minimumFractionDigits:Number.isInteger(abs)?0:2, maximumFractionDigits:8
  });
}
function accuracyNote(p){
  if(p===50)return t('At 50% symmetric accuracy the reports give no information about success.',
    '正反两类准确率均为 50% 时，报告不会改变成功概率。');
  if(p<50)return t(`The signals run in reverse. Reading each answer backwards gives ${100-p}% accuracy. A negative report favours success.`,
    `这是反向信号。把每次报告的判断反过来读，准确率为 ${100-p}%。不看好反而支持成功。`);
  return '';
}
function labView(){
  const field=(id,label,max=10000000)=>`<label>${label}
    <input required type="number" min="0" max="${max}" step="1" inputmode="numeric"
      name="${id}" value="${terms[id]}"></label>`;
  return `<div class="intro"><div class="tag">${t('03 / Your decision','03 / 你的决策')}</div>
  <h1 tabindex="-1">${t('Two reports. How many sources?','两份报告，几个来源？')}</h1>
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
      ${field('audit',t('Source audit £','核查来源 £'))}
      ${field('accuracy',t('Accuracy %','准确率 %'),100)}
    </div>
    <button type="button" class="plain" id="cap"></button>
    <p class="note">${t('Both reports have the same accuracy for success and failure. Enter whole percentages and pounds. Fees come out of the survey budget.',
     '两份报告的准确率相同，判断成功和失败的准确率也相同。百分数和金额均填整数。调查费受预算限制。')}</p>
    <div class="dependency"><label for="copy">${t('Prior chance of sharing','同源先验概率')} <output id="share">${terms.copy}%</output></label>
    <input id="copy" name="copy" type="range" min="0" max="100" value="${terms.copy}">
    <div class="row"><small>${t('Independent','独立观测')}</small><small>${t('Exact copy','完全重复')}</small></div>
    <p class="note">${t('An audit reveals only whether a reading was copied. Separate readings are independent given the outcome.',
      '核查能完全查明是否同源。未共用观测时，给定真实结果，两份报告彼此独立。')}</p></div>
    <div class="actions">${srcButton('custom',t('Play these terms','按此设定试玩'),'primary')}
    <button type="button" class="plain" id="example">${t('Restore £130 case','恢复 £130 案例')}</button></div>
  </form><div>
    <div id="answer" aria-live="polite"></div>
    <button class="secondary" id="save">${t('Save decision receipt ↓','保存决策收据 ↓')}</button>
    <p class="note">${t('Uses the assumptions you enter. Risk preferences, delays and uncertain input estimates are outside this model.',
     '结论取决于你填入的假设。模型未纳入风险偏好、等待成本或输入估计本身的不确定性。')}</p>
  </div></div>`;
}
function labAction(k){
  if(k===2)return t('Audit source','核查来源');
  if(typeof k==='number')return t('Buy report ','购买报告 ')+(k?'B':'A');
  return k==='send'?t('Act','行动'):t('Walk away','放弃');
}
function labPath(n){
  const choice=n.choices[n.pick];
  if(!choice)return '';
  const key=n.pick?'B':'A';
  return [...choice.children].map(([v,child])=>{
    const label=n.pick===2?srcLabel(v):key+(v==='1'?t(' positive',' 看好'):t(' negative',' 不看好'));
    return '<div class="follow">'+line(label+' · '+t('success ','成功率 ')+pct(child.good/child.mass),labAction(child.pick))+labPath(child)+'</div>';
  }).join('');
}
function worthBuying(params){
  const buy=buyingRanges(params,solve).filter(v=>v.buy);
  return buy.map(v=>v.start===v.end?v.start+'%':v.start+'–'+v.end+'%').join(' / ');
}
function labResult(params){
  const model=reportModel(params),r=solve(model);
  const audit=afterAgreement(params,solve);
  const agreement=audit?prob2(audit.n.good/audit.n.mass):t('Impossible','不会发生');
  const warning=accuracyNote(params.accuracy);
  const ranges=worthBuying(params);
  const gain=(r.best-r.stop)/r.mass;

  const tie=[0,r.send,...r.choices.filter(Boolean).map(c=>c.score)].filter(s=>s===r.best).length>1;
  return `<section class="answerHead"><small>${t('Best first move · before buying','购买前 · 最优第一步')}</small>
    <h2>${labAction(r.pick)}${tie?t(' · tied',' · 并列'):''}</h2>
    ${line(t('Success if both report positive','两份都看好时的成功率'),agreement)}
    ${line(t('Best expected net','最优期望净收益'),labMoney(r.best/r.mass))}
    ${line(t('Gain over deciding now','比立即决定多赚的期望值'),labMoney(gain))}</section>
    ${warning?`<p class="warning">${warning}</p>`:''}
    <div class="result"><b>${t('When is evidence worth buying?','什么情况下值得花钱调查？')}</b>
    <p>${ranges?t(`Buying first strictly improves the decision at shared-reading probabilities of ${ranges}.`,
       `共用观测概率为 ${ranges} 时，先调查的期望净收益严格高于立即决定。`):
       t('At every setting, deciding now is at least as good.','所有设置下，立即决定的期望净收益都不低于先调查。')}</p>
    <p>${t('All 101 whole percentages checked. Other inputs held fixed.','已逐一验算 101 个整数百分比，其他输入保持不变。')}</p></div>
    ${auditPanel(audit,params)}
    <div class="comparison"><h3>${t('Compare first moves','比较第一步')}</h3>
    <p class="note">${t('Expected net with optimal follow-up. Each fee is charged only when incurred.','按后续最优选择计算期望净收益，仅扣实际发生的费用。')}</p>
    ${line(labAction('send'),labMoney(r.send/r.mass))}${line(labAction('hold'),gbp(0))}
    ${r.choices.map((c,i)=>line(labAction(i),c?labMoney(c.score/r.mass):t('Over budget','超预算'))).join('')}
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
    $('[data-go="src-custom"]').disabled=!valid;
    $('#cap').hidden=true;
    if(!valid){
      $('#answer').textContent=t('Check the highlighted amounts. Use whole pounds from 0 to 10,000,000 and percentages from 0 to 100.',
        '请检查标出的输入框。英镑填 0 至 10,000,000 的整数，百分比填 0 至 100 的整数。');
      return;
    }
    for(const k of Object.keys(terms))terms[k]=form.elements.namedItem(k).valueAsNumber;
    const target=terms.budget===130?129:130;
    $('#cap').hidden=Object.keys(pilot).some(k=>k!=='budget'&&terms[k]!==pilot[k]);
    $('#cap').textContent=t('Try a budget of ','试试预算 ')+gbp(target)+' →';
    $('#cap').onclick=()=>{form.elements.namedItem('budget').value=target;update();};
    $('#answer').innerHTML=labResult(terms);
  }
  form.onsubmit=e=>e.preventDefault();
  form.oninput=update;
  $('#example').onclick=()=>{
    terms={...pilot};
    personalTitle='';
    drawUI();
    $('#title').focus();
  };
  $('#save').onclick=()=>{
    const body=decisionReceipt(terms);
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}));
    link.download='ENOUGH-decision.txt';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  };
  update();
}
// The conditional question has its own budget and a different denominator.
// Keep the decision in integer score units even at sub-penny margins.
function auditPrice(amount){
  return Math.abs(amount-Math.round(amount))<0.005?labMoney(amount):gbp(amount);
}
function auditPanel(z,p){
  if(!z)return '';
  const {shared,n,value,left,auditNet,branches}=z;
  const status=left<0?t('The pair exceeds the budget.','预算买不起两份报告。'):
    left<p.audit?t('Audit exceeds the remaining budget.','余额不足以核查。'):
    auditNet>n.stop?labAction(2):auditNet===n.stop?t('Audit or decide now · tied','核查或立即决定 · 并列'):labAction(n.pick);
  return `<section class="result"><b>${t('If both reports are already positive','如果已经读到两份好消息')}</b>
    ${line(t('Chance of sharing now','同源后验概率'),prob2(shared/n.mass))}
    ${line(t('Audit break-even fee, ignoring cap','不考虑预算的核查盈亏平衡价'),'≈ '+auditPrice(value/n.mass))}
    ${left>=0?line(t('Remaining budget','剩余预算'),gbp(left)):''}
    ${line(t('Next move','下一步'),status)}
    ${[...branches].map(([k,b])=>line(srcLabel(k)+' · '+prob2(b.good/b.mass),labAction(b.pick))).join('')}
    <p>${t('The fee threshold compares an audit with deciding immediately after two positives. Previous fees are sunk.',
    '临界价比较两份都看好时核查与立刻决定的收益。此前报告费用已经支出。')}</p></section>`;
}
// A plain-text receipt remains readable independently of screen layout.
// Use each round's own assumptions, even after editing the calculator.
function receiptTerms(p){
  return [
    t('Prior success ','成功先验 ')+p.prior+'%   ·   '+t('Prior sharing ','同源先验 ')+p.copy+'%   ·   '+t('Accuracy ','准确率 ')+p.accuracy+'%',
    t('Success ','成功 ')+gbp(p.win)+'   ·   '+t('Failure ','失败 ')+gbp(-p.loss)+'   ·   '+t('Budget ','预算 ')+gbp(p.budget),
    t('Report A ','报告 A ')+gbp(p.a)+'   ·   '+t('Report B ','报告 B ')+gbp(p.b)+'   ·   '+t('Source audit ','核查来源 ')+gbp(p.audit)
  ];
}
function receiptPath(n,indent='  '){
  const choice=n.choices[n.pick];
  if(!choice)return [];
  const label=n.pick===2?'':'AB'[n.pick]+' ';
  return [...choice.children].flatMap(([v,child])=>[
    indent+label+signalLabel(n.pick,v)+' → '+labAction(child.pick),
    ...receiptPath(child,indent+'    ')
  ]);
}
function decisionReceipt(p){
  const r=solve(reportModel(p));
  const ranges=worthBuying(p);
  const rows=['ENOUGH.  /  '+t('Decision receipt','决策收据')];
  if(personalTitle.trim())rows.push(personalTitle.trim());
  const heading=label=>rows.push('',label,'─'.repeat(26));
  heading(t('Current plan · before buying','当前试算 · 尚未购买'));
  const options=['send','hold',...r.choices.map((_,i)=>i)].filter(k=>typeof k!=='number'||r.choices[k]);
  const best=options.filter(k=>score(k,r)===r.best);
  rows.push(t('Best first move · ','最优第一步 · ')+best.map(labAction).join(' / '),
    t('Best expected net · ','最优期望净收益 · ')+labMoney(r.best/r.mass),
    t('Improvement over deciding now · ','比立即决定多赚的期望值 · ')+labMoney((r.best-r.stop)/r.mass));
  if(typeof r.pick==='number')rows.push('',t('One optimal plan · ','一条最优路径 · ')+labAction(r.pick),...receiptPath(r));
  rows.push('',...receiptTerms(p));
  if(accuracyNote(p.accuracy))rows.push(accuracyNote(p.accuracy));
  heading(t('When would the decision change?','什么条件会改变决定？'));
  rows.push(ranges?t('Buying strictly improves expected net at prior sharing probabilities of ','先调查严格优于立即决定的同源先验区间为 ')+ranges:
    t('No tested sharing probability makes buying strictly better.','没有一个同源先验值能让调查严格优于立即决定。'),
    t('Checked in 1% steps with all other inputs fixed.','其他参数不变，按 1% 的步长逐一计算。'));
  const z=afterAgreement(p,solve);
  if(z){
    rows.push('',t('If both reports are positive','如果两份报告都看好'),
      t('Chance of sharing · ','同源后验 · ')+prob2(z.shared/z.n.mass),
      t('Break-even audit fee before budget limits ≈ ','未计预算限制的核查临界价 ≈ ')+auditPrice(z.value/z.n.mass),
      z.left<0?t('The reports alone exceed the budget.','两份报告合计已超预算。'):
      t('Budget left · ','预算余额 · ')+gbp(z.left)+'   ·   '+(z.left<p.audit?t('Audit unaffordable','余额不足以核查'):
      z.auditNet>z.n.stop?labAction(2):z.auditNet===z.n.stop?t('Audit or decide now · tied','核查与直接决定并列'):labAction(z.n.pick)));
    for(const [k,b] of z.branches)rows.push('  '+srcLabel(k)+' · '+t('Success ','成功率 ')+prob2(b.good/b.mass)+' → '+labAction(b.pick));
  }else rows.push(t('Two positive reports are impossible.','两份都看好不可能发生。'));
  if(commitment){
    const desk=afterAgreement(pilot,solve);
    heading(t('Original choice · both reports already paid for','原题选择 · 两份报告已付费且都看好'));
    rows.push(t('You chose · ','你的选择 · ')+labAction(commitment==='audit'?2:commitment),...receiptTerms(pilot),
      t('Chance of sharing after agreement · ','同源后验 · ')+prob2(desk.shared/desk.n.mass),
      t('Audit value before budget limits ≈ ','核查价值（未计预算限制）≈ ')+gbp(desk.value/desk.n.mass),
      t('Budget left · ','预算余额 · ')+gbp(desk.left),
      t('Act now · ','直接行动 · ')+gbp(desk.n.send/desk.n.mass),
      t('Audit then choose, net of audit fee · ','核查后决定，已扣核查费 · ')+labMoney(Number((desk.auditNet/desk.n.mass).toFixed(2))));
  }
  if(expedition){
    const tr=expedition;
    heading(t('Last round','上轮试玩'));
    rows.push(...receiptTerms(tr.params),historyText(tr)||t('No purchases','尚未购买'),
      t('Remaining · ','余额 · ')+gbp(tr.n.budget),
      t('Optimal expected net at start · ','开局最优期望净收益 · ')+labMoney(tr.root.best/tr.root.mass),
      tr.done?t('Realised net · ','实际净收益 · ')+gbp(tripCash(tr)):t('Round ended before a final choice.','结束时尚未作出最终决定。'));
  }
  rows.push('',t('Model assumptions','模型假设'),
    t('Maximise expected net GBP. Both reports have equal symmetric accuracy.','目标是最高期望净收益。两份报告判断成功和失败的准确率均相同。'),
    t('A shared reading is copied exactly. Separate readings are independent given the outcome.','同源时完全复制观测，异源时给定结果两次观测独立。'),
    t('An audit identifies the source relationship perfectly.','核查可完全确定是否同源。'));
  return rows.join('\n')+'\n';
}
