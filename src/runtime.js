document.getElementById('startup')?.remove()
const app=document.getElementById('app')
const modal=document.getElementById('modal')
let deferred
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferred=event})
const localFile=location.protocol==='file:'
if(!localFile&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>console.warn('Offline setup unavailable'))
function message(title,body){
 modal.innerHTML='<div class="head"><h2>'+title+'</h2></div><p>'+body+'</p><button class="primary">Close</button>'
 modal.querySelector('button').onclick=()=>modal.close()
 if(!modal.open)modal.showModal()
}
const demo=EDITION==='demo'
const key=demo?'willow27.demo':'willow27'
const W=window.Willow={
 mode:EDITION,key,
 read:()=>JSON.parse(localStorage.getItem(key)),
 write:data=>localStorage.setItem(key,JSON.stringify(data)),
 connect(){},
 limit:()=>message('Free demo','Try five personal entries alongside the examples. The buyer edition unlocks unlimited entries, customization, locks and file tools.'),
 settings:()=>'<section style="margin-top:18px"><div class="row wrap"><h2>Willow · '+(demo?'Free demo':EDITION==='buyer'?'Buyer':'Online')+'</h2><button class="outline" onclick="Willow.install()">Install app</button></div>'+(demo?'<p>Try five personal entries. File tools, locks and custom designs are available in the full edition.</p>':'')+(W.account?.()||'')+'</section>',
 async install(){
  if(localFile)return message('Local file','This copy runs directly in your browser. Open the hosted HTTPS version to install it as an app.')
  if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)return message('Willow','Already running as an app.')
  if(deferred){const choice=deferred;deferred=null;await choice.prompt();return}
  message('Install Willow','On iPhone or iPad, open Safari and use Share → Add to Home Screen. On Mac, use Safari → File → Add to Dock. In Chrome or Edge, choose Install from the browser menu when available.')
 }
}
function start(){
 document.body.classList.remove('locked')
 app.innerHTML=''
 if(SINGLE_FILE)return
 const script=document.createElement('script')
 script.src='./planner.js'
 script.onerror=()=>{app.textContent='Could not load Willow. Extract the entire ZIP and open index.html in the extracted folder.'}
 document.body.append(script)
}
if(EDITION==='online'){
 document.body.classList.add('locked')
 if(!window.WillowConfig?.url||!PUBLIC_KEY)app.innerHTML='<div class="gate"><section><h2>Online setup required</h2><p>This edition needs a Supabase project for sign-in and cloud storage. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in the source project, run npm run build:online and deploy dist/online over HTTPS.</p><p>For offline use without an account, open Willow Buyer or Demo.</p></section></div>'
 else if(localFile)app.innerHTML='<div class="gate"><section><h2>Open the hosted planner</h2><p>Use the HTTPS address of your online deployment to sign in. For local testing serve this folder on localhost.</p></section></div>'
 else require('./online.js').online(W,start).catch(()=>{app.textContent='Could not start Willow. Allow browser storage and reload.'})
}else start()

