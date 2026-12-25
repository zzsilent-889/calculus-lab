import {strict as assert} from 'node:assert';
import {computeRevolution,partition,sample} from '../src/core/revolution.js';
import {makeProblem,sliceSum,toCustom} from '../src/volume/examples.js';

let checks=0;
function close(actual,expected,label,tol=1e-7){
  assert.ok(Number.isFinite(actual)&&Math.abs(actual-expected)<=tol*Math.max(1,Math.abs(expected)),
    label+'  '+actual+' ≠ '+expected);
  checks++;
}
for(let g=0;g<4;g++)for(let a=0;a<4;a++)for(const shell of [true,false]){
  const sc={g,a,shell,pos:.6,deg:270,n:16,whole:true};
  const arg=toCustom(sc),p=makeProblem(g,a,shell),m=computeRevolution(arg);
  const label=JSON.stringify(arg);
  close(m.volume,p.exact,label);
  assert.equal(m.dir,p.t,label);
  for(const n of [1,6,33,120]){
    const q=partition(m,n);
    close(q.riemann,sliceSum(p,n),label+' n='+n);
    close(sample(m,.6,q.dv).dV,q.dv*p.area(.6*p.b),label+' dV');
  }
}
const extras=[
  ['2','0',-1,1,'y',0,2],
  ['1','-1',0,2,'x',0,2],
  ['x^2','0',-1,1,'y',0,.5],
  ['1+x','x',-1,1,'y',0,23/12],
  ['sqrt(x)','0',0,4,'x',0,8],
  ['2-x^2','x^2',0,1,'y',0,1],
  ['2-x^2','x^2',0,1,'x',0,8/3],
  ['1','0',0,1,'x',-1,3],
  ['1','0',0,1,'x',2,3],
  ['1','0',0,1,'y',2,3],
  ['1','0',0,1,'y',.25,.5625],
  ['1','0',-2,-1,'y',0,3],
  ['x^2','x',0,1,'x',0,2/15],
  ['2','1',0,1,'x',1.5,.25]
];
for(const [f,g,a,b,axis,c,mult] of extras)for(const method of ['shell','washer']){
  const arg={f,g,a,b,axis,c,method};
  close(computeRevolution(arg).volume,mult*Math.PI,JSON.stringify(arg),2e-6)
}
for(const spec of [{f:'2',g:'2'},{f:'('},{f:'x',b:-1},{f:'x',c:Infinity}]){
  assert.throws(()=>computeRevolution({a:0,b:1,...spec}));
  checks++;
}
console.log('Volume checks passed: '+checks);
