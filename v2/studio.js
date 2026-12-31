const studio=document.querySelector('#studio'),DAY=86400000
let trace,focusTime=0,ext,owner
function notebook(){
 const user=key+'.practice.'+(account?.id||'guest')
 if(owner!==user){
  owner=user;ext={items:{},modes:{},cards:[],seconds:0,tests:[]}
  try{Object.assign(ext,JSON.parse(localStorage.getItem(user)))}catch{}
 }
 return ext
}
function persist(){try{localStorage.setItem(owner,JSON.stringify(ext))}catch{warn('Не удалось сохранить дневник. Проверь место в браузере.')}}
function touchClock(){focusTime=Date.now()}
function recordWord(i,ok,mode,days){
 const x=notebook(),now=Date.now(),m=x.modes[mode]||[0,0],old=x.items[i]
 trace={i,mode,old,m,time:x.seconds}
 if(focusTime)x.seconds+=Math.min(120,Math.round((now-focusTime)/1000))
 touchClock()
 const span=days??(ok?Math.min(180,Math.max(1,(old?.span||0)*2)):1/144)
 x.items[i]={first:old?.first||(ok&&!db.known[i]?now:0),span,due:now+Math.round(span*DAY),right:(old?.right||0)+Number(ok),total:(old?.total||0)+1}
 x.modes[mode]=[m[0]+1,m[1]+Number(ok)]
 persist()
}
function undoWord(){
 if(!trace)return
 const {i,mode,old,m,time}=trace,x=notebook()
 x.items[i]=old;x.modes[mode]=m;x.seconds=time;trace=null;persist()
}
function dueList(){
 const x=notebook(),now=Date.now()
 return words.map((_,i)=>i).filter(i=>x.items[i]?x.items[i].due<=now:db.known[i]||db.errors[i]).sort((a,b)=>(x.items[a]?.due||0)-(x.items[b]?.due||0))
}
function todayPanel(){
 const p=profileData(),done=p.days[localDay()]?.[0]||0,n=dueList().length
 let streak=0
 while(p.days[localDay(streak+(done?0:1))]?.[0])streak++
 return `<section class="plan"><div><small>今日 · Сегодня　/　Серия · ${streak} дн.</small><h2>${n?'Повторить · '+wordCount(n):done>=(p.target||10)?'Цель достигнута':'План на день'}</h2><small>${n?'Около '+Math.ceil(n/5)+' мин':done+' из '+(p.target||10)+' ответов · HSK '+level}</small></div><div class="row">${primary(n?'Повторить →':'Начать практику →',n?'reviewDue()':'reviewNow()')}${button('Мини-экзамен','examMenu()','plain')}</div></section>`
}
function popup(title,body){
 stopSound()
 studio.innerHTML=`<div class="bar"><h2>${title}</h2>${button('Закрыть','studio.close()','plain')}</div>`+body
 if(!studio.open)studio.showModal()
 studio.scrollTop=0
}
studio.addEventListener('close',()=>{stopSound();if([0,1,3,8].includes(view))render()})
function detail(i){
 const [h,,r,l]=words[i]
 const related=words.flatMap(([t],j)=>j!==i&&t.includes(h)?[j]:[]).slice(0,5)
 popup('HSK '+l,`<div class="center stack"><strong class="han">${esc(h)}</strong><span class="pinyin">${tones(i)}</span><b>${esc(r)}</b>${speaker(i)}${exampleHTML(i)}</div>
 <small>${wordStats(i)}</small>
 <div class="row">${button('Прописать','studio.close();openWriting(['+i+'])')}${button('Повторить','reviewNow(['+i+'])','primary')}</div>
 ${related.length?'<small>Слова с '+esc(h)+'</small><div class="row">'+related.map(j=>button(esc(words[j][0]),'detail('+j+')')).join('')+'</div>':''}`)
}
let queue,personal,scheduled=false
// A review action must never fall back to new words if the queue expires.
function reviewDue(){
 const due=dueList()
 if(!due.length){render();return}
 reviewNow(due,false,true)
}
function reviewNow(list,custom=false,fromSchedule=false){
 const x=notebook()
 queue=list||dueList();personal=custom;scheduled=fromSchedule||(!list&&queue.length>0)
 if(!queue.length)queue=shuffle(words.flatMap((w,i)=>w[3]===level&&!x.items[i]?[i]:[])).slice(0,Math.min(10,profileData().target||10))
 if(!queue.length)return popup('Всё повторено' ,'Следующая тренировка появится, когда подойдёт срок.')
 touchClock();reviewCard()
}
function intervals(i){
 const d=Math.floor(notebook().items[i]?.span||0)
 return [1/144,Math.max(1,Math.floor(d*1.2)),Math.max(3,d*2),Math.max(7,d*3)].map(n=>Math.min(n,365))
}
function reviewCard(show=false){
 if(!queue.length)return popup('Готово','<h2 class="complete">Практика завершена</h2>'+primary('Закончить','studio.close()'))
 const i=queue[0],[h,p,r]=personal?notebook().cards[i]:words[i]
 popup('Осталось · '+queue.length,`<div class="center stack" ${scheduled?'data-scheduled':''}><strong class="han">${esc(h)}</strong>${personal?'':speaker(i)}
 ${show?'<p>'+esc(pinyinText(p))+'</p><b>'+esc(r)+'</b>':primary('Показать ответ','reviewCard(true)')}</div>`+
 (show?(personal?primary('Дальше','queue.shift();reviewCard()'):'<div class="ratings">'+intervals(i).map((n,j)=>button(['Снова','Трудно','Помню','Легко'][j]+'<small>'+(j?n+' дн.':'10 мин')+'</small>','rateWord('+j+')')).join('')+'</div>'):''))
}
function rateWord(j){
 const i=queue.shift();undo=null
 recordWord(i,j>0,'review',intervals(i)[j]);markActivity(j>0,false)
 if(j)db.known[i]=true;else{delete db.known[i];db.errors[i]=(db.errors[i]||0)+1}
 save();
 if(scheduled)queue=dueList()
 if(view===0||view===3)render()
 reviewCard()
}
let exam
function examMenu(){
 popup('Мини-экзамен',`<p>10 заданий на слух и 10 на чтение. Тренировка лексики в свободном темпе, без официального балла HSK.</p><label>Уровень <select id="examLevel">${[1,2,3,4,5].map(n=>`<option value="${n}" ${n===(level||db.goal||1)?"selected":""}>HSK ${n}</option>`).join("")}</select></label>${primary("Начать","beginExam(Number(document.querySelector('#examLevel').value))")}`)
}
function beginExam(n){
 undo=null
 const pool=words.flatMap((w,i)=>w[3]===n?[i]:[])
 exam={n,pool,list:shuffle(pool).slice(0,20),bad:[],pos:0}
 touchClock();examQuestion()
}
function examQuestion(){
 const {list,pos,pool,n,bad}=exam
 if(pos===20){
  notebook().tests.unshift([n,20-bad.length,Date.now()]);persist()
  return popup('HSK '+n,`<h2 class="complete">Верно · ${20-bad.length} / 20</h2>`+(bad.length?primary('Повторить ошибки','reviewNow(exam.bad.slice())')+bad.map(i=>'<p>'+esc(words[i][0]+' · '+words[i][2])+'</p>'+exampleHTML(i)).join(''):'Без ошибок'))
 }
 const i=list[pos],used=new Set([translationKey(words[i][2])]),opts=[i]
 for(const j of shuffle(pool)){
  const k=translationKey(words[j][2])
  if(!used.has(k)&&words[j][0]!==words[i][0]){opts.push(j);used.add(k)}
  if(opts.length===4)break
 }
 popup('HSK '+n+' · '+(pos+1)+' / 20',progress(pos,20)+(pos<10?"Что значит услышанное слово?":"Выбери перевод")+(pos<10?speaker(i):'<strong class="center han">'+esc(words[i][0])+'</strong>')+shuffle(opts).map(j=>button(esc(words[j][2]),'examAnswer('+j+')')).join(''))
 if(pos<10)say(i)
}
function examAnswer(j){
 const i=exam.list[exam.pos],ok=i===j
 recordWord(i,ok,exam.pos<10?3:4);markActivity(ok,true)
 if(!ok){exam.bad.push(i);db.errors[i]=(db.errors[i]||0)+1;delete db.known[i]}else db.known[i]=true
 save();exam.pos++;examQuestion()
}
function analyticsPanel(){
 const x=notebook(),days=profileData().days
 const totals=[7,30,365].map(n=>Array.from({length:n},(_,i)=>days[localDay(i)]?.[0]||0).reduce((a,b)=>a+b,0))
 const firsts=Object.values(x.items).filter(v=>v?.first>Date.now()-7*DAY).length
 const remaining=db.goal?words.filter((w,i)=>w[3]<=db.goal&&!db.known[i]).length:0
 const estimate=firsts&&remaining?Math.ceil(7*remaining/firsts):0
 const hard=Object.keys(db.errors).filter(i=>words[i]).sort((a,b)=>db.errors[b]-db.errors[a]).slice(0,5)
 return `<section class="stack"><h2>Дневник практики</h2><small>Ответы за неделю / месяц / год</small><b>${totals.join('　/　')}</b>
 ${estimate?'<small>До HSK '+db.goal+' около '+estimate+' дн. при темпе '+firsts+' новых слов за неделю</small>':''}
 <small>На устройстве в бете · около ${Math.round(x.seconds/60)} мин</small>
 ${Object.entries(x.modes).map(([m,[n,k]])=>n?'<div class="bar">'+(modes[m]||'Повторение')+'<b>'+k+' / '+n+' · '+Math.round(k*100/n)+'%</b></div>':'').join('')}
 ${hard.length?'<small>Частые ошибки</small><div class="row">'+hard.map(i=>button(esc(words[i][0]),'detail('+i+')')).join('')+'</div>':''}
 ${x.tests.slice(0,3).map(([l,k,t])=>'<small>'+new Date(t).toLocaleDateString('ru')+' · HSK '+l+' · '+k+' / 20</small>').join('')}</section>`
}
function myCards(){
 const cards=notebook().cards
 return '<section class="stack"><div class="bar"><h2>Свои карточки · '+cards.length+'</h2>'+button('+ Добавить','newCard()','soft')+'</div><small>Хранятся на этом устройстве</small>'+(cards.length?primary('Тренироваться','reviewNow(shuffle(notebook().cards.map((_,i)=>i)),true)')+'<details><summary>Посмотреть</summary>'+cards.map((a,i)=>'<div class="bar">'+esc(a.join(' · '))+button('Удалить','removeCard('+i+')','plain')+'</div>').join('')+'</details>':'')+'</section>'
}
function newCard(){
 popup('Своя карточка','<form class="stack" onsubmit="addCard(event)">'+['Слово','Пиньинь','Перевод'].map((l,i)=>'<label>'+l+'<input name="field" maxlength="160" '+(i===1?'':'required')+'></label>').join('')+'<button class="primary">Сохранить</button></form>')
}
function addCard(e){
 e.preventDefault()
 const values=new FormData(e.target).getAll('field').map(s=>s.trim())
 if(!values[0]||!values[2])return
 notebook().cards.push(values);persist();studio.close()
}
function removeCard(i){if(confirm('Удалить карточку?')){notebook().cards.splice(i,1);persist();render()}}
function shareSet(i){
 const url=location.origin+location.pathname+'#set='+db.sets[i].keys.join(',')
 popup('Поделиться уроками','<p>В ссылке только номера уроков. Название и прогресс останутся у тебя.</p><input readonly id="linkSet" value="'+url+'">'+primary('Скопировать','copySet()'))
}
async function copySet(){
 const el=document.querySelector('#linkSet')
 try{await navigator.clipboard.writeText(el.value);studio.querySelector('.primary').textContent='Скопировано'}catch{el.select()}
}
function readShare(){
 if(!location.hash.startsWith('#set='))return
 const list=[...new Set(location.hash.slice(5).split(','))]
 if(!list.length||!list.every(k=>allLessons.includes(k)))return warn('Ссылка на уроки повреждена')
 history.replaceState(null,'',location.pathname);openLesson(list)
}
function backup(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({version:2,known:db.known,stars:db.stars,errors:db.errors,sets:db.sets,practice:notebook()})],{type:'application/json'}))
 a.download='JadeHSK-'+localDay()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function chooseBackup(input){
 const file=input.files[0]
 if(!file)return
 document.querySelector('#fileName').textContent=file.name
 input.value=''
 restore(file)
}
async function restore(file){
 if(!file)return
 try{
  if(file.size>5000000)throw Error()
  const data=JSON.parse(await file.text()),x=notebook(),p=data.practice
  if(data.version!==2||!Array.isArray(p.cards)||!p.cards.every(c=>Array.isArray(c)&&c.length===3&&c.every(t=>typeof t==='string'&&t.length<=160)))throw Error()
  const clean=Object.entries(p.items).filter(([i,r])=>/^\d+$/.test(i)&&words[i]&&r&&['span','due','right','total'].every(k=>Number.isFinite(r[k])&&r[k]>=0))
  const sets=setsOf(data.sets)
  if(!confirm('Добавить слова, избранное, ошибки, наборы, интервалы и свои карточки в текущий профиль?'))return
  for(const [i,r] of clean)if(!x.items[i])x.items[i]=r
  words.forEach((w,i)=>{
   for(const k of ['known','stars'])if(data[k]?.[i]===true)db[k][i]=true
   if(Number.isSafeInteger(data.errors?.[i])&&data.errors[i]>0)db.errors[i]=Math.max(db.errors[i]||0,data.errors[i])
  })
  db.sets=setsOf(db.sets,sets)
  x.cards=[...new Set([...x.cards,...p.cards].map(c=>JSON.stringify(c)))].map(c=>JSON.parse(c))
  persist();save();warn('Данные добавлены')
 }catch{warn('Не удалось прочитать копию JadeHSK 2.1')}
}
function toolsPanel(){
 return '<section class="stack"><h2>JadeHSK 2.1</h2><small>Бета · сборка '+new URL(document.querySelector('script[src^="app.js"]').src).searchParams.get('v')+'</small>'+button('Скачать для офлайн-занятий','offline(this)','soft')+'<small>Около 26 МБ с голосом Huayan и письмом. На iPhone открой в Safari → Поделиться → На экран «Домой». Загрузи курс в установленном приложении.</small><h2>Копия слов и наборов</h2><small>Знакомые слова, избранное, ошибки, интервалы, наборы и свои карточки. Без данных входа.</small>'+button('Скачать копию','backup()')+'<div class="stack"><b>Восстановить из копии</b><div class="fileRow"><button type="button" class="filePick" onclick="this.nextElementSibling.click()" aria-describedby="fileName">Выбрать файл</button><input hidden type="file" accept=".json,application/json" onchange="chooseBackup(this)"><small id="fileName" role="status">Файл не выбран</small></div></div><details><summary>Как хранятся данные</summary><p>Гостевые занятия, дневник 2.0, свои карточки и интервалы хранятся в этом браузере. При входе в Supabase отправляются профиль, счётчики активности, знакомые слова, ошибки, избранное, наборы и недавние уроки. Вход через Google может открыть основную версию. Вернись в бете и обнови страницу. Без сети доступен гостевой режим. Для удаления облачных данных обратись к владельцу проекта.</p></details></section>'
}
async function offline(b){
 b.disabled=true
 try{
  if(!('serviceWorker' in navigator))throw Error()
  await navigator.serviceWorker.register('./sw.js');const reg=await navigator.serviceWorker.ready
  const channel=new MessageChannel()
  channel.port1.onmessage=e=>{b.textContent=e.data;if(!e.data.startsWith('Загрузка'))b.disabled=false}
  reg.active.postMessage('download',[channel.port2])
 }catch{b.disabled=false;b.textContent='Офлайн-режим недоступен'}
}
function initStudio(){
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
 function refreshSchedule(){
  if(document.hidden||board.open)return
  if(studio.open){
   if(scheduled&&studio.querySelector('[data-scheduled]')){
    const due=dueList()
    const current=queue[0]
    queue=due
    if(current!==queue[0])reviewCard()
    else studio.querySelector('h2').textContent='Осталось · '+queue.length
   }
   return
  }
  if(view===3&&document.querySelector('.reviewTabs button')?.textContent!=='К повторению · '+dueList().length)render()
  if(view===0){
   const el=document.querySelector('.plan')
   if(el&&!el.contains(document.activeElement))el.outerHTML=todayPanel()
  }
 }
 setInterval(refreshSchedule,10000)
 document.addEventListener("visibilitychange",refreshSchedule)
 readShare();window.addEventListener('hashchange',readShare)
}
