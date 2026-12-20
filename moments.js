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
  return heading(own?t('You couldn’t change the route.','你改不了这一局。'):t('The passage was blocked.','通道堵住了。'),
    (own?t('You picked the plan that earns the most on average. Even that plan sometimes loses. ','你已经选了平均最赚的方案。输，是概率的代价。'):'')+bet+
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
      ${button('order-both',t('Check both now','一次查完')+'<span>'+gbp(cost[2])+'</span>','choice')}
      <p class="note">${t('One order. Both answers immediately. No second decision.','一次付清，马上拿到两道门的结果，不用再纠结查不查。')}</p>
      ${button('order-one',t('Start with A','逐个查，先查 A')+'<span>'+gbp(cost[0])+'</span>','choice')}
      <p class="note">${t(`Pay less now. If you still want B’s result, you’ll need another ${gbp(cost[1])}.`,
        `先少花一点。看完 A 还想知道 B？得再花 ${gbp(cost[1])}。`)}</p>
    </section></div>`;
}
function gateImpact(){
  const cost=game.m.cost;
  const title=t('Gate A was blocked. You’d already paid for B.','A 堵了。你已经付了查 B 的钱。');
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
  const title=stopped?t('What if you’d checked both?','如果刚才一次查完呢？'):t('What if you’d stopped after A?','如果查完 A 就停呢？');
  return heading(title,'')+`<section class="single box">
    <small>${stopped?t('You saved','你省下了'):t('You spent an extra','你多花了')}</small>
    ${big(gap)}
    <p>${stopped?t('You’d know B was open. But with A blocked, you’d still be staying here.','你会多知道一件事，B 是开的。可 A 堵了，你还是得留在原地。'):
      t('B was open. Did knowing that get you through A?','B 是开的。知道这一点，能帮你穿过堵住的 A 吗？')}</p>
    ${line(t('Check B','查 B'),gbp(b))}
    ${line(t('Joint survey premium','联合勘测加价'),premium)}
    ${button('return-gates',stopped?t('See my result →','查看本轮结局 →'):t('Decide what to do →','回到现场做决定 →'))}</section>`;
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
