'use strict';
// One snapshot drives the calculator, the policy tree and the saved receipt.
// The solver alone decides which actions are available and which are tied.
function analyse(p){
  const params=Object.freeze({...p});
  const model=reportModel(params);
  const root=solve(model);
  const moves=['send','hold',...root.choices.keys()];
  const optimal=moves.filter(k=>(typeof k!=='number'||root.choices[k])&&score(k,root)===root.best);
  return {params,model,root,optimal,ranges:worthBuying(params),
          audit:afterAgreement(params,solve),reference:compareCaps(params,root)};
}

// Take the most expensive branch of one optimal policy at the largest
// useful cap. Replay its exact signals even when another plan now wins.
// A different recommendation alone never marks a purchase unaffordable.
function costliestBranch(node){
  const k=node.pick;
  const move=node.choices[k];
  if(!move)return {left:node.budget,steps:[]};
  let chosen;
  for(const [signal,child] of move.children){
    const tail=costliestBranch(child);
    if(!chosen||tail.left<chosen.left)
      chosen={left:tail.left,steps:[{k,signal},...tail.steps]};
  }
  return chosen;
}
function compareCaps(p,root){
  const cap=Math.min(10000000,p.a+p.b+p.audit);
  const reference=p.budget>=cap?root:solve(reportModel({...p,budget:cap}));
  const path=costliestBranch(reference);
  const steps=[];
  let n=root;
  for(const step of path.steps){
    const move=n.choices[step.k];
    steps.push({...step,blocked:move===null,left:n.budget});
    if(!move)break;
    n=move.children.get(step.signal);
  }
  return {cap,steps,required:reference.budget-path.left,delta:(reference.best-root.best)/root.mass};
}
function auditStatus(z,p){
  if(z.left<0)return t('There isn’t enough money for both reports.','预算不够买两份报告。');
  if(z.left<p.audit)return t('There isn’t enough left to check the source.','剩下的钱不够核查来源。');
  if(z.auditNet===z.n.stop)return t('Checking the source and deciding now have the same expected return','先查来源和直接决定，期望收益相同');
  return labAction(z.auditNet>z.n.stop?2:z.n.pick);
}
