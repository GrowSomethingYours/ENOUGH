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
  game.scene=i?'order':'intent';
}
function caseNote(){
  return `<div class="draw-note"><b>${t('Selected case','精选案例')}</b><span>${t(
    'This fictional round is fixed in advance. The odds describe all trips. Choose a random round below for free play.',
    '这局是预先选好的虚构案例。概率来自全部情形。想自由试玩，可在下方随机开局。')}</span></div>`;
}
function predictPassage(){
  const {n,pending}=game;
  return heading(t('Will the passage be open?','你觉得这次能通过吗？'),
    t('Your decision is locked in. This prediction has no effect on your score.','已经记下你的决定。猜猜结果，这一步不计分。'))+
    `<section class="single box">
      <small>${t('Your decision','你的决定')} · ${name(pending)}</small>
      ${big(prob2(n.good/n.mass))}
      <p>${t('Chance of an open route with the evidence you have.','这是根据你现在的线索算出的通行概率。')}</p>
      ${button('expect-open',t('I think it’s open','我猜能通过'),'choice')}
      ${button('expect-block',t('I think it’s blocked','我猜会被堵住'),'choice')}
    </section>`;
}
function iceImpact(){
  const own=!firstMiss();
  const title=own?t('You chose well. You still lost.','你做对了。<wbr>但你还是输了。'):
    t('Even the best plan lost on this trip.','这一次，最划算的方案也输了。');
  return `<section class="impact iceBeat"><div class="pulseLine" aria-hidden="true"></div>
    <h1 tabindex="-1">${title}</h1>
    ${button('account',t('See what happened →','看看发生了什么 →'),'secondary')}</section>`;
}
function iceAccount(){
  const {root,m,real,done,forecast}=game;
  const echo=root.choices[0].children.get(m.worlds[real].signals[0]);
  const own=!firstMiss();
  const net=payoff(m,real,'send',m.cost[0]);
  const bet=forecast==null?'':forecast?t('You predicted an open route. ','你猜能通过。'):t('You predicted a blockage. ','你猜会被堵住。');
  return heading(t('The passage was blocked.','通道堵住了。'),bet+
    t('The echo was wrong.','声波把封堵误判成了畅通。'))+
    `<div class="grid mission"><div class="frame">${sectionArt()}</div>
    <section class="box">
      <small>${t('Your trip','你的实际结局')} · ${name(done)}</small>${receiptFor(real)}
      ${own?'':`<p class="why">${t(`For comparison, buying the echo and sending would have returned ${gbp(net)} on the very same route. Your own result above is unchanged.`,
        `对照演示：同一条路线，先听声波再出发会得到 ${gbp(net)}。上方保留的是你自己的结果。`)}</p>`}
      <p>${t(`Among ${echo.mass} trips with an open echo, ${echo.good} get through. Choosing to send makes sense in advance, even though this was one of the ${echo.mass-echo.good} failures.`,
        `在声波报畅通的 ${echo.mass} 次里，${echo.good} 次能通过。当时出发划算，但这局恰好是另外 ${echo.mass-echo.good} 次中的一次。`)}</p>
      ${button('judge',t('Review my decision →','复盘我的选择 →'))}
    </section></div>`+maths(verdict()+lesson());
}
function chooseOrder(){
  const {cost}=game.m;
  return heading(t('One survey or one gate at a time?','一次查完，还是逐个查？'),
    t('Both gates must be open. Each has an independent 50% chance. All readings here are exact.',
      '两道门都开才能通过。每道门独立，畅通概率各为 50%。这里的勘测都准确。'))+caseNote()+
    `<div class="grid mission"><div class="frame">${sectionArt()}${oddsBar()}</div>
    <section class="box"><small>${t('Survey budget','勘测预算')} · ${gbp(game.m.budget)}</small>
      ${button('order-both',t('Check A and B together','一次查两道门')+'<span>'+gbp(cost[2])+'</span>','choice')}
      ${button('order-one',t('Check A first','逐个查，先查 A')+'<span>'+gbp(cost[0])+'</span>','choice')}
      <p class="note">${t(`If you start with A, you can decide later whether to spend ${gbp(cost[1])} on B.`,
        `先查 A，之后再决定要不要花 ${gbp(cost[1])} 查 B。`)}</p>
    </section></div>`;
}
function gateImpact(){
  const both=game.log[0].i===2;
  const cost=game.m.cost;
  const title=both?t('Gate A was blocked. You’d already paid for B.','A 堵了。你已经付了查 B 的钱。'):
    t('Gate A was blocked. You could stop right there.','A 堵了。你可以就此停手。');
  return `<section class="impact gateBeat">
    <div class="gates"><b>A　×</b><i></i><b>B　${both?'✓':'?'}</b></div>
    <h1 tabindex="-1">${title}</h1>
    <p>${t('Your survey bill','你已花费')} · ${gbp(cost[both?2:0])}</p>
    ${button('bill',t('Compare the two bills →','对比两张账单 →'),'secondary')}</section>`;
}
function gateBill(){
  const [a,b,both]=game.m.cost;
  const mark=k=>game.log[0].i===k?t(' · Your choice',' · 你的选择'):'';
  return heading(t('What did the extra money buy?','多花的钱，买到了什么？'),'')+
    `<section class="single box">
    ${line(t('Both gates','联合勘测')+mark(2),gbp(both))}
    ${line(t('Stop after A','查完 A 就停')+mark(0),gbp(a))}
    ${big(gbp(both-a))}
    <p>${t(`That’s the difference on this trip. With A blocked, B cannot reopen the route. You could save its ${gbp(b)} fee plus the premium for a joint survey.`,
      `这是这次两种查法的差价。A 堵了，知道 B 的结果也走不通。逐个查可以省下查 B 的 ${gbp(b)}，还不用付联合勘测的额外费用。`)}</p>
    ${button('return-gates',t('Decide what to do →','回到现场做决定 →'))}</section>`;
}

// The two fictional offices issue separate documents. The archive ID is
// rendered only when the player opens the corresponding record.
function papers(opened){
  const card=i=>`<article class="paper">
    <small>${i?t('B / Field review','B / 现场评估'):t('A / Ice laboratory','A / 冰芯实验室')}</small>
    <strong>${i?t('Proceed','建议启动'):t('Favourable','看好试验')}</strong>
    <div class="ink" aria-hidden="true"></div>
    <code>${i<opened?'ICE-047':t('ID sealed','编号封存')}</code></article>`;
  return `<div class="papers">${card(0)}${card(1)}</div>`;
}
function traceSource(){
  return heading(t('What did each team measure?','两个团队各自测了什么？'),
    t('Your choice is recorded. The archive has released the original observation IDs.',
      '你的决定已记录。现在可以核对两份报告引用的原始观测编号。'))+
    `<section class="single box"><small>${t('You chose','你选择了')} · ${labAction(commitment==='audit'?2:commitment)}</small>
    ${papers(1)}${srcButton('merge',t('Unseal report B →','查看报告 B 的编号 →'),'primary')}</section>`;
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
    <h1 tabindex="-1">${t('Two reports. One observation.','你以为有两份证据。<wbr>其实只有一份。')}</h1>
    ${srcButton('interpret',t('What does that change? →','这改变了什么？ →'),'secondary')}
  </section>`;
}


// The reveal never replaces a purchase or a terminal action.
function storyAction(cmd){
  if(stage===1){
    if(cmd==='order-one'||cmd==='order-both'){
      act(cmd==='order-one'?0:2);
      game.scene='gateImpact';
    }else if(cmd==='bill')game.scene='gateBill';
    else if(cmd==='return-gates')game.scene='reading';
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
