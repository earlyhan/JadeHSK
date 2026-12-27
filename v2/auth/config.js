const cloudConfig={url:"https://rhjzauxyvmyhhhcvumsb.supabase.co",publishableKey:"sb_publishable_Pn2Uz25j4Oze-AJOuyWsng_0w0xLW8-",google:true};
function jadeClient(){
 return window.supabase.createClient(cloudConfig.url,cloudConfig.publishableKey,{auth:{flowType:"pkce",storageKey:"jadehsk-auth"}})
}
function lightScene(root){
 for(const name of ["haze","gleam"]){
  const layer=document.createElement("span")
  layer.className=name
  layer.setAttribute("aria-hidden","true")
  root.prepend(layer)
 }
 const toggle=root.querySelector('.switch-light')
 let manual=false
 function paint(night){
  root.classList.toggle('night',night)
  toggle.textContent=night?'☀':'☾'
  toggle.setAttribute('aria-label',night?'Включить день':'Включить ночь')
 }
 function auto(){
  const hour=new Date().getHours()
  if(!manual)paint(hour<7||hour>=19)
 }
 toggle.onclick=()=>{manual=true;paint(!root.classList.contains('night'))}
 auto()
 const timer=setInterval(auto,30000)
 root.addEventListener('close',()=>clearInterval(timer),{once:true})
}
