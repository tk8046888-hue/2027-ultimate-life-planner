import {execFileSync} from 'node:child_process'
import {readFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
const [mode,action]=process.argv.slice(2)
if(!['buyer','online','demo'].includes(mode)||!['link','preview','production'].includes(action))throw Error('Usage: node scripts/deploy.mjs <demo|buyer|online> <link|preview|production>')
const cwd=resolve('dist',mode)
execFileSync(process.execPath,['scripts/build.mjs',mode],{stdio:'inherit',env:{...process.env,WILLOW_TEST:'0',REQUIRE_CLOUD:'1'}})
function cli(args){
 // All arguments are fixed literals. Vercel CLI must be installed and authenticated.
 execFileSync('vercel',args,{cwd,stdio:'inherit',shell:process.platform==='win32'})
}
if(action==='link')cli(['link'])
else{
 const project=dir=>JSON.parse(readFileSync(resolve('dist',dir,'.vercel/project.json'),'utf8')).projectId
 const id=project(mode)
 if(!id)throw Error('Link a Vercel project first')
 for(const sibling of ['demo','buyer','online']){
  if(mode!==sibling&&existsSync(resolve('dist',sibling,'.vercel/project.json'))&&project(sibling)===id)throw Error('Use a distinct Vercel project per edition.')
 }
 cli(action==='production'?['deploy','--prod']:['deploy'])
}
