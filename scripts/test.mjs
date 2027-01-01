import {chromium} from 'playwright-core'
import {PGlite} from '@electric-sql/pglite'
import {readFileSync,existsSync,mkdirSync,copyFileSync} from 'node:fs'
import {createServer} from 'node:http'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {extname} from 'node:path'
import {pathToFileURL} from 'node:url'

const uid='12345678-1234-4234-8234-123456789000'
const pg=new PGlite()
await pg.exec(`create role anon; create role authenticated;
 create schema auth;create table auth.users(id uuid primary key);
 insert into auth.users values ('${uid}'),('12345678-1234-4234-8234-123456789001');
 create function auth.uid() returns uuid language sql stable as $$select current_setting('app.uid')::uuid$$;
 grant usage on schema auth to authenticated;`)
await pg.exec(readFileSync('cloud/schema.sql','utf8'))
await pg.exec('set role anon')
await assert.rejects(pg.query("select public.save_planner(0,'{}')"))
await pg.exec("set role authenticated; set app.uid='"+uid+"'")
const write=async expected=>(await pg.query("select public.save_planner($1,'{}') as v",[expected])).rows[0].v
assert.equal(await write(0),1)
assert.equal(await write(0),null)
assert.equal(await write(1),2)
assert.equal(await write(1),null)
await assert.rejects(pg.query('delete from public.planners'))
await pg.exec("set app.uid='12345678-1234-4234-8234-123456789001'")
assert.equal((await pg.query('select * from public.planners')).rows.length,0)
assert.equal(await write(2),null)
assert.equal(await write(0),1)
await pg.close()
console.log('PASS PostgreSQL RLS, grants and stale writes')
execFileSync(process.execPath,['scripts/build.mjs','online'],{env:{...process.env,WILLOW_TEST:'1',SUPABASE_URL:'https://fixture.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fixture_123456789'}})
const executablePath=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync)
const browser=await chromium.launch({executablePath,headless:true})
try{
for(const mode of ['buyer','demo','online']){
 const folder='.test-dist/'+mode+'.zip.'+mode+'.zip'
 mkdirSync(folder,{recursive:true})
 copyFileSync('dist/'+mode+'/index.html',folder+'/index.html')
 const page=await browser.newPage()
 await page.goto(pathToFileURL(folder+'/index.html').href)
 if(mode==='online')assert.match(await page.innerText('body'),/hosted website/)
 else{
  await page.waitForSelector('.hero',{timeout:4000})
  assert.equal(await page.evaluate(()=>Willow.mode),mode)
  await page.click('text=Quick add')
  await page.waitForSelector('dialog[open]')
 }
 await page.close()
 console.log('PASS isolated ZIP index',mode)
}
for(const file of ['buyer/index.html','demo/index.html','online/index.html','Willow-buyer.html','Willow-demo.html']){
 const p=await browser.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL('dist/'+file).href)
 if(file.startsWith('online'))await p.waitForSelector('.gate h2',{timeout:4000})
 else{
  await p.waitForSelector('.hero',{timeout:4000})
  assert.equal(await p.evaluate(()=>Willow.mode),file.includes('buyer')?'buyer':'demo')
  await p.click('text=Quick add')
  await p.waitForSelector('dialog[open]')
 }
 assert.deepEqual(errors,[])
 await p.close()
 console.log('PASS file://',file)
}
for(const mode of ['buyer','demo','online']){
 const online=mode==='online',root=(online?'.test-dist/':'dist/')+mode+'/'
 const config=JSON.parse(readFileSync(root+'vercel.json'))
 const headers=Object.fromEntries(config.headers[0].headers.map(h=>[h.key,h.value]))
 const server=createServer((req,res)=>{
  const name=req.url==='/'?'index.html':req.url.slice(1)
  if(!/^[\w.-]+$/.test(name)||!existsSync(root+name)){res.writeHead(404).end();return}
  res.writeHead(200,{...headers,'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png'}[extname(name)]||'application/json'}).end(readFileSync(root+name))
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const context=await browser.newContext()
 let row=null
 try{
 if(online)await context.route('https://fixture.supabase.co/**',async route=>{
  const r=route.request(),url=new URL(r.url()),path=url.pathname
  const user={id:uid,email:'test@example.invalid',aud:'authenticated',role:'authenticated',app_metadata:{},user_metadata:{}}
  const answer=json=>route.fulfill({json,headers:{'access-control-allow-origin':'*'}})
  if(path.endsWith('/otp'))return answer({})
  if(path.endsWith('/verify'))return answer({access_token:'fixture',token_type:'bearer',expires_in:3600,refresh_token:'fixture-refresh',user})
  if(path.endsWith('/user'))return answer(user)
  if(path.endsWith('/logout'))return answer({})
  assert.equal(r.headers().authorization,'Bearer fixture')
  if(path.endsWith('/planners'))return answer(row?[row]:[])
  if(path.endsWith('/save_planner')){
   const {expected,snapshot}=r.postDataJSON()
   if(expected!==(row?.revision||0))return answer(null)
   row={revision:expected+1,payload:snapshot}
   return answer(row.revision)
  }
  return route.abort()
 })
 const page=await context.newPage(),errors=[]
 page.setDefaultTimeout(6500)
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,180))})
 await page.goto('http://127.0.0.1:'+server.address().port)
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null)
 assert.equal((await page.evaluate(async()=>await (await caches.open((await caches.keys())[0])).keys().then(a=>a.length))),online?8:7)
 if(online){
  await page.fill('input[type=email]','test@example.invalid')
  await page.click('text=Send code')
  await page.fill('input[autocomplete=one-time-code]','123456')
  await page.click('text=Verify code')
 }
 await page.waitForSelector('.hero')
 const manifest=await page.evaluate(async()=>await (await fetch('/manifest.webmanifest')).json())
 assert.equal(manifest.display,'standalone')
 for(const icon of manifest.icons){
  assert.equal(await page.evaluate(async path=>{let img=new Image();img.src=path;await img.decode();return img.width+'x'+img.height},icon.src),icon.sizes)
 }
 await page.evaluate(()=>go(13))
 await page.getByRole('button',{name:'Install app'}).click()
 await page.waitForSelector('dialog[open]')
 await page.keyboard.press('Escape')
 await page.evaluate(()=>go(0))
 await page.click('text=Quick add')
 await page.locator('dialog button').filter({hasText:'Tasks'}).click()
 await page.fill('dialog [name=title]','Persistence check')
 await page.locator('dialog form .primary').click()
 for(const width of [375,820,1440]){
  await page.setViewportSize({width,height:850})
  const failed=await page.evaluate(()=>{const issues=[];for(let k=0;k<15;k++){go(k);if(document.documentElement.scrollWidth>innerWidth)issues.push(k)}go(0);return issues})
  assert.deepEqual(failed,[])
 }
 if(mode==='demo'){
  await page.evaluate(()=>download(false))
  assert.match(await page.innerText('dialog'),/Free demo/)
  await page.keyboard.press('Escape')
  await page.evaluate(()=>{for(let i=0;i<4;i++)db.items.push({k:2,date:today,title:'Example'});edit(2)})
  assert.match(await page.innerText('dialog'),/Free demo/)
  await page.keyboard.press('Escape')
 }else if(!online){
  const exported=page.waitForEvent('download')
  await page.evaluate(()=>download(false))
  assert.match((await exported).suggestedFilename(),/json$/)
 }
 if(online){
  await page.evaluate(()=>Willow.sync())
  await page.waitForFunction(()=>!JSON.parse(localStorage.getItem(Willow.key)).dirty)
  assert.equal(row.payload.items[0].title,'Persistence check')
 }
 await context.setOffline(true)
 await page.reload()
 await page.waitForSelector('.hero')
 assert(await page.evaluate(()=>db.items.some(x=>x.title==='Persistence check')))
 if(online){
  await page.evaluate(()=>{db.name='Offline edit';save()})
  row.revision++;row.payload.name='Other device'
  await context.setOffline(false)
  await page.evaluate(()=>Willow.sync())
  await page.click('text=Keep device copy')
  await page.waitForFunction(()=>!JSON.parse(localStorage.getItem(Willow.key)).dirty)
  assert.equal(row.payload.name,'Offline edit')
  row.revision++;row.payload.name='From cloud'
  await page.evaluate(()=>Willow.sync())
  assert.equal(await page.evaluate(()=>db.name),'From cloud')
  await page.evaluate(()=>{localStorage.removeItem(Willow.key)})
  await page.reload()
  await page.waitForSelector('.hero')
  assert.equal(await page.evaluate(()=>db.name),'From cloud')
  await page.evaluate(()=>Willow.signout())
  await page.waitForSelector('input[type=email]')
 }
 assert.deepEqual(errors,[])
 console.log('PASS',mode,'navigation, responsive layout, storage, offline reload',online?'and mock OTP/sync/conflict':'')
 }finally{await context.close();server.closeAllConnections();server.close()}
}
}finally{await browser.close()}
