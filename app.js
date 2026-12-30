
'use strict';
const $ = id => document.getElementById(id);
const num = id => Number($(id).value);
const stats = entries => '<div class="stats">' + entries.map(([k,v]) =>
  '<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>';
const table = (heads, rows) => '<div class="scroll"><table><thead><tr>'+
  heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+
  rows.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function refresh() {
  $('error').textContent='';
  try { render(); }
  catch(e) { $('result').replaceChildren(); $('error').textContent=e.message; }
}

const rad=Math.PI/180;
function distance([a,b],[c,d]){
  const h=Math.sin((a-c)*rad/2)**2+Math.cos(a*rad)*Math.cos(c*rad)*Math.sin((b-d)*rad/2)**2;
  return 12742*Math.asin(Math.min(1,Math.sqrt(h)));
}
// Held–Karp recurrence. A state describes the current stop and unvisited set.
function optimize(points){
  const costs=points.map(a=>points.map(b=>distance(a,b))),memo=new Map();
  function visit(i,mask){
    if(!mask)return {length:costs[i][0],path:[0]};
    const key=mask*points.length+i;
    if(memo.has(key))return memo.get(key);
    let best={length:Infinity};
    for(let j=1;j<points.length;j++)if(mask&(1<<j)){
      const rest=visit(j,mask^(1<<j)),length=costs[i][j]+rest.length;
      if(length<best.length)best={length,path:[j,...rest.path]};
    }
    memo.set(key,best);return best;
  }
  const solution=visit(0,(1<<points.length)-2);
  return {path:[0,...solution.path],length:solution.length,original:points.reduce((s,_,i)=>s+costs[i][(i+1)%points.length],0)};
}
const originalInput=$('points').value;
function render(){
  const rows=$('points').value.trim().split('\n').map(s=>s.split(',').map(v=>v.trim()));
  if(rows.length<2||rows.length>11||rows.some(r=>r.length!==3||!r[0]||!r[1]||!r[2]||!Number.isFinite(+r[1])||!Number.isFinite(+r[2])||Math.abs(+r[1])>90||Math.abs(+r[2])>180))
    throw Error('Enter a depot and 1–10 stops with valid latitude and longitude.');
  const points=rows.map(([,a,b])=>[+a,+b]);
  const {path,length,original}=optimize(points);
  const lat=points.map(p=>p[0]),lon=points.map(p=>p[1]);
  const project=(v,arr,span)=>40+span*((v-Math.min(...arr))/(Math.max(...arr)-Math.min(...arr)||1));
  const xy=points.map(([a,b])=>[project(b,lon,520),300-project(a,lat,220)]);
  const line=(indices,style)=>'<polyline points="'+indices.map(i=>xy[i].join(',')).join(' ')+'" fill="none" '+style+'/>';
  const drawing=line([...points.keys(),0],'stroke="#98a8b6" stroke-width="2" stroke-dasharray="6 5"')+
    line(path,'stroke="#204d88" stroke-width="4"')+
    xy.map(([x,y],i)=>'<g transform="translate('+x+' '+y+')"><circle r="16" fill="'+(i?'#204d88':'#b94a20')+'"/><text text-anchor="middle" y="5" fill="white">'+i+'</text></g>').join('');
  $('result').innerHTML='<h2>Round trip · km</h2>'+stats([['Optimized',length.toFixed(2)],['Input order',original.toFixed(2)],['Saved',Math.max(0,original-length).toFixed(2)]])+
    '<svg style="background:#edf2f7" viewBox="0 0 600 300" role="img" aria-label="Schematic visit order">'+drawing+'</svg><small>Dashed = input · Solid = shortest · Schematic only, no road data</small><p id="order" dir="auto"></p>';
  $('order').textContent=path.map(i=>i+' · '+rows[i][0]).join(' → ');
}
$('run').onclick=refresh;
$('points').oninput=refresh;
$('reset').onclick=()=>{$('points').value=originalInput;refresh()};

refresh();
