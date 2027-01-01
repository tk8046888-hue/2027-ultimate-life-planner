import {createClient} from '@supabase/supabase-js'
import {attachSync} from './sync.js'

export async function online(W,start){
 const client=createClient(CLOUD_URL,PUBLIC_KEY,{auth:{detectSessionInUrl:false,persistSession:true,autoRefreshToken:true}})
 const app=document.getElementById('app')
 app.innerHTML='<div class="gate"><section><h2>Willow Online</h2><p>Opening your planner…</p></section></div>'
 const {data:{session}}=await client.auth.getSession()
 if(!session){
  app.innerHTML='<div class="gate"><form><h2>Willow Online</h2><p>Sign in or create an account by email.</p><label>Email<input type="email" required autocomplete="email"></label><label hidden>Email code<input inputmode="numeric" autocomplete="one-time-code"></label><p role="status"></p><button class="primary">Send code</button> <button type="button" class="outline" hidden>Start over</button></form></div>'
  const form=app.querySelector('form'),[email,code]=form.querySelectorAll('input'),[submit,reset]=form.querySelectorAll('button'),msg=form.querySelector('[role=status]')
  reset.onclick=()=>location.reload()
  form.onsubmit=async e=>{
   e.preventDefault();submit.disabled=true
   try{
    const address=email.value.trim()
    if(code.required){
     const {data,error}=await client.auth.verifyOtp({email:address,token:code.value.trim(),type:'email'})
     if(error||!data.session)throw Error()
     location.reload()
    }else{
     const {error}=await client.auth.signInWithOtp({email:address})
     if(error)throw error
     email.readOnly=true;code.required=true;code.parentElement.hidden=reset.hidden=false
     msg.textContent='Enter the code from your email.';submit.textContent='Verify code';code.focus()
    }
   }catch{msg.textContent=code.required?'Check your code and connection or request a fresh code.':'Could not send a code. Check your connection and try again later.'}
   finally{submit.disabled=false}
  }
  return
 }
 const uid=session.user.id
 const key='willow27.'+new URL(CLOUD_URL).hostname+'.'+uid
 W.key=key
 let leaving=false
 client.auth.onAuthStateChange((event,s)=>{
  if(!leaving&&(event==='SIGNED_OUT'||(s&&s.user.id!==uid)))location.reload()
 })
 // Fence each call to this session, including token refresh and account changes.
 const request=async(path,body)=>{
  const {data:{session:active}}=await client.auth.getSession()
  if(active?.user.id!==uid)throw Error('Session changed')
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000)
  try{
   const response=await fetch(CLOUD_URL+'/rest/v1/'+path,{signal:controller.signal,cache:'no-store',method:body?'POST':'GET',headers:{apikey:PUBLIC_KEY,Authorization:'Bearer '+active.access_token,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined})
   if(!response.ok)throw Error('Sync failed')
   return await response.json()
  }finally{clearTimeout(timeout)}
 }
 const api={
  async read(revision){
   const [meta]=await request('planners?select=revision')
   if(!meta)return {revision:0}
   if(meta.revision===revision)return meta
   const [row]=await request('planners?select=revision,payload')
   if(!row)throw Error()
   return row
  },
  write:(revision,data)=>request('rpc/save_planner',{expected:revision,snapshot:data})
 }
 let sync
 async function launch(){
  sync=attachSync(W,api,localStorage)
  await sync.preload()
  start()
 }
 W.signout=async()=>{
  if(sync.pending()&&!confirm('Changes are waiting to sync. They will remain on this device for your next sign-in. Sign out?'))return
  leaving=true
  const {error}=await client.auth.signOut({scope:'local'})
  if(error){leaving=false;alert('Reconnect and try signing out again.');return}
  if(!sync.pending())localStorage.removeItem(key)
  location.reload()
 }
 if(navigator.locks){
  navigator.locks.request(key,{ifAvailable:true},async lock=>{
   if(!lock){app.textContent='Willow is open in another tab. Close it and reload here.';return}
   await launch()
   await new Promise(resolve=>addEventListener('pagehide',resolve,{once:true}))
  })
  addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 }else await launch()
}
