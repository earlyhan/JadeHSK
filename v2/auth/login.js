const notice=document.querySelector('#notice')
const mail=document.querySelector('#mail')
const google=document.querySelector('#google')
const redirectTo=new URL('../',location.href).href
function busy(state){
 google.disabled=state||!cloudConfig.google
 mail.querySelector('button').disabled=state
}
async function prepare(){
 const {auth}=jadeClient()
 const {data,error}=await auth.getSession()
 if(error)throw error
 if(data.session)return location.replace(redirectTo)
 async function send(email){
  busy(true)
  notice.textContent=email?'Отправляем ссылку…':'Открываем Google…'
  try{
   const result=email?await auth.signInWithOtp({email,options:{emailRedirectTo:redirectTo}}):
    await auth.signInWithOAuth({provider:'google',options:{redirectTo}})
   if(result.error)throw result.error
   if(email)notice.textContent='Проверь почту. Открой ссылку в этом же браузере на этом устройстве.'
  }catch(e){
   notice.textContent=e.status===429?'Слишком много попыток. Попробуй позже.':'Не удалось войти. Проверь подключение и попробуй снова.'
  }finally{busy(false)}
 }
 google.onclick=()=>send()
 mail.onsubmit=e=>{e.preventDefault();send(mail.elements.email.value.trim())}
 busy(false)
}
prepare().catch(()=>{notice.textContent='Сервис входа недоступен. Можно заниматься как гость.'})
