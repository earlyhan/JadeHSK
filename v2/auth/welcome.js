function welcome(){
 const pop=document.createElement('dialog')
 pop.className='lake'
 pop.setAttribute('aria-label','Настройка профиля')
 pop.innerHTML=`
 <button class="switch-light"></button>
 <div class="pane">
 <div class="seal"><img src="assets/jade.svg" alt="">JadeHSK</div>
 <form>
  <div data-step="1">
   <h2>Как тебя называть?</h2>
   <label>Имя или никнейм<input autocomplete="nickname" maxlength="24" name="nick"></label>
   <label>Аватар<select name="avatar"><option value="">Авто</option>
   ${['玉','茶','月','龙','竹','山'].map(a=>'<option>'+a+'</option>').join('')}</select></label>
  </div>
  <div data-step="2" hidden>
   <h2>С чего начнём?</h2>
   <label>Открыть уроки<select name="course">
    ${[1,2,3,4,5].map(n=>'<option value="'+n+'">HSK '+n+'</option>').join('')}
   </select></label>
   <label>Ответов в день<select name="target">
    ${[5,10,15,20,30,50].map(n=>'<option>'+n+'</option>').join('')}
   </select></label>
   <p>Имя, аватар и цель можно изменить в профиле.</p>
  </div>
  <button class="next">Дальше →</button>
 </form>
 <button class="skip">Пропустить</button>
 </div>`
 document.body.append(pop)
 const form=pop.querySelector('form'),fields=form.elements
 const p=localActivity()
 fields.nick.value=p.nick||account.displayName.slice(0,24)
 fields.avatar.value=p.avatar||''
 fields.target.value=p.target||10
 fields.course.value=level||1
 const [first,second]=form.querySelectorAll('[data-step]')
 const skip=pop.querySelector('.skip')
 skip.onclick=()=>{
  if(second.hidden)return pop.close()
  first.hidden=false;second.hidden=true
  skip.textContent='Пропустить'
  form.querySelector('button').textContent='Дальше →'
 }
 form.onsubmit=e=>{
  e.preventDefault()
  if(!first.hidden){
   first.hidden=true;second.hidden=false
   skip.textContent='Назад'
   form.querySelector('button').textContent='Начать обучение →'
   fields.course.focus()
   return
  }
  db.goal=level=Number(fields.course.value)
  pop.close()
  editProfile(form)
  go(0)
 }
 pop.onclose=()=>pop.remove()
 lightScene(pop)
 pop.showModal()
}
