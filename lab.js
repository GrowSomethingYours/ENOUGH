'use strict';
// Two equally reliable reports with symmetric errors. With probability copy%
// they share one reading, otherwise draw independently given the true state.
// All four factors have denominator 100. Keep their product as an integer.
function reportModel({prior,accuracy,copy,win,loss,budget,a,b,audit}){
  for(const p of [prior,accuracy,copy]){
    if(!Number.isInteger(p)||p<0||p>100)throw new Error('Invalid percentage');
  }
  const worlds=[];
  for(const safe of [true,false]){
    const base=safe?prior:100-prior;
    const likelihood=x=>x===safe?accuracy:100-accuracy;
    for(const x of [true,false])for(const y of [true,false]){
      const independent=(100-copy)*likelihood(y);
      const shared=x===y?100*copy:0;
      const reports=[x?'1':'0',y?'1':'0'];
      // Preserve the unobserved origin to make its discovery a third purchase.
      // Omitting the audit merges identical report pairs as in the two-test model.
      const parts=audit===undefined?[independent+shared]:[independent,shared];
      parts.forEach((part,j)=>{
        const weight=base*likelihood(x)*part;
        const signals=audit===undefined?reports:[...reports,String(j)];
        if(weight)worlds.push({weight,safe,signals});
      });
    }
  }
  return {win,loss,budget,cost:audit===undefined?[a,b]:[a,b,audit],worlds};
}
// Condition on two positives, after both fees have been paid. Price the
// information separately from the cash cap. No audit can change the past.
function afterAgreement(params,solver){
  const m=reportModel({...params,audit:0});
  const worlds=m.worlds.filter(w=>w.signals[0]==='1'&&w.signals[1]==='1')
    .map(w=>({...w,signals:[w.signals[2]]}));
  if(!worlds.length)return null;
  const n=solver({...m,worlds,cost:[0],budget:0});
  const branches=n.choices[0].children;
  const value=n.choices[0].oneGain;
  const left=params.budget-params.a-params.b;
  return {n,branches,value,left,shared:branches.get('1')?.mass??0,
    auditNet:n.stop+value-params.audit*n.mass};
}
// Scan every allowed setting. Group only adjacent percentages with the
// same preference between buying information and acting immediately.
function buyingRanges(params,solve){
  const ranges=[];
  for(let copy=0;copy<=100;copy++){
    const n=solve(reportModel({...params,copy}));
    const buy=n.best>n.stop;
    if(ranges.at(-1)?.buy===buy)ranges.at(-1).end=copy;
    else ranges.push({start:copy,end:copy,buy});
  }
  return ranges;
}
if(typeof module!=='undefined')module.exports={reportModel,buyingRanges,afterAgreement};
