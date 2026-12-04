import {mailEndpoint} from './config.js';
const $=id=>document.getElementById(id);
$('purchase').hidden=true;
const key='sulyn-gyeol-order';let order;
try{order=JSON.parse(sessionStorage.getItem(key));}catch{}
const valid=order&&typeof order.sessionId==='string'&&Array.isArray(order.answers)&&order.answers.length===4&&typeof order.finish==='string';
if(valid){[0,2,1].map(index=>order.answers[index]).forEach(item=>{const entry=document.createElement('li');entry.textContent=item.answer;$('answer-summary').append(entry);});}
function render(receipt){$('order-code').textContent=receipt.code;$('copy').disabled=false;$('purchase').hidden=!receipt.sent;$('delivery').hidden=receipt.sent;$('delivery').textContent=receipt.sent?'':receipt.configured?'메일 전송이 완료되지 않았습니다. 아래 버튼으로 다시 시도해주세요.':'현재 메일 전송이 설정되지 않아 설문 답변은 전달되지 않았습니다. 주문 시 별도 확인이 필요합니다.';$('retry').hidden=receipt.sent||!receipt.configured;if(receipt.purchaseUrl){try{const url=new URL(receipt.purchaseUrl);if(url.protocol==='https:')$('purchase').href=url.href;}catch{}}}
async function complete(){
 $('retry').disabled=true;
 try{const isLocal=['127.0.0.1','localhost'].includes(location.hostname);if(!mailEndpoint&&!isLocal)throw Error();const response=await fetch(mailEndpoint||'/api/complete',{method:'POST',headers:{'Content-Type':mailEndpoint?'text/plain;charset=UTF-8':'application/json'},redirect:'follow',body:JSON.stringify({sessionId:order.sessionId,answers:order.answers}),signal:AbortSignal.timeout(45000)});if(!response.ok)throw Error();const receipt=await response.json();if(receipt.ok===false||!/^GY-[A-F0-9]{8}$/.test(receipt.code))throw Error();order.receipt=receipt;try{sessionStorage.setItem(key,JSON.stringify(order));}catch{}render(receipt);}
 catch{$('delivery').textContent='서버에 연결하지 못했습니다. 다시 시도해주세요.';$('retry').hidden=false;}
 finally{$('retry').disabled=false;}
}
if(valid){$('order-content').hidden=false;if(order.receipt?.code&&(!mailEndpoint||order.receipt.sent)){render(order.receipt);}else{complete();}}
else{$('delivery').textContent='먼저 설문에 답변해주세요. 설문을 완료하면 나의 주문코드를 확인할 수 있습니다.';$('purchase').hidden=true;}
$('retry').onclick=complete;
$('copy').onclick=async()=>{if(!order?.receipt?.code)return;try{await navigator.clipboard.writeText(order.receipt.code);$('copy-status').textContent='주문코드를 복사했습니다.';$('copy-label').textContent='복사 완료';}catch{$('copy-status').textContent='위 주문코드를 직접 선택해 복사해주세요.';}};
