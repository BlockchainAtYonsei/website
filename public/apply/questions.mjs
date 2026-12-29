export const questions = [
  {key:'motivation',title:'BAY에 지원한 동기는 무엇인가요?',hint:'블록체인에 관심을 갖게 된 계기와 BAY에서 활동하고 싶은 이유를 들려주세요.',length:'300자 내외'},
  {key:'experience',title:'열정을 갖고 끝까지 해낸 경험을 들려주세요.',hint:'어떤 일을 맡았고, 그 과정에서 무엇을 했으며, 어떤 결과를 얻었나요? 수업, 스터디, 업무, 혼자 준비한 시험 등 어떤 경험이든 좋아요.',length:'700자 내외'},
  {key:'teamPlan',title:'1지망 팀을 선택한 이유와 BAY에서 해보고 싶은 일은 무엇인가요?',hint:'관심 있는 주제나 해보고 싶은 활동을 구체적으로 적어주세요.',length:'700자 내외'},
  {key:'secondReason',title:'2지망 팀에도 지원한 이유가 있나요?',hint:'',length:'선택'},
  {key:'interest',title:'블록체인에 대해 궁금해서 직접 찾아보거나 써본 경험이 있나요?',hint:'무엇이 궁금했고 어떻게 알아봤는지, 그 과정에서 알게 된 점을 본인의 말로 적어주세요. 아티클 한 편을 읽어본 경험도 충분합니다.',length:'자유 분량'}
]
export const openAt='2026-12-29T00:00:00+09:00'
export const closeAt='2027-01-14T00:00:00+09:00'
export const firstTeams=['Research','Engineering']
export const fieldKeys=['name','affiliation','email','phone','first','second',...questions.map(x=>x.key),'links','thursday','terms','sat','sun','availability','consent']
export const otherTeam=first=>firstTeams.find(x=>x!==first)
export const statusAt=(now)=>now<Date.parse(openAt)?'early':now>=Date.parse(closeAt)?'closed':'open'
export function normalize(obj) {
  const values={}
  for (const name of fieldKeys) {
    if(['second','thursday','sat','sun','consent'].includes(name)) values[name]=obj[name]===true
    else values[name]=typeof obj[name]==='string'?obj[name].trim():''
  }
  if(!values.second) values.secondReason=''
  values.email=values.email.toLowerCase()
  return values
}
export function validate(data,step) {
 const a=normalize(data)
 const on=n=>step===n||step===undefined
 const bad=(page,key,message)=>({page,key,message})
 if(on(0)){
   if(!a.name||a.name.length>80||/[\r\n]/.test(a.name))return bad(0,'name','이름을 입력해 주세요.')
   if(a.affiliation.length>160||/[\r\n]/.test(a.affiliation))return bad(0,'affiliation','소속은 160자 이내로 적어주세요.')
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email)||a.email.length>180)return bad(0,'email','결과를 안내받을 이메일 주소를 확인해 주세요.')
   if(a.phone.length>26||!/^\+?[0-9 ()-]+$/.test(a.phone)||!/^\d{8,15}$/.test(a.phone.replace(/\D/g,'')))return bad(0,'phone','연락 가능한 휴대전화 번호를 확인해 주세요.')
   if(!firstTeams.includes(a.first)) return bad(0,'first','1지망 팀을 선택해 주세요.')
 }
 if(on(1)){
  for (const q of questions) {
    if(!a[q.key]&&q.key!=='secondReason')return bad(1,q.key,'아직 답변하지 않은 문항이 있어요.')
    if(a[q.key].length>3500)return bad(1,q.key,'이 문항의 답변은 3,500자까지 저장할 수 있어요.')
  }
  if(a.links.length>1500||a.links.split(/\n/).filter(s=>s.trim()).some(s=>{try{const u=new URL(s.trim());return !['http:','https:'].includes(u.protocol)||!!u.username||!!u.password||/\s/.test(s.trim())}catch{return true}}))return bad(1,'links','링크는 https://로 시작하는 주소를 한 줄에 하나씩 적어주세요.')
 }
 if(on(2)){
   if(!a.thursday)return bad(2,'thursday','목요일 대면 세션 참석 여부를 확인해 주세요.')
   if(!['yes','discuss'].includes(a.terms))return bad(2,'terms','두 학기 연속 활동 가능 여부를 선택해 주세요.')
   if(!a.sat&&!a.sun)return bad(2,'sat','면접에 참석할 수 있는 날짜를 선택해 주세요.')
   if(a.availability.length>300)return bad(2,'availability','가능한 시간은 300자 이내로 적어주세요.')
 }
 if(on(3)&&!a.consent)return bad(3,'consent','제출하려면 개인정보 수집 및 이용 동의가 필요해요.')
 return null
}
