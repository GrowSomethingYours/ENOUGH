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
  if(p===50)return t('At 50% accuracy for both outcomes, neither report tells you anything about the chance of success.','如果对成败的判断都只有一半准确，两份报告都帮不上忙，成功率不会变。');
  if(p<50)return t(`The reports point the other way. Reverse each verdict and the accuracy becomes ${100-p}%. A negative report is good news.`,`这时要反过来看。把报告的判断倒过来，准确率是 ${100-p}%。报告不看好，反倒是好消息。`);
  return '';
}
function labView(){
  const field=(id,label,max=10000000)=>`<label>${label}
    <input required type="number" min="0" max="${max}" step="1" inputmode="numeric"
      name="${id}" value="${terms[id]}"></label>`;
  return heading(t('Lab (optional)','实验室（可选）'),
    t('Change the numbers and see if you’d still make the same choice.','改改数字，看看你还会不会做同样的选择。'))+`
  ${treeFrame()}
  <details class="maths tools"><summary>${t('View the maths, edit assumptions or save your decision record','查看计算、修改假设或保存决策记录')}</summary>
  ${line(t('Best average net','最高平均净收益'),'<span id="net"></span>')}
  <div class="grid workbench"><form id="terms" class="box">
    <label>${t('Decision name · optional, stored on this page only','给这次决定起个名字 · 可不填，仅保留在本页')}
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
    <p class="note">${t('Both reports are equally accurate, and each is as good at predicting success as failure. Enter whole percentages and whole pounds. All checks count towards your budget.','两份报告一样准，判断成功和失败的准确率也相同。金额和百分比都填整数。调查费用从预算中扣除。')}</p>
    <div class="dependency"><label for="copy">${t('Prior chance of a shared source','读报告前的同源概率')} <output id="share">${terms.copy}%</output></label>
    <input id="copy" name="copy" type="range" min="0" max="100" value="${terms.copy}">
    <div class="row"><small>${t('Independent','独立观测')}</small><small>${t('Exact copy','完全重复')}</small></div>
    <p class="note">${t('The check always establishes whether the teams used the same observation. Otherwise, for a given trial outcome, their readings are independent.','核查一定能查清两队是否共用一次观测。如果没有共用，在给定试验结果的条件下，两次读数相互独立。')}</p></div>
    <div class="actions">${srcButton('custom',t('Play these terms','按此设定试玩'),'primary')}
    <button type="button" class="plain" id="example">${t('Restore £130 case','恢复 £130 案例')}</button></div>
  </form><div>
    <div id="answer" aria-live="polite"></div>
    <button class="secondary" id="save">${t('Save decision record ↓','保存决策记录 ↓')}</button>
    <p class="note">${t('The result depends on your assumptions. The model leaves out risk preferences, the cost of waiting and uncertainty in your estimates.','结论取决于你填的数值。模型没有考虑你愿意承担多大风险、等待的成本，以及估计本身有多可靠。')}</p>
  </div></div></details>`;
}
function labAction(k){
  if(k===2)return t('Check the source','核查来源');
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
function labResult({params,root:r,audit,ranges,optimal}){
  const agreement=audit?prob2(audit.n.good/audit.n.mass):t('Impossible','不会发生');
  const warning=accuracyNote(params.accuracy);
  const gain=(r.best-r.stop)/r.mass;

  const tie=optimal.length>1;
  return `<section class="answerHead"><small>${t('Best first move · before buying','购买前 · 最优第一步')}</small>
    <h2>${labAction(r.pick)}${tie?t(' · tied',' · 并列'):''}</h2>
    ${line(t('Chance of success if both reports are positive','两份报告都看好时的成功概率'),agreement)}
    ${line(t('Best expected net','最优期望净收益'),labMoney(r.best/r.mass))}
    ${line(t('Expected gain over deciding now','比现在就决定多出的期望收益'),labMoney(gain))}</section>
    ${warning?`<p class="warning">${warning}</p>`:''}
    <div class="result"><b>${t('When is evidence worth buying?','什么情况下值得花钱调查？')}</b>
    <p>${ranges?t(`Checking first gives a higher expected net return when the chance of a shared source is ${ranges}.`,`当两份报告同源的概率为 ${ranges} 时，先调查的期望净收益更高。`):
       t('At every setting tested, deciding now does at least as well as checking first.','在所有测试过的设置下，直接决定的期望净收益都不低于先调查。')}</p>
    <p>${t('We tested all 101 whole percentages from 0% to 100%, keeping everything else fixed.','其他条件不变，从 0% 到 100%，每隔一个百分点都算了一次。')}</p></div>
    ${auditPanel(audit,params)}
    <div class="comparison"><h3>${t('Compare first moves','比较第一步')}</h3>
    <p class="note">${t('These figures assume the best choice at each later step. Only checks you actually make are charged.','假设之后每一步都选最划算的方案。只扣实际做过的调查费用。')}</p>
    ${line(labAction('send'),labMoney(r.send/r.mass))}${line(labAction('hold'),gbp(0))}
    ${r.choices.map((c,i)=>line(labAction(i),c?labMoney(c.score/r.mass):t('Over budget','超预算'))).join('')}
    ${typeof r.pick==='number'?'<h3>'+t('If you follow this plan','按此方案继续')+'</h3>'+labPath(r):''}</div>`;
}
function bindLab(){
  const form=$('#terms');
  $('#title').value=personalTitle;
  let result;
  const tree=bindTree(budget=>{
    form.elements.namedItem('budget').value=budget;
    update();
  });
  function update(){
    personalTitle=$('#title').value;
    $('#share').textContent=$('#copy').value+'%';
    validateNumbers(form);
    const valid=form.checkValidity();
    $('#save').disabled=!valid;
    $('[data-go="src-custom"]').disabled=!valid;
    $('#cap').hidden=true;
    if(!valid){
      result=null;
      tree.clear();
      $('#answer').textContent=t('Check the highlighted entries. Avoid exponential notation. Use whole pounds from 0 to 10,000,000 and percentages from 0 to 100.',
        '请检查标出的输入框，不使用科学计数法。英镑填 0 至 10,000,000 的整数，百分比填 0 至 100 的整数。');
      return;
    }
    for(const k of Object.keys(terms))terms[k]=form.elements.namedItem(k).valueAsNumber;
    const target=terms.budget===130?129:130;
    $('#cap').hidden=Object.keys(pilot).some(k=>k!=='budget'&&terms[k]!==pilot[k]);
    $('#cap').textContent=t('Try a budget of ','试试预算 ')+gbp(target)+' →';
    $('#cap').onclick=()=>{form.elements.namedItem('budget').value=target;update();};
    result=analyse(terms);
    $('#answer').innerHTML=labResult(result);
    tree.show(result);
  }
  form.onsubmit=e=>e.preventDefault();
  form.oninput=update;
  $('#example').onclick=()=>{
    terms={...pilot};
    personalTitle='';
    guess=null;
    drawUI();
    $('.tools').open=true;
    $('#title').focus();
  };
  $('#save').onclick=()=>{
    if(!result)return;
    const body=decisionReceipt(result);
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
  const status=auditStatus(z,p);
  return `<section class="result"><b>${t('If both reports are already positive','如果已经读到两份好消息')}</b>
    ${line(t('Chance of a shared source after two positive reports','两份报告都看好后的同源概率'),prob2(shared/n.mass))}
    ${line(t('Break-even price for a source check, ignoring the budget','不考虑预算时，核查来源最多值多少钱'),'≈ '+auditPrice(value/n.mass))}
    ${left>=0?line(t('Remaining budget','剩余预算'),gbp(left)):''}
    ${line(t('Next move','下一步'),status)}
    ${[...branches].map(([k,b])=>line(srcLabel(k)+' · '+prob2(b.good/b.mass),labAction(b.pick))).join('')}
    <p>${t('After two positive reports, this is the fee at which checking the source and deciding now have the same expected return. You’ve already paid for both reports.','两份报告都看好时，按这个价格核查，和直接决定的期望收益相同。两份报告的钱已经花了。')}</p></section>`;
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
function decisionReceipt({params:p,root:r,ranges,optimal:best,audit:z}){
  const rows=['ENOUGH.  /  '+t('Decision record','决策记录')];
  if(personalTitle.trim())rows.push(personalTitle.trim());
  const heading=label=>rows.push('',label,'─'.repeat(26));
  heading(t('Current plan · before buying','当前试算 · 尚未购买'));
  rows.push(t('Best first move · ','最优第一步 · ')+best.map(labAction).join(' / '),
    t('Best expected net · ','最优期望净收益 · ')+labMoney(r.best/r.mass),
    t('Improvement over deciding now · ','比立即决定多赚的期望值 · ')+labMoney((r.best-r.stop)/r.mass));
  if(typeof r.pick==='number')rows.push('',t('One optimal plan · ','一条最优路径 · ')+labAction(r.pick),...receiptPath(r));
  rows.push('',...receiptTerms(p));
  if(accuracyNote(p.accuracy))rows.push(accuracyNote(p.accuracy));
  heading(t('When would the decision change?','什么条件会改变决定？'));
  rows.push(ranges?t('Checking first gives a higher expected return at these prior probabilities of a shared source','先调查更划算时，读报告前的同源概率范围为')+ranges:
    t('Checking first never beats deciding now at the probabilities tested.','在测试过的同源概率中，先调查的期望收益都没有超过直接决定。'),
    t('All other settings held fixed. Checked in steps of one percentage point.','其他条件不变，每隔一个百分点算一次。'));
  if(z){
    rows.push('',t('If both reports are positive','如果两份报告都看好'),
      t('Chance of sharing · ','同源后验 · ')+prob2(z.shared/z.n.mass),
      t('Break-even audit fee before budget limits ≈ ','未计预算限制的核查临界价 ≈ ')+auditPrice(z.value/z.n.mass),
      (z.left>=0?t('Budget left · ','预算余额 · ')+gbp(z.left)+'   ·   ':'')+auditStatus(z,p));
    for(const [k,b] of z.branches)rows.push('  '+srcLabel(k)+' · '+t('Success ','成功率 ')+prob2(b.good/b.mass)+' → '+labAction(b.pick));
  }else rows.push(t('These settings rule out two positive reports.','按当前设置，两份报告不可能同时看好。'));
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
      tr.done?t('Realised net · ','实际净收益 · ')+gbp(tripCash(tr)):t('The round ended before you made a final decision.','本局结束时，你还没有做最后的决定。'));
  }
  rows.push('',t('Model assumptions','模型假设'),
    t('The goal is to maximise expected profit after costs. Both reports have the same accuracy for either outcome.','目标是让扣费后的期望收益最高。两份报告一样准，判断成败的准确率也相同。'),
    t('A shared observation produces identical readings. Otherwise the readings are independent given the trial outcome.','同源时，两份报告的读数完全相同。不同源时，给定试验结果，两次读数相互独立。'),
    t('The source check always tells you whether the observation was shared.','核查一定能查清两队是否用了同一次观测。'));
  return rows.join('\n')+'\n';
}
