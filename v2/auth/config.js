const cloudConfig={url:"https://rhjzauxyvmyhhhcvumsb.supabase.co",publishableKey:"sb_publishable_Pn2Uz25j4Oze-AJOuyWsng_0w0xLW8-",google:true};
function jadeClient(){
 return window.supabase.createClient(cloudConfig.url,cloudConfig.publishableKey,{auth:{flowType:"pkce",storageKey:"jadehsk-auth"}})
}
// Keep the device preference available before the profile loads.
const themeKey="jade.preview.2.theme"
let jadeTheme
try{
 jadeTheme=localStorage.getItem(themeKey)
 if(!jadeTheme){
  const id=JSON.parse(localStorage.getItem("jadehsk-auth"))?.user?.id
  const cached=JSON.parse(localStorage.getItem(id?"jade.preview.2.profile."+id:"jade.preview.2"))
  jadeTheme=(id?cached?.db:cached)?.theme
 }
}catch{}
if(jadeTheme!=="dark")jadeTheme="light"
function chooseTheme(value){
 jadeTheme=value==="dark"?"dark":"light"
 try{localStorage.setItem(themeKey,jadeTheme)}catch{}
 if(typeof applyTheme==="function")applyTheme()
}
function lightScene(root){
 for(const name of ["haze","gleam"]){
  const layer=document.createElement("span")
  layer.className=name
  layer.setAttribute("aria-hidden","true")
  root.prepend(layer)
 }
 const toggle=root.querySelector('.switch-light')
 function paint(night){
  root.classList.toggle('night',night)
  toggle.textContent=night?'☀':'☾'
  toggle.setAttribute('aria-label',night?'Включить день':'Включить ночь')
 }
 paint(jadeTheme==="dark")
 toggle.onclick=()=>{
  chooseTheme(root.classList.contains('night')?'light':'dark')
  paint(jadeTheme==="dark")
 }
}
