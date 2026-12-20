'use strict';
// Handpicked rows are fixed before the first click. The solver still sees
// the complete prior. Random rounds never enter these scenes.
function featured(i){
  const id=missions()[i].worlds.findIndex(w=>i===0?
    !w.safe&&w.signals[0]==='1':w.gates==='01');
  if(id<0)throw Error('Missing featured row');
  start(i,undefined,id);
  game.featured=true;
  game.practice=false;
  game.scene=i?'riftOpening':'opening';
}
// Stake bars: shown before a decision, so the weight of winning vs losing
// is felt without reading numbers. Widths are proportional to the amounts.
function stakeBars(win,loss){
  const max=Math.max(win,loss);
  const bar=(cls,label,amount)=>`<div class="stakeRow"><span>${label}</span><div class="stakeTrack"><div class="stakeFill ${cls}" style="width:${Math.round(100*amount/max)}%"></div></div><b>${gbp(amount)}</b></div>`;
  return `<div class="stakes" role="img" aria-label="${t('Win','成功')} ${gbp(win)}, ${t('lose','失败')} ${gbp(loss)}">`+
    bar('win',t('Win','成功'),win)+bar('lose',t('Lose','失败'),loss)+`</div>`;
}
function opening(){
  return heading(t('How much do you need to know before you decide?','做决定之前，你究竟需要知道多少？'),
    t('Three acts · About five minutes · Limited funds, uncertain outcomes','三幕，约五分钟。预算有限，结果难料。'))+
    `<section class="single box">
      <p>${t('You lead an expedition. A probe must travel under the ice. If it gets through, you earn £40,000. If the passage is blocked, you lose £60,000.','你是探险队长，探测器要穿过冰下通道。顺利通过，赚 £40,000；通道堵住，亏 £60,000。')}</p>
      ${stakeBars(40000,60000)}
      <p>${t('You can survey the route before you decide. Every answer comes at a price.','你可以先勘测，再决定。每一个答案，都有它的价格。')}</p>
      ${button('begin',t('Begin Act 1 →','开始第一幕 →'),'primary')}</section>`;
}
function caseNote(){
  return `<div class="draw-note"><b>${t('Featured case','精选案例')}</b><span>${t('This route was chosen in advance, so you can experience it for yourself. The odds still cover every possible route.','这一局的路线是事先选定的，为的是让你亲身体验一次。文中的概率，仍按全部可能情形计算。')}</span></div>`;
}
function predictPassage(){
  const {n,pending}=game;
  return heading(t('Do you think the passage is clear?','你猜，通道是通的吗？'),
    t('You’ve made your decision. Now take a guess. Right or wrong, it won’t affect the result.','你的决定已经记下了。现在猜猜看——猜对猜错，都不影响结果。'))+
    `<section class="single box">
      <small>${t('Your decision','你的决定')} · ${name(pending)}</small>
      ${big(prob2(n.good/n.mass))}
      <p>${t('Here’s how likely the passage is to be clear, given what you know.','这是按你现在的线索算出的、通道畅通的概率。')}</p>
      ${button('expect-open',t('I think it’s clear','我猜是通的'),'choice')}
      ${button('expect-block',t('I think it’s blocked','我猜堵住了'),'choice')}
    </section>`;
}
function iceImpact(){
  const own=!firstMiss();
  const title=own?t('You made the right call. You still lost.','你选对了，<wbr>可你还是输了。'):
    t('Even the best strategy would have lost money here.','这一局，即使用最划算的方案也会亏钱。');
  return `<section class="impact iceBeat"><div class="pulseLine" aria-hidden="true"></div>
    <h1 tabindex="-1">${title}</h1>
    ${button('account',t('What happened? →','看看发生了什么 →'),'secondary')}</section>`;
}
function iceAccount(){
  const {root,m,real,done,forecast}=game;
  const echo=root.choices[0].children.get(m.worlds[real].signals[0]);
  const own=!firstMiss();
  const net=payoff(m,real,'send',m.cost[0]);
  const bet=forecast==null?t('On this trip, ','这一次，'):forecast?t('You thought the passage was clear, but ','你猜通道是通的，可'):t('You called it. As you suspected, ','你猜对了。');
  return heading(own?t('Why did the best plan lose money?','明明选对了，怎么还会亏？'):t('The passage was blocked.','通道堵住了。'),
    (own?t('Your plan earns the most on average, but any single trip can still go wrong. ','按当时的线索，你选的方案平均收益最高，可它也有失手的时候。'):'')+bet+
    t('the echo said clear when the passage was blocked.','声波显示畅通，通道却堵住了。'))+
    `<div class="grid mission"><div class="frame">${sectionArt()}</div>
    <section class="box">
      <small>${t('Your result','你这一局的结果')} · ${name(done)}</small>${receiptFor(real)}
      ${own?'':`<p class="why">${t(`On this same route, taking an echo reading and then sending the probe would have left you with ${gbp(net)}. Your actual result is shown above.`,`假如在同一条路线上先做声波探测，再派出探测器，净收益会是 ${gbp(net)}。上方是你实际拿到的结果。`)}</p>`}
      <p>${t(`When the echo says clear, the probe gets through ${echo.good} times out of ${echo.mass}. So sending it was the right call — this trip was one of the other ${echo.mass-echo.good}.`,`声波显示畅通的 ${echo.mass} 次里，有 ${echo.good} 次真能通过。所以当时派出探测器更划算。这一局，偏偏落在剩下的 ${echo.mass-echo.good} 次里。`)}</p>
      ${button('judge',t('Review my decision →','回看我的决定 →'))}
    </section></div>`+maths(verdict()+lesson());
}

function riftOpening(){
  return heading(t('Further on, the team reaches a rift in the ice.','探险队继续前进，一道冰裂谷横在眼前。'),
    t('Act 2 · Rift','第二幕 · 裂谷'))+
    `<section class="single box">
      <p>${t('The probe must pass through two narrow passages in turn, first A, then B. If either is blocked, it can’t get through.','探测器得先穿过 A 段，再穿过 B 段。哪怕只堵了一段，也到不了终点。')}</p>
      <div class="gates" aria-hidden="true"><b>A</b><i></i><b>B</b></div>
      <p>${t('You earn £100,000 if the probe gets through and lose £150,000 if either passage is blocked. Each passage has a 50% chance of being clear, independent of the other.','顺利通过，赚 £100,000；任何一段堵住，亏 £150,000。两段各有一半的可能畅通，互不影响。')}</p>
      ${stakeBars(100000,150000)}
      <p>${t('This time the surveys are always right, but each one costs money. Where do you start?','这次勘测一定能查准，但每查一次都要花钱。你打算怎么查？')}</p>
      ${button('rift-begin',t('Compare survey options →','看看勘测方案 →'),'primary')}</section>`;
}
function chooseOrder(){
  const {cost}=game.m;
  return heading(t('Check both at once or one at a time?','一次查完，还是分两次查？'),
    t('Both passages must be clear. Each has an independent 50% chance, and every reading is exact.','两段都通才能过去。每段畅通的概率都是 50%，互不影响，勘测结果完全可靠。'))+caseNote()+
    `<div class="grid mission"><div class="frame">${sectionArt()}${oddsBar()}</div>
    <section class="box"><small>${t('Survey budget','勘测预算')} · ${gbp(game.m.budget)}</small>
      ${button('order-both',t('Check both now','一次查完')+'<span>'+gbp(cost[2])+'</span>','choice')}
      <p class="note">${t('Get both answers straight away for less than the cost of two separate surveys.','两段一起查，马上就有结果，还比分开查完便宜。')}</p>
      ${button('order-one',t('Check A first','先查 A')+'<span>'+gbp(cost[0])+'</span>','choice')}
      <p class="note">${t(`Pay less up front. Once you know about A, decide whether to spend another ${gbp(cost[1])} on B.`,`先少花一点，看完 A 的结果，再决定要不要多花 ${gbp(cost[1])} 查 B。`)}</p>
    </section></div>`;
}
function gateImpact(){
  const cost=game.m.cost;
  const title=t('A is blocked. You’ve already paid to check B.','A 堵了。查 B 的钱，你已经付了。');
  return `<section class="impact gateBeat">
    <div class="gates"><b>A　×</b><i></i><b>B　✓</b></div>
    <h1 tabindex="-1">${title}</h1>
    <p>${t('Your survey bill','你已花费')} · ${gbp(cost[2])}</p>
    ${button('bill',t('Compare the two bills →','对比两张账单 →'),'secondary')}</section>`;
}
function gateBill(){
  const [a,b,both]=game.m.cost;
  const stopped=game.log[0].i===0;
  const gap=gbp(both-a);
  const premium=gbp(both-a-b);
  const title=stopped?t('What if you’d paid for both up front?','如果刚才两段一起查呢？'):t('What if you’d stopped after A?','如果刚才查完 A 就停呢？');
  return heading(title,'')+`<section class="single box">
    <small>${stopped?t('You saved','你省下了'):t('You spent an extra','你多花了')}</small>
    ${big(gap)}
    <p>${stopped?t('You’d have found out that B was clear. With A blocked, the probe still couldn’t get through.','你会多知道一件事，B 是通的。可 A 堵了，探测器还是过不去。'):
      t('B is clear. Does knowing that get the probe past A?','B 是通的。知道了这一点，探测器就能穿过 A 吗？')}</p>
    ${line(t('Check B','查 B'),gbp(b))}
    ${line(t('Joint survey','联合勘测'),gbp(both))}
    ${button('return-gates',stopped?t('See my result →','查看本轮结局 →'):t('Make my decision →','决定是否出发 →'))}</section>`;
}
// The two fictional offices issue separate documents. The archive ID is
// rendered only when the player opens the corresponding record.
function papers(opened){
  const card=i=>`<article class="paper">
    <small>${i?t('B / Field review','B / 现场评估'):t('A / Ice laboratory','A / 冰芯实验室')}</small>
    <strong>${i?t('Recommend going ahead','建议启动'):t('Trial looks promising','看好这次试验')}</strong>
    <div class="ink" aria-hidden="true"></div>
    <code>${i<opened?t('Observation ID · ICE-047','观测编号 ICE-047'):t('Source sealed','来源待揭晓')}</code></article>`;
  return `<div class="papers">${card(0)}${card(1)}</div>`;
}
function traceSource(){
  return heading(t('What did the two teams base their reports on?','两个团队的结论，分别依据什么？'),
    t('Your choice is in. You can now compare the observation IDs on the two reports.','你的选择已经记下了。现在，看看两份报告引用的观测编号。'))+
    `<section class="single box"><small>${t('You chose','你选择了')} · ${labAction(commitment==='audit'?2:commitment)}</small>
    ${papers(1)}${srcButton('merge',t('Reveal B’s observation ID →','揭开报告 B 的观测编号 →'),'primary')}</section>`;
}
function mergeSource(){
  return `<section class="impact mergeBeat">
    ${papers(2)}
    <svg class="converge" viewBox="0 0 400 94" aria-hidden="true">
      <path pathLength="1" d="M95 0 V16 Q95 36 115 36 H180 Q200 36 200 56"/>
      <path pathLength="1" d="M305 0 V16 Q305 36 285 36 H220 Q200 36 200 56"/>
      <path class="stem" pathLength="1" d="M200 56 V82"/>
      <circle cx="200" cy="82" r="6"/>
    </svg>
    <h1 tabindex="-1">${t('Two reports. One source.','两份报告。<wbr>同一个来源。')}</h1>
    <p>${t('Both teams used the same observation.','两个团队用的是同一次观测。')}</p>
    ${srcButton('interpret',t('Why does that matter? →','这会改变你的决定吗？ →'),'secondary')}
  </section>`;
}


// The reveal never replaces a purchase or a terminal action.
function storyAction(cmd){
  if(stage===1){
    if(cmd==='rift-begin')game.scene='order';
    else if(cmd==='order-one'||cmd==='order-both'){
      act(cmd==='order-one'?0:2);
      game.scene=cmd==='order-one'?'reading':'gateImpact';
    }else if(cmd==='bill')game.scene='gateBill';
    else if(cmd==='return-gates')game.scene=game.done?'outcome':'reading';
    else if(cmd==='hold'&&game.log.length===1&&game.log[0].i===0){
      act(cmd);
      revealed.add(game.root);
      game.scene='gateBill';
    }
    else return false;
    return true;
  }
  if(cmd==='account'){game.scene='account';return true;}
  if(cmd==='send'||cmd==='hold'){
    game.pending=cmd;
    if(game.n.good>0&&game.n.good<game.n.mass){
      game.scene='forecast';
      return true;
    }
  }else if(cmd==='expect-open'||cmd==='expect-block'){
    game.forecast=cmd==='expect-open';
  }else return false;
  act(game.pending);
  revealed.add(game.root);
  game.scene='impact';
  return true;
}
