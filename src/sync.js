// One atomic local envelope holds both the last observed revision and unsent work.
export function attachSync(W,api,storage){
 let state=JSON.parse(storage.getItem(W.key)||'null')||{revision:0,dirty:false,data:{name:'Friend',currency:'USD',items:[],plans:{},demo:false}}
 let ui,busy=false,conflict=null,timer,initial,status='Checking cloud…'
 async function preload(){
  if(!navigator.onLine||state.dirty||state.revision)return
  try{initial=await api.read(0)}catch{/* Open locally and retry on reconnect. */}
 }
 const save=next=>{
  storage.setItem(W.key,JSON.stringify(next))
  state=next
 }
 const report=text=>{
  status=text
  const node=document.getElementById('cloudState')
  if(node)node.textContent=text
  const banner=document.getElementById('syncNotice')
  if(banner){
   banner.hidden=!conflict&&!text.startsWith('Sync paused')&&!text.startsWith('Offline')
   banner.textContent=conflict?'Two copies changed. Review in Settings':text
  }
 }
 const schedule=()=>{clearTimeout(timer);timer=setTimeout(sync,650)}
 W.read=()=>structuredClone(state.data)
 W.write=data=>{
  const copy=JSON.parse(JSON.stringify(data))
  save({...state,dirty:true,data:copy})
  if(!conflict)report('Saved on device · sync pending')
  schedule()
 }
 W.account=()=>'<p id="cloudState">'+status+'</p><div class="row wrap"><button class="outline" onclick="Willow.sync()">Sync now</button><button class="outline" onclick="Willow.signout()">Sign out</button></div><p class="muted">This device stores a local copy. Resetting your planner also clears cloud entries after syncing. Your screen lock belongs to this device.</p>'
 W.connect=hooks=>{
  ui=hooks
  if(initial?.payload){
   try{
    ui.validate(initial.payload)
    save({revision:initial.revision,data:initial.payload,dirty:false})
    ui.hydrate(structuredClone(initial.payload))
   }catch{status='Sync paused · check cloud data or device storage'}
   initial=null
  }
  const notice=document.createElement('button')
  notice.id='syncNotice';notice.className='primary';notice.hidden=true
  notice.style.cssText='position:fixed;bottom:82px;right:14px;z-index:2;max-width:85vw'
  notice.onclick=()=>{window.go(13);if(conflict)W.sync()}
  document.body.append(notice)
  addEventListener('online',sync)
  addEventListener('offline',()=>report('Offline · changes stay on this device'))
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
  setInterval(()=>{if(!document.hidden)sync()},30000)
  setTimeout(sync,0)
 }
 function apply(remote){
  ui.validate(remote.payload)
  save({revision:remote.revision,dirty:false,data:remote.payload})
  conflict=null
  ui.update(JSON.parse(JSON.stringify(state.data)))
  report('Synced')
 }
 function review(){
  if(!conflict||!ui.ready())return
  window.show('Choose a planner copy','<p>Both copies changed. Download your device copy before choosing. The selected copy replaces the other one.</p><div class="row wrap"><button class="outline" onclick="Willow.backup()">Download device copy</button><button class="outline" onclick="Willow.resolve(false)">Use cloud copy</button><button class="primary" onclick="Willow.resolve(true)">Keep device copy</button></div>')
 }
 W.backup=()=>ui.exportData()
 W.resolve=local=>{
  if(!conflict)return
  document.getElementById('modal').close()
  if(local){save({...state,revision:conflict.revision,dirty:true});conflict=null;sync()}
  else apply(conflict)
 }
 async function sync(){
  if(!ui||busy||conflict)return
  if(!navigator.onLine){report('Offline · changes stay on this device');return}
  busy=true
  try{
   if(state.dirty){
    const sent=state
    const revision=await api.write(sent.revision,sent.data)
    if(Number.isSafeInteger(revision)&&revision>sent.revision){
     save({...state,revision,dirty:sent!==state})
     if(state.dirty){schedule();return}
     report('Synced');return
    }
   }
   const remote=await api.read(state.revision)
   if(remote.revision!==state.revision){
    ui.validate(remote.payload)
    if(state.dirty){
     conflict=remote
     report('Sync paused · choose a copy')
     review()
    }else if(ui.ready())apply(remote)
    else report('Cloud update waiting · finish editing')
   }else if(state.dirty)schedule()
   else report('Synced')
  }catch{report('Sync paused · check connection or sign in again')}
  finally{busy=false}
 }
 W.sync=()=>conflict?review():sync()
 return {pending:()=>state.dirty,sync,preload}
}
