import {questions,fieldKeys,normalize,validate,otherTeam} from './questions.mjs'
const $=s=>document.querySelector(s)
const app=$('#application')
const steps=Array.from($('#steps').children)
const pages=Array.from(app.querySelectorAll('.page'))
const next=$('#next')
const problem=$('#problem')
const notice=$('#notice')
const key='bay-19-application-v1'
let busy=false,step=0,furthest=0,allowed=false,id=crypto.randomUUID(),isPreview=false
const el=(tag,text,css='')=>{const e=document.createElement(tag);e.textContent=text;if(css)e.className=css;return e}
for(const q of questions){
 const wrapper=el('div','','question')
 wrapper.id='part-'+q.key
 const label=el('label',q.title)
 label.htmlFor=q.key
 const input=el('textarea','')
 input.id=q.key;input.name=q.key;input.rows=q.key==='secondReason'?2:5
 input.required=q.key!=='secondReason'
 input.maxLength=3500
 input.setAttribute('aria-describedby',q.key+'-desc')
 const hint=el('p',q.hint,'explain')
 hint.id=q.key+'-desc'
 const footer=el('div','','counter')
 const count=el('span','0자')
 count.id='count-'+q.key
 footer.append(el('span',q.length),count)
 wrapper.append(label,hint,input,footer)
 $('#questions').append(wrapper)
}
const field=k=>app.elements.namedItem(k)
const data=()=>Object.fromEntries(fieldKeys.map(k=>[k,field(k).type==='checkbox'?field(k).checked:field(k).value]))
function updateTeam(){
 const first=field('first').value,second=field('second')
 second.disabled=!first
 $('#second-copy').textContent=(first?otherTeam(first):'다른 팀')+'에도 2지망으로 지원할게요.'
 $('#part-secondReason').hidden=!second.checked
 $('#engineering').hidden=first!=='Engineering'&&!second.checked
}
function count(){
 for(const {key} of questions) $('#count-'+key).textContent=Array.from(field(key).value).length.toLocaleString('ko')+'자'
}
function save(){
 try{
  sessionStorage.setItem(key,JSON.stringify({data:{...data(),consent:false},step,id,furthest}))
  $('#saved').textContent='이 탭에 저장됨'
 }catch{
  $('#saved').textContent='저장 안 됨'
  $('#footnote').textContent='브라우저에서 임시 저장을 차단했어요. 새로고침하면 입력한 내용이 사라질 수 있어요.'
 }
}
function restore(){
 try{
  const cache=JSON.parse(sessionStorage.getItem(key))
  if(!cache||!cache.data)return
  for(const k of fieldKeys){
   const f=field(k)
   if(f.type==='checkbox')f.checked=k!=='consent'&&cache.data[k]===true
   else f.value=cache.data[k]||''
  }
  if(typeof cache.id==='string')id=cache.id
  if(steps[cache.step])step=cache.step
  furthest=Math.max(step,cache.furthest||0)
  $('#saved').textContent='이 탭에 저장됨'
 }catch{}
}
function clearErrors(){
 problem.hidden=true;problem.textContent=''
 for(const input of app.querySelectorAll('[aria-invalid]'))input.removeAttribute('aria-invalid')
}
function error(msg){
 problem.textContent=msg
 problem.hidden=false
 problem.focus({preventScroll:true})
 problem.scrollIntoView({block:'center'})
}
function invalid(result){
 if(result.page!==step)go(result.page,false)
 const node=app.querySelector('[name="'+result.key+'"]')
 problem.hidden=false;problem.textContent=result.message
 node.setAttribute('aria-invalid','true')
 node.focus({preventScroll:true})
 const group=node.closest('fieldset,.question,.pair label,.links,.privacy')
 if(group)group.append(problem)
 else node.closest('.check')?.after(problem)
 node.scrollIntoView({block:'center'})
}
function review(){
 const a=normalize(data())
 const sections=[
 ['기본 정보 & 희망 팀', [['이름',a.name],['소속',a.affiliation],['이메일',a.email],['휴대전화',a.phone],['1지망',a.first],['2지망',a.second?otherTeam(a.first):'선택 안 함']]],
 ['지원 동기 & 경험', [...questions.map((q,i)=>[['지원 동기','완료한 경험','1지망 & 활동 계획','2지망 이유','블록체인 탐색'][i],a[q.key]]),['참고 링크',a.links]]],
 ['활동 & 면접 일정', [['목요일 대면',a.thursday?'참석 가능':'미확인'],['활동 기간',a.terms==='yes'?'두 학기 연속 활동 가능':'사전 협의 필요'],['면접 가능일',[a.sat&&'1월 16일 토요일',a.sun&&'1월 17일 일요일'].filter(Boolean).join(', ')],['가능 시간',a.availability]]]
 ]
 const pane=$('#review')
 pane.replaceChildren()
 sections.forEach(([heading,values],index)=>{
  const head=el('div','','review-title'),edit=el('button','수정')
  edit.type='button';edit.setAttribute('aria-label',heading+' 수정')
  edit.onclick=()=>go(index)
  head.append(el('h3',heading),edit)
  const dl=el('dl','','schedule')
  for(const [label,value] of values){
   if(!value)continue
   const row=el('div','');row.append(el('dt',label),el('dd',value));dl.append(row)
  }
  pane.append(head,dl)
 })
}
function go(i,focus=true){
 step=i
 furthest=Math.max(step,furthest)
 clearErrors()
 app.insertBefore(problem,app.querySelector('.actions'))
 steps.forEach((btn,n)=>{
  btn.disabled=n>furthest||busy
  if(n===step)btn.setAttribute('aria-current','step')
  else btn.removeAttribute('aria-current')
  pages[n].hidden=n!==i
 })
 $('#prev').hidden=!step
 $('#prev').disabled=busy
 $('#clear-draft').disabled=busy
 next.disabled=busy||(step===3&&!allowed)
 $('#position').textContent='0'+(i+1)+' / 04'
 $('#next-label').textContent=busy?'제출 중…':i===2?'작성 내용 확인':i===3?(allowed?(isPreview?'테스트 제출':'지원서 제출'):'접수 대기'):'다음'
 if(i===3)review()
 if(focus){
  save()
  pages[i].querySelector('h2').focus({preventScroll:true})
  window.scrollTo({top:matchMedia('(max-width:760px)').matches?$('#steps').offsetTop:0,behavior:'instant'})
 }
}
function change(){
 if(busy)return
 clearErrors()
 field('consent').checked=false
 updateTeam();count();save()
}
app.oninput=e=>{
 if(e.target.name==='consent'){clearErrors();return}
 change()
}
$('#clear-draft').onclick=()=>{
 if(!confirm('이 탭에 작성한 지원서 내용을 모두 지울까요?'))return
 app.reset()
 try{sessionStorage.removeItem(key)}catch{}
 step=furthest=0;id=crypto.randomUUID();updateTeam();count()
 go(0,false);$('#saved').textContent='';field('name').focus()
}
steps.forEach((button,i)=>button.onclick=()=>{
 if(busy||i===step||i>furthest)return
 for(let n=0;n<i;n++){const e=validate(data(),n);if(e){invalid(e);return}}
 go(i)
})
$('#prev').onclick=()=>{if(step>0&&!busy)go(step-1)}
function done(r){
 try{sessionStorage.removeItem(key)}catch{}
 app.reset();$('#review').replaceChildren()
 app.hidden=true;$('#steps').hidden=true;$('#receipt').hidden=false
 $('#ticket').textContent=r.receipt
 $('#received').textContent=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'long',timeStyle:'short'}).format(new Date(r.receivedAt))
 if(r.preview){
  $('#receipt h2').textContent='테스트 제출을 확인했어요.'
  $('#success-note').textContent='실제 모집에는 접수되지 않았습니다.'
 }
 $('#receipt h2').focus()
 window.scrollTo(0,0)
}
app.onsubmit=async e=>{
 e.preventDefault()
 if(busy)return
 const values=data()
 const result=validate(values,step===3?undefined:step)
 if(result){invalid(result);return}
 if(step<3){go(step+1);return}
 if(!allowed)return
 busy=true;go(3,false)
 try{
  const res=await fetch('/api/applications',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,application:values}),signal:AbortSignal.timeout(20000)})
  const r=await res.json()
  if(!res.ok||!r.receipt)throw new Error(r.message||'저장 여부를 확인하지 못했어요.')
  done(r)
 }catch(ex){
  busy=false;go(3,false)
  error((ex.name==='TimeoutError'||ex instanceof TypeError?'접수 결과를 확인하지 못했어요.':ex.message)+' 입력한 내용은 그대로 있습니다. 문의는 blockchainatyonsei@gmail.com으로 부탁드려요.')
 }
}
restore();updateTeam();count();go(step,false)
try{
 const res=await fetch('/api/applications',{cache:'no-store',signal:AbortSignal.timeout(6500)})
 if(!res.ok)throw new Error()
 const config=await res.json()
 allowed=config.open===true;isPreview=!!config.preview
 if(config.message){notice.textContent=config.message;notice.hidden=false}
}catch{
 notice.textContent='현재 접수 상태를 확인할 수 없습니다. 잠시 후 새로고침해 주세요.';notice.hidden=false
}
go(step,false)
