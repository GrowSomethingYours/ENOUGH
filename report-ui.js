'use strict';
// The prediction belongs to the fixed starting case. Editing the calculator
// afterwards cannot rewrite the grade. Null means unanswered, 0 is report A.
const demoTerms=Object.freeze({prior:50,accuracy:80,copy:80,win:1000,loss:4000,budget:80,a:20,b:60});
let terms={...demoTerms}, personalTitle='', prediction=null;

// All report scores use mass 10^8. Keep all meaningful digits, including
// differences smaller than a penny, without displaying binary float noise.
function labMoney(n){
  const abs=Math.abs(n);
  return (n<0?'−':'')+'£'+abs.toLocaleString('en-GB',{
    minimumFractionDigits:Number.isInteger(abs)?0:2, maximumFractionDigits:8
  });
}
function question(){
  const m=demoTerms;
  const option=(key,price)=>`<button class="choice" data-go="pick-${key}">${labAction(key)}
    <span>${price}</span></button>`;
  return `<div class="intro"><div class="tag">${t('03 / Your call','03 / 由你决定')}</div>
  <h1>${t('Two reports. How many sources?','两份报告，几个来源？')}</h1>
  <p>${t('Choose a first move to maximise expected net earnings. After each report you can decide again.',
  '请选出期望净收益最高的第一步。每拿到一份报告，你都能重新决定下一步。')}</p></div>
  <div class="grid challenge">
    <section class="answerHead">
      <small>${t('A pilot project','一项试点计划')}</small>
      <h2>${m.prior}% ${t('chance of success','成功概率')}</h2>
      ${line(t('Gain on success','成功收益'),'+'+gbp(m.win))}
      ${line(t('Loss on failure','失败损失'),gbp(-m.loss))}
      ${line(t('Report budget','报告预算'),gbp(m.budget))}
      <div class="sourceFacts">
      <p>${t(`Each report is ${m.accuracy}% accurate for both successes and failures.`,`无论试点成败，每份报告都有 ${m.accuracy}% 的概率报对。`)}</p>
      <p>${t(`There is an ${m.copy}% chance the reports reuse the same reading. Otherwise their errors are independent given the outcome. You cannot see which source was used.`,
      `两份报告有 ${m.copy}% 的概率共用一次观测。其余情况下，给定真实结果，两份报告的误差独立。你无法看出它们是否同源。`)}</p></div>
    </section>
    <section class="box"><h2>${t('What would you do first?','你的第一步是？')}</h2>
      ${option('send',t('Start now','立即启动'))}${option('hold','£0')}
      ${option(0,gbp(m.a))}${option(1,gbp(m.b))}
      <p class="note">${t('Fees are paid even if you walk away. We assume the best follow-up after your first move.',
      '即使放弃也要付已购报告的费用。评分假定第一步之后采用最优策略。')}</p>
      <button data-go="pick-skip" class="plain">${t('Skip to calculator →','跳过，直接试算 →')}</button>
    </section>
  </div>`;
}
function agreementStats(model){
  const both=model.worlds.filter(w=>w.signals.every(v=>v==='1'));
  const mass=both.reduce((sum,w)=>sum+w.weight,0);
  const good=both.reduce((sum,w)=>sum+(w.safe?w.weight:0),0);
  return {mass,good,display:mass?(100*good/mass).toFixed(2).replace(/\.?0+$/,'')+'%':t('Impossible','不会发生')};
}
function predictionResult(chosen){
  const m=reportModel(demoTerms),r=solve(m);
  const value=score(chosen,r), gap=(r.best-value)/r.mass;
  const {mass,good,display}=agreementStats(m);
  const gross=gbp((good*m.win-(mass-good)*m.loss)/r.mass);
  const fees=gbp(m.cost[0]+m.cost[1]*r.choices[0].children.get('1').mass/r.mass);
  const result=labMoney(r.choices[0].score/r.mass);
  const choice=gap===0?t('Optimal first move','第一步最优'):t('Expected shortfall ','期望差额 ')+labMoney(gap);
  return `<section class="recap" tabindex="-1"><small>${t('Original case · 80% shared','原题 · 80% 共用观测')}</small>
    <h2>${labAction(chosen)} · ${choice}</h2>
    <p>${t(`If both reports are positive, success is ${display} likely. That clears the 80% threshold for acting. Should you pay to find out?`,
      `如果两份都看好，成功率为 ${display}，超过行动所需的 80%。那么，提前花钱查清是否划算？`)}</p>
    <p>${t(`Buy A first and buy B only after a positive A. Act only on two positives. Average return ${gross} less average fees ${fees} gives ${result}. Walking away now pays £0.`,
      `先买 A，A 看好才买 B，两份都看好才行动。平均收益 ${gross} 减去平均费用 ${fees}，净得 ${result}。直接放弃则是 £0。`)}</p>
    <button id="compare" class="plain">${t('Try the same case at 79% shared →','把原题的共用概率改成 79% 试试 →')}</button>
  </section>`;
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
  <h1>${t('Two reports. How many sources?','两份报告，几个来源？')}</h1>
  <p>${t('Try a decision of your own. You can act, walk away for £0, or pay for evidence. Maximise expected net value.',
  '用自己的问题试一次。行动、放弃（收益为 £0），或付费调查。目标是让期望净收益最高。')}</p></div>
  ${prediction==='skip'?'':predictionResult(prediction)}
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
    <button type="button" class="plain" id="example">${t('Retry the original challenge','重新挑战原题')}</button>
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
  const agreement=agreementStats(model).display;
  const warning=accuracyNote(params.accuracy);
  const buy=buyingRanges(params,solve).filter(v=>v.buy);
  const ranges=buy.map(v=>v.start===v.end?v.start+'%':v.start+'–'+v.end+'%').join(' / ');
  const gain=(r.best-r.stop)/r.mass;

  const tie=[0,r.send,...r.choices.filter(Boolean).map(c=>c.score)].filter(s=>s===r.best).length>1;
  return `<section class="answerHead"><small>${t('Best first move','最优第一步')}</small>
    <h2>${labAction(r.pick)}${tie?t(' · tied',' · 并列'):''}</h2>
    ${line(t('Success if both report positive','两份都看好时的成功率'),agreement)}
    ${line(t('Best expected net','最优期望净收益'),labMoney(r.best/r.mass))}
    ${line(t('Gain over deciding now','比立即决定多赚的期望值'),labMoney(gain))}</section>
    ${warning?`<p class="warning">${warning}</p>`:''}
    <div class="result"><b>${t('When is evidence worth buying?','什么情况下值得花钱调查？')}</b>
    <p>${buy.length?t(`Buying first strictly improves the decision at shared-reading probabilities of ${ranges}.`,
       `共用观测概率为 ${ranges} 时，先调查的期望净收益严格高于立即决定。`):
       t('At every setting, deciding now is at least as good.','所有设置下，立即决定的期望净收益都不低于先调查。')}</p>
    <p>${t('All 101 whole percentages checked. Other inputs held fixed.','已逐一验算 101 个整数百分比，其他输入保持不变。')}</p></div>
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
    const compare=$('#compare');
    if(compare)compare.hidden=!valid||Object.keys(demoTerms).some(k=>
      k!=='copy'&&form.elements.namedItem(k).valueAsNumber!==demoTerms[k]);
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
  $('#example').onclick=()=>{
    terms={...demoTerms};
    personalTitle='';
    prediction=null;
    drawUI();
    $('[data-go="pick-send"]').focus({preventScroll:true});
    window.scrollTo(0,0);
  };
  if($('#compare'))$('#compare').onclick=()=>{
    terms.copy=79;
    drawUI();
    $('#copy').focus({preventScroll:true});
    $('.answerHead').scrollIntoView({block:'center'});
  };
  $('#save').onclick=()=>{
    const rows=Object.keys(terms).map(k=>k+' = '+terms[k]);
    const assumptions=t('GBP, whole percentages. Shared observation with probability copy%, otherwise conditionally independent. Equal symmetric accuracy. Maximise expected net. Expected amounts retain fractions of a penny.',
      '金额单位为英镑，概率为百分数。copy 为共用观测的概率，其余情况按给定真实结果后相互独立处理。两报告正确率相同且对称。目标为最高期望净收益，期望值保留不足一便士的差额。');
    const body=['ENOUGH. / '+personalTitle,assumptions,...rows,'',$('#answer').innerText].join('\n');
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}));
    link.download='ENOUGH-decision.txt';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  };
  update();
}
