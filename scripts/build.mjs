import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {build} from 'esbuild'
import {icons} from './icons.mjs'
if(existsSync('.env'))process.loadEnvFile('.env')
const mode=process.argv[2]
const label={demo:'Free Demo',buyer:'Buyer',online:'Online'}[mode]
if(!label||!['demo','buyer','online'].includes(mode))throw Error('Unknown edition')
const online=mode==='online',dir=(process.env.WILLOW_TEST==='1'?'.test-dist/':'dist/')+mode
const url=online?process.env.SUPABASE_URL||'':''
const key=online?process.env.SUPABASE_PUBLISHABLE_KEY||'':''
if(online&&(!url||!key)){
 if(url||key||process.env.VERCEL||process.env.REQUIRE_CLOUD)throw Error('Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY')
 console.warn('Online setup screen only. Configure Supabase before publishing.')
}else if(online&&(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)||!/^sb_publishable_[\w-]{15,}$/.test(key)))throw Error('Expected hosted Supabase URL and public sb_publishable_ key')
mkdirSync(dir,{recursive:true})
const put=(file,data)=>writeFileSync(dir+'/'+file,typeof data==='string'?data:JSON.stringify(data,null,2))
const title='Willow · '+label
const raw=readFileSync('index.html','utf8')
const parts=raw.match(/<script>([\s\S]+?)<\/script>/)
put('planner.js',parts[1])
if(online)put('config.js','window.WillowConfig='+JSON.stringify({url,key}))
const template=raw.replace(parts[0],'<p id="startup" style="text-align:center;padding:20px">Willow Online needs a hosted website and Supabase sign-in. For offline use, open the Buyer or Demo HTML file.</p>'+(online?'<script src="./config.js"></script>':'' )+'<script src="./runtime.js"></script>').replace(/<title>.*?<\/title>/,'<title>'+title+'</title><meta name="theme-color" content="#355444"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./icon-180.png"><link rel="icon" href="./icon-192.png">')
icons(dir)
put('manifest.webmanifest',{name:title+' Life Planner',short_name:'Willow '+label,id:'/',start_url:'/',scope:'/',display:'standalone',background_color:'#f8f5ef',theme_color:'#355444',icons:[192,512].flatMap(n=>['any','maskable'].map(purpose=>({src:'/icon-'+n+'.png',sizes:n+'x'+n,type:'image/png',purpose})))})
await build({entryPoints:['src/runtime.js'],outfile:dir+'/runtime.js',bundle:true,minify:true,platform:'browser',target:'es2021',define:{SINGLE_FILE:'false',EDITION:JSON.stringify(mode),CLOUD_URL:'window.WillowConfig.url',PUBLIC_KEY:'window.WillowConfig.key'}})
let hashes=''
if(online){
 put('index.html',template)
}else{
 const portable=await build({entryPoints:['src/runtime.js'],write:false,bundle:true,minify:true,platform:'browser',target:'es2021',define:{SINGLE_FILE:'true',EDITION:JSON.stringify(mode)}})
 const html=raw.replace('<script>',()=>'<script>'+portable.outputFiles[0].text+'</script><script>').replace(/<title>.*?<\/title>/,'<title>'+title+'</title>')
 const inline=[portable.outputFiles[0].text,parts[1]]
 hashes=inline.map(source=>"'sha256-"+createHash('sha256').update(source.replace(/\r\n?/g,'\n')).digest('base64')+"'").join(' ')
 put('index.html',template.replace(/<p id="startup"[\s\S]*?<\/script>/,()=>inline.map(source=>'<script>'+source+'</script>').join('')))
 writeFileSync(dir+'/../Willow-'+mode+'.html',html)
}
const assets=['/index.html','/planner.js','/runtime.js','/manifest.webmanifest','/icon-180.png','/icon-192.png','/icon-512.png']
if(online)assets.push('/config.js')
const sw=readFileSync('src/sw.js','utf8')
const hash=createHash('sha256').update(sw)
for(const path of assets)hash.update(readFileSync(dir+path))
put('sw.js',sw.replace('__VERSION__',hash.digest('hex').slice(0,20)).replace('__ASSETS__',JSON.stringify(assets)))
const headers={'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Content-Security-Policy':"default-src 'self'; script-src 'self' "+hashes+"; script-src-attr 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self' "+url+"; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"}
put('vercel.json',{framework:null,headers:[{source:'/(.*)',headers:Object.entries(headers).map(([key,value])=>({key,value}))}]})
console.log('Built '+dir)



