'use strict';
const $=s=>document.querySelector(s), root=$('#root');
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const uniq=a=>[...new Set(a.filter(Boolean))], pick=a=>a[Math.floor(Math.random()*a.length)], baseIds=[...Array(14).keys(),20,21], all=baseIds.flatMap(i=>R[i]), points=uniq(all.map(r=>r.p)), meridians=uniq(all.map(r=>r.m)), attrs=p=>uniq(all.flatMap((r)=>r.p===p?[r.k===C[20]?C[20]:r.k==='交會穴'?'交會穴':C[R.findIndex(a=>a.includes(r))]+'：'+r.k]:[]));
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const param=Number(new URLSearchParams(location.search).get('q'));const fixed=Number.isInteger(param)&&param>=1&&param<=C.length?param-1:null;
let queue=[],pos=0,score=0,selected=[],locked=false,current,mode='all',filter='',total=22;
function mc(stem,correct,wrong,ex,multi=false){correct=uniq(correct);wrong=uniq(wrong).filter(x=>!correct.includes(x));if(!correct.length||!wrong.length)return null;return {stem,correct,opts:shuffle([...correct,...shuffle(wrong).slice(0,Math.max(1,4-correct.length))]),ex,multi};}
function match(stem,pairs,limit=5){let used=new Set(),seen=new Set();pairs=shuffle(pairs).filter(([a,b])=>{if(used.has(b)||seen.has(a))return false;used.add(b);seen.add(a);return true}).slice(0,limit);if(pairs.length<2)return null;return {stem,pairs,opts:shuffle(pairs.map(p=>p[1])),ex:pairs.map(p=>p.join(' → ')).join('\n')};}
const desc=r=>`${r.p}｜${r.m}｜${r.k}${r.d?'\n'+r.d:''}`;
function eligible(i){return R[i].filter(r=>i!==5||!filter||r.m===filter)}
// 獨立特定穴屬性：不以題庫章節標題作為答案。
function classificationLabel(i,r){
 if(i===5)return r.k; // 井、滎、輸、經、合分開
 if(i===6)return ['背俞穴','募穴','原穴'].find(k=>r.k.endsWith(k));
 if(i===7||i===8)return '絡穴';
 if(i===9||i===10)return '郄穴';
 if(i===12)return '天窗穴';
 if(i===21)return '交會穴';
 return C[i];
}
const disputedPoints=new Set(INTERSECTION_VARIANTS.map(r=>r.p));
const canUseWrongAttr=(p,k)=>!(k==='交會穴'&&disputedPoints.has(p));
const channelOrder=uniq([...R[5].map(r=>r.m),'任脈','督脈','衝脈','帶脈','陰維脈','陽維脈','陰蹻脈','陽蹻脈']);
const channelKey=cs=>channelOrder.filter(m=>cs.includes(m)).join('＋');
const junctionExplanation=r=>`${r.p}（${r.m}）｜依講義${r.alternative?'主要記載':''}：${channelKey(r.channels)}${r.alternative?'\n異說：'+r.d:''}`;
function junctionQuestion(type){
 const a=R[21], explicitVariants=INTERSECTION_VARIANTS.filter(r=>r.channels.length>=2), r=pick(a);
 // The owning channel is always included in a complete combination; order is immaterial.
 const exact=channelKey(r.channels), otherKeys=uniq(a.map(x=>channelKey(x.channels))).filter(k=>k!==exact);
 if(type===0){
  // Same-size near misses, differing by one channel, in addition to documented combinations.
  const alternatives=r.channels.flatMap(m=>channelOrder.filter(n=>!r.channels.includes(n)).map(n=>channelKey(r.channels.map(x=>x===m?n:x))));
  return mc(`依講義主要記載，${r.p}的完整交會經脈組合為何（含本經）？`,[exact],alternatives,junctionExplanation(r));
 }
 if(type===1||type===2){
  const group=type===1?r.channels:shuffle(r.channels).slice(0,2);
  const predicate=x=>type===1?channelKey(x.channels)===channelKey(group):group.every(m=>x.channels.includes(m));
  const yes=a.filter(predicate), no=a.filter(x=>!predicate(x)&&!x.alternative);
  const multi=yes.length>1&&Math.random()<.5, correct=shuffle(yes).slice(0,multi?Math.min(3,yes.length):1);
  return mc(`依講義主要記載，下列${multi?'哪些':'何穴'}${type===1?'的完整交會經脈為':'同時交會於'}${channelKey(group)}${type===1?'（含本經）':''}？`,correct.map(x=>x.p),no.map(x=>x.p),`符合條件的講義穴位：${yes.map(x=>x.p).join('、')}\n`+correct.map(junctionExplanation).join('\n'),multi);
 }
 if(type===3){
  // Ask for every listed channel, not a random subset of the true set.
  const wrong=shuffle(channelOrder.filter(m=>!r.channels.includes(m))).slice(0,Math.max(2,5-r.channels.length));
  return {stem:`依講義主要記載，${r.p}與哪些經脈交會？（含本經，請全選）`,correct:[...r.channels],opts:shuffle([...r.channels,...wrong]),ex:junctionExplanation(r),multi:true};
 }
 if(type===4){
  const q=match('依講義主要記載，請將交會穴與完整交會經脈（含本經）配對',a.map(x=>[x.p,channelKey(x.channels)]),4);
  if(q)q.ex=q.pairs.map(([p])=>junctionExplanation(a.find(x=>x.p===p))).join('\n');return q;
 }
 if(type===5&&explicitVariants.length){
  const v=pick(explicitVariants), key=channelKey(v.channels);
  const wrong=v.channels.flatMap(m=>channelOrder.filter(n=>!v.channels.includes(n)).map(n=>channelKey(v.channels.map(x=>x===m?n:x))));
  return mc(`依講義所列的部分文獻說法，${v.p}的交會經脈組合為何（含本經）？`,[key],wrong,`${v.p}：${v.d}。此為講義所列異說，非統一認定。`);
 }
 return junctionQuestion(0);
}
const classificationPool=uniq(baseIds.flatMap(i=>R[i].map(r=>classificationLabel(i,r))));
const classificationOf=p=>uniq(baseIds.flatMap(i=>R[i].filter(r=>r.p===p).map(r=>classificationLabel(i,r))));
function gen(i){let a=eligible(i),b=R[i],r=pick(a),type=Math.floor(Math.random()*7), label=C[i];
if(i===21)return junctionQuestion(type);
if(i===20){
 const names=b.map(x=>x.p), outside=points.filter(p=>!names.includes(p));
 const ex='回陽九針：'+names.join('、')+'。依《針灸大成》回陽九針歌。';
 if(type===0)return mc(`${r.p}屬於哪一條經絡？`,[r.m],meridians,desc(r)+'\n'+ex);
 if(type===1)return match('回陽九針：穴位與所屬經絡配對',b.map(x=>[x.p,x.m]));
 if(type===5)return mc(`依講義，哪個回陽九針穴位的定位及作用記載為：${r.d}？`,[r.p],names,desc(r));
 if(type===2)return mc('下列何者不屬於回陽九針？',[pick(outside)],names,ex);
 if(type===3)return mc('下列哪些穴位屬於回陽九針？',shuffle(names).slice(0,2),outside,ex,true);
 if(type===4){const group=shuffle(uniq(b.map(x=>x.m)))[0];const yes=b.filter(x=>x.m===group).map(x=>x.p);return mc(`下列何者為${group}的回陽九針穴位？`,[pick(yes)],points.filter(p=>!yes.includes(p)),ex);}
 return mc('下列何者屬於回陽九針？',[r.p],outside,ex);
}
if(i<14){if(!r)return null;
 if(type===0)return mc(`${r.p}屬於哪一條經絡？`,[r.m],meridians,desc(r));
 if(type===1 && ![1,2,11,12].includes(i)){let valid=b.filter(x=>x.k===r.k).map(x=>x.p);let stem=i===5?`${r.m}的${r.k}為何？`:`在${label}中，${r.k}對應何穴？`;if(i===5)valid=[r.p];if(valid.length===1)return mc(stem,valid,points,desc(r));}
 if(type===2){let yes=Math.random()<.5, multi=Math.random()<.5, inside=uniq(a.map(x=>x.p)),outside=points.filter(p=>!b.some(x=>x.p===p));let correct=shuffle(yes?inside:outside).slice(0,multi?2:1);return mc(`下列${multi?'哪些':'何者'}${yes?'屬於':'不屬於'}${label}${yes&&i===5&&filter?'（'+filter+'）':''}？`,correct,yes?outside:inside,`本類穴位：${uniq(b.map(x=>x.p)).join('、')}`,multi&&correct.length>1);}
 if(type===3){if(i===5){let group=b.filter(x=>x.m===r.m);return match(`${r.m}五輸穴配對`,group.map(x=>[x.k,x.p]));}if(i===12)return match('天窗穴與所屬經絡配對',a.map(x=>[x.p,x.m]));return match(`${label}配對`,a.map(x=>[x.p,x.k||x.m]));}
 if(type===4 && i<2){let pair=PAIRS[i].find(x=>x[0].split('＋').includes(r.p));if(pair){let others=PAIRS[i].filter(x=>x!==pair);return mc(`依講義，下列哪組${label}配對對應「${pair[1]}」？`,[pair[0]],others.map(x=>x[0]),pair.join('\n'));}}
 if(type===4 && i===2)return mc(`依四總穴，主治「${r.k}」應取何穴？`,[r.p],b.map(x=>x.p),desc(r));
 if(type===4 && [7,8,9,10,13].includes(i))return mc(`依講義，何穴的定位及主治記載為：${r.d}？`,[r.p],b.map(x=>x.p),desc(r));
 if(i===5)return mc(`${r.p}是${r.m}的哪一種五輸穴？`,[r.k],['井穴','滎穴','輸穴','經穴','合穴'],desc(r));
 if(i===12)return mc(`${r.p}屬於天牖五部還是後世增補天窗穴？`,[r.k],['天牖五部','後世增補天窗穴'],desc(r));
 return mc(`${r.p}在${label}中對應哪個分類或配對？`,[r.k],b.map(x=>x.k),desc(r))||mc(`${r.p}屬於何經？`,[r.m],meridians,desc(r));}
 if(i===14){let candidates=points.filter(p=>attrs(p).length>=2);let p=pick(candidates);if(!p)return null;let aa=attrs(p);return mc(`${p}具有下列哪些特定穴屬性？`,shuffle(aa).slice(0,Math.min(3,aa.length)),all.flatMap(x=>attrs(x.p)).filter(x=>!aa.includes(x)&&canUseWrongAttr(p,x)),aa.join('\n'),true);}
 if(i===15){let m=pick(uniq(R[5].map(r=>r.m)));let g=[...R[5],...R[6].filter(r=>r.k.endsWith('原穴')),...R[7],...R[9]].filter(x=>x.m===m), byPoint=new Map();for(let x of g){let k=x.k.replace(m,'');if(k.endsWith('原穴'))k='原穴';byPoint.set(x.p,byPoint.has(x.p)?byPoint.get(x.p)+'／'+k:k)}return match(`${m}特定穴配對`,[...byPoint].map(([p,k])=>[k,p]),8);}
 if(i===16){let x=pick(eligible(6).filter(r=>r.k.endsWith('募穴')));if(!x)return null;return mc(`${x.k}為何穴，且位於何經？`,[x.p+'／'+x.m],R[6].filter(r=>r.k.endsWith('募穴')).map(r=>r.p+'／'+r.m).concat(meridians.filter(m=>m!==x.m).map(m=>x.p+'／'+m)),desc(x));}
 if(i===17){let x=pick(all);if(!x)return null;let aa=attrs(x.p);let k=pick(aa);return mc(`下列何穴屬於${k}？`,[x.p],points.filter(p=>!attrs(p).includes(k)&&canUseWrongAttr(p,k)),aa.join('\n'));}
 if(i===18){let x=pick(eligible(5));if(!x)return null;let rules={'井穴':'心下滿','滎穴':'身熱','輸穴':'體重節痛','經穴':'喘咳寒熱','合穴':'逆氣而泄'};return mc(`${x.p}（${x.m}）的五行及《難經》五輸穴主治配對為何？`,[x.d+'／'+rules[x.k]],Object.values(rules).flatMap(v=>[...'木火土金水'].map(e=>e+'／'+v)),desc(x)+'；'+rules[x.k]);}
 if(i===19){let x=pick(all);if(!x)return null;let cats=classificationOf(x.p);let correct=shuffle(cats).slice(0,3);return mc(`下列${correct.length>1?'哪些':'何者'}為${x.p}的特定穴屬性？`,correct,classificationPool.filter(c=>!cats.includes(c)&&canUseWrongAttr(x.p,c)),`${x.p}的特定穴屬性：${cats.join('、')}`,correct.length>1);}
}
function create(i){for(let t=0;t<40;t++){let q=gen(i);if(q)return {...q,category:C[i]}}return null;}
function setup(){ $('#home').hidden=true;root.innerHTML=`<h2>${fixed===null?'測驗設定':esc(C[fixed])}</h2>${fixed===null?`<label>測驗範圍<select id="mode"><option value="all">全範圍混合</option>${C.map((c,i)=>`<option value="${i}">${esc(c)}</option>`).join('')}</select></label>`:''}<label id="filterWrap" ${fixed===5?'':'hidden'}>指定經絡<select id="filter"><option value="">不限經絡</option>${uniq(R[5].map(r=>r.m)).map(m=>`<option>${esc(m)}</option>`).join('')}</select></label>${fixed===null?'<label>題數<select id="count">'+[5,10,15,20,21,22,30,40].map(n=>`<option ${n===22?'selected':''}>${n}</option>`).join('')+'</select></label>':''}<button class="primary" id="start">${fixed===null?'開始測驗':'開始作答'}</button><p class="muted">逐題批改・選項隨機・配合題</p>${fixed===21?'<details><summary>講義異說與補充（不作為一般題的確定正誤）</summary>'+INTERSECTION_VARIANTS.map(r=>'<p>'+esc(r.p+'：'+r.d)+'</p>').join('')+'<p>大杼：'+esc(R[21].find(r=>r.p==='大杼').d)+'</p></details>':''}`;if(fixed===null)$('#mode').onchange=()=>{const show=$('#mode').value==='5';$('#filterWrap').hidden=!show;if(!show)$('#filter').value=''};$('#start').onclick=()=>{mode=fixed===null?$('#mode').value:String(fixed);filter=mode==='5'?$('#filter').value:'';total=fixed===null?Number($('#count').value):1;let ids=mode==='all'?shuffle(C.map((_,i)=>i)):[Number(mode)];queue=[];for(let j=0;j<total;j++){let q=create(ids[j%ids.length]);if(q)queue.push(q)}if(!queue.length){root.insertAdjacentHTML('beforeend','<p>此範圍沒有適合題目，請重新選擇。</p>');return}pos=score=0;show()}}
function show(){current=queue[pos];selected=[];locked=false;$('#home').hidden=false;root.innerHTML=`<div class="bar"><span>${esc(current.category)}</span><span>${pos+1} / ${queue.length}</span></div><progress max="${queue.length}" value="${pos+1}"></progress><div class="muted">${current.pairs?'配合題':current.multi?'複選題':'單選題'}</div><h2>${esc(current.stem)}</h2><div class="options" id="opts"></div><div id="feedback" class="feedback" hidden aria-live="polite"></div><div class="controls"><button class="primary" id="check">確認答案</button><button id="next" hidden>${pos+1===queue.length?'查看成績':'下一題'}</button>${fixed!==null?'<button id="retry">換一題</button>':''}</div>`;let o=$('#opts');if(current.pairs){current.pairs.forEach(([a,b],i)=>{let d=document.createElement('div');d.className='match';d.innerHTML=`<span>${esc(a)}</span><select aria-label="${esc(a)}"><option value="">選擇答案</option>${current.opts.map(x=>`<option>${esc(x)}</option>`).join('')}</select>`;o.append(d)})}else current.opts.forEach((x,i)=>{let b=document.createElement('button');b.className='opt';b.textContent=String.fromCharCode(65+i)+'. '+x;b.setAttribute('aria-pressed','false');b.onclick=()=>{if(locked)return;selected=current.multi?(selected.includes(x)?selected.filter(y=>y!==x):[...selected,x]):[x];[...o.children].forEach((el,j)=>{let on=selected.includes(current.opts[j]);el.classList.toggle('selected',on);el.setAttribute('aria-pressed',on)})};o.append(b)});$('#check').onclick=check;$('#next').onclick=()=>{pos++;pos<queue.length?show():finish()};if(fixed!==null)$('#retry').onclick=()=>{let q=create(fixed);if(q){queue=[q];pos=score=0;show()}}}
function check(){if(locked)return;let ok;if(current.pairs){let sels=[...document.querySelectorAll('.match select')];if(sels.some(s=>!s.value)){alert('請完成所有配對');return}ok=sels.every((s,i)=>s.value===current.pairs[i][1]);sels.forEach((s,i)=>{s.disabled=true;s.classList.add(s.value===current.pairs[i][1]?'right':'wrong')})}else{if(!selected.length){alert('請選擇答案');return}ok=selected.length===current.correct.length&&selected.every(x=>current.correct.includes(x));[...$('#opts').children].forEach((el,i)=>{let x=current.opts[i];el.disabled=true;if(current.correct.includes(x)){el.classList.add('right');el.textContent+=' ✓'}else if(selected.includes(x)){el.classList.add('wrong');el.textContent+=' ✗'}})}locked=true;if(ok)score++;let f=$('#feedback');f.hidden=false;f.textContent=(ok?'答對了！':'答錯了。')+'\n'+(current.correct?'正確答案：'+current.correct.join('、')+'\n':'')+current.ex;$('#check').hidden=true;$('#next').hidden=false}
function finish(){root.innerHTML=`<h2>測驗完成</h2><p>答對 ${score} / ${queue.length} 題（${Math.round(score/queue.length*100)}%）</p><button id="again" class="primary">重新抽題</button>`;$('#again').onclick=setup}$('#home').onclick=setup;setup();
