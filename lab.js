'use strict';
// Two equally reliable reports with symmetric errors. With probability copy%
// they share one reading, otherwise draw independently given the true state.
// All four factors have denominator 100. Keep their product as an integer.
function reportModel({prior,accuracy,copy,win,loss,budget,a,b}){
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
      const weight=base*likelihood(x)*(independent+shared);
      if(weight)worlds.push({weight,safe,signals:[x?'1':'0',y?'1':'0']});
    }
  }
  return {win,loss,budget,cost:[a,b],worlds};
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
if(typeof module!=='undefined')module.exports={reportModel,buyingRanges};
