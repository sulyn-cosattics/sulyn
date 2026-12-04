const questions = [
  {title:'최근 피부의 보습 상태는 어떤가요?', options:['수분이 부족하고 당겨요.','처음에는 촉촉하지만 시간이 지나면 다시 건조해져요.','피부가 거칠고 푸석하게 느껴져요.','유분감과 번들거림이 부담스러워요.','부위에 따라 건조함과 유분감이 달라요.','직접 입력'],hint:'가장 가까운 하나를 고르거나, 직접 입력해주세요.'},
  {title:'선호하는 마무리감을 선택해주세요.',options:['가볍고 산뜻한 느낌','매끄럽고 부드러운 느낌','보습막이 남는 풍부한 느낌','상관 없어요. 보습 상태에 맞춰 추천해주세요.']},
  {title:'다음 중 피부 고민을 선택해주세요.',options:['피부가 쉽게 예민해져요.','피부톤이 칙칙하거나 고르지 않아요.','트러블이 반복돼 신경 쓰여요.','특별한 고민 없이 보습에 집중하고 싶어요.'],after:'답변을 바탕으로 나에게 맞는 크림을 확인해보세요.'}
];
const $ = (id) => document.getElementById(id);
questions.forEach((q,i)=>{
  const field=document.createElement('fieldset');
  const legend=document.createElement('legend');legend.innerHTML=`<span class="q-number">0${i+1}</span>${q.title}`;field.append(legend);
  if(q.hint){const p=document.createElement('p');p.className='question-hint';p.textContent=q.hint;field.append(p);}
  if(q.before){const p=document.createElement('p');p.className='helper';p.style.whiteSpace='pre-line';p.textContent=q.before;field.append(p);}
  q.options.forEach((value,j)=>{const label=document.createElement('label');label.className='option';const input=document.createElement('input');input.type='radio';input.name=`q${i}`;input.value=String(j);input.required=true;const span=document.createElement('span');span.textContent=value;label.append(input,span);field.append(label);});
  if(q.options.includes('직접 입력')){const input=document.createElement('input');input.id=`other${i}`;input.className='other-input';input.maxLength=300;input.placeholder='피부 상태를 직접 알려주세요.';input.setAttribute('aria-label',`${q.title} 직접 입력`);input.hidden=true;field.append(input);}
  if(q.after){const p=document.createElement('p');p.className='helper';p.textContent=q.after;field.append(p);}$('questions').append(field);
});

const storageKey='sulyn-gyeol-order';
$('survey').addEventListener('input',()=>{
 const data=new FormData($('survey'));let count=0;
 questions.forEach((q,i)=>{const value=data.get(`q${i}`);const other=$(`other${i}`);if(other){const active=value!==null&&q.options[Number(value)]==='직접 입력';other.hidden=!active;other.required=active;other.setCustomValidity('');}if(value!==null&&(!other?.required||other.value.trim()))count++;});
 $('progress').textContent=`${count} / ${questions.length} 완료`;$('progress-bar').style.width=`${count/questions.length*100}%`;
});
$('survey').addEventListener('submit',event=>{
 event.preventDefault();const data=new FormData($('survey'));const other=$('other0');
 if(other.required&&!other.value.trim()){other.setCustomValidity('내용을 입력해주세요.');other.reportValidity();return;}
 const selected=questions.map((q,i)=>Number(data.get(`q${i}`)));
 const answers=questions.map((q,i)=>({question:q.title,answer:q.options[selected[i]]==='직접 입력'?`직접 입력: ${other.value.trim()}`:q.options[selected[i]]}));
 const finish=selected[1]===3?(selected[0]===3?'가볍고 산뜻한 느낌':selected[0]===1?'보습막이 남는 풍부한 느낌':'매끄럽고 부드러운 느낌'):answers[1].answer;
 answers.push({question:'추천 마무리감',answer:finish});
 try{
  const fingerprint=JSON.stringify(answers);let prior;try{prior=JSON.parse(sessionStorage.getItem(storageKey));}catch{}
  const order=prior?.fingerprint===fingerprint?prior:{sessionId:crypto.randomUUID(),answers,finish,fingerprint};
  sessionStorage.setItem(storageKey,JSON.stringify(order));location.assign('result.html');
 }catch{$('submit-status').textContent='결과를 열려면 브라우저의 세션 저장 기능을 허용해주세요.';}
});
