const {chromium}=await import('playwright-core'),{pathToFileURL}=await import('node:url'),{mkdirSync}=await import('node:fs')
const data=`2027 Ultimate|Life Planner|Plan your day, track your habits and manage money in one place.|15 planner tabs|Works offline|No login required
Your month,|at a glance|See tasks, events and bills together. Select a date to plan your day.|Monthly calendar|Daily agenda|Sunday or Monday start
A clearer|to-do list|See what needs attention today and what can wait until tomorrow.|Priority labels|Upcoming tasks|Completed list
Watch your|goals grow|Give each goal a target date, add notes and update your progress.|Goal cards|Target dates|Progress bars
Make 2027|your own|Write down your vision, build a bucket list and plan one quarter at a time.|Yearly vision|Quarterly plans|Year in review
Your monthly|money overview|See what came in, what went out and what’s left after bills and savings.|Spending by category|Income vs expenses|Safe to spend
Every entry|in one place|Record income and spending as you go. Select an entry to update it.|Dated entries|Expense categories|Monthly history
Stay ahead|of bills|Check off a payment once and it’s included in your expenses.|Due dates|Unpaid total|Paid bills
Build savings,|track debt|Follow your balances and see how close you are to your monthly targets.|Savings goal|Debt payments|Monthly targets
Small habits,|steady progress|Check off daily habits and spot patterns across the last four weeks.|Daily check-ins|Weekly tracker|28-day history
A moment|for yourself|Check in with your mood, water intake and sleep each day.|Mood notes|Water tracker|Sleep log
One task|at a time|Choose a focus session or a short break while your tasks stay in view.|25 min focus|5 min break|15 min break
Room for|your ideas|Keep lists, reminders and journal entries together in your personal notebook.|Colorful notes|Dated entries|Editable pages
Make it|feel like you|Choose your favorite colors, switch to dark mode and add your own logo.|15 themes|6 background styles|PIN or pattern lock
A simple|start|Find the first steps, learn how the budget works and keep a backup.|Built-in guide|JSON backups|CSV export`.split('\n')
const dir='Willow-Listing'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const p=await browser.newPage({viewport:{width:1350,height:1080},deviceScaleFactor:2,timezoneId:'America/New_York'})
await p.clock.setFixedTime(new Date('2027-03-16T14:00:00Z'))
const file=pathToFileURL('dist/buyer/index.html').href
await p.goto(file)
await p.waitForSelector('.hero')
const logo=await p.locator('.brand svg').evaluate(e=>e.outerHTML)
let files=[]
for(let i=0;i<15;i++){
const [a,b,sub,...tags]=data[i].split('|'),side=[1,4,6,7,9,10,11,14].includes(i),dark=[3,8,11].includes(i)
const bg=['#e7ebda','#f3e6d4','#f8e7dd','#354f46','#e4ebdf','#e7ecdf','#f4e9dc','#f6e4d5','#294b43','#e7efdf','#f6e6db','#303957','#f1e6d9','#e2ece5','#ebeadd'][i]
const accent=dark?'#edcba1':['#925737','#547563','#9c5b44'][i%3]
const w=side?([1,11,14].includes(i)?740:[7,9].includes(i)?850:1000):1390,h=side?Math.round(w*1.13):800,s=side?760/w:.817
const sprig=`<path d="M-15 15Q131 11 266 122" fill="none" stroke="#667956" stroke-width="2"/>${Array.from({length:7},(_,j)=>`<g transform="translate(${10+34*j} ${17+j*5+j*j*1.17}) rotate(${j*4+7})"><path fill="${j%2?'#718867':'#8fa47f'}" d="M0 0Q17 14 13 77Q-18 50 0 0"/><path fill="#58765d" d="M0 0Q12-30 70-32Q38 2 0 0"/></g>`).join('')}`
await p.setContent(`<!doctype html><style>*{box-sizing:border-box}body{margin:0;color:${dark?'#fffaf1':'#263f36'};font:23px/1.45 "Segoe UI",Arial;overflow:hidden;height:1080px;background:radial-gradient(ellipse at 34% 19%,${dark?'#ffffff0f':'#fffdf7dc'},transparent 72%),linear-gradient(115deg,transparent 45%,#7c502010 66%,transparent 79%),${bg}}
.texture{position:absolute;inset:0;opacity:.064;mix-blend-mode:multiply;width:100%;height:100%}
.copy{position:absolute;${side?'top:180px;left:78px;width:435px;':'top:34px;width:100%;text-align:center;'}}
.brand{display:flex;align-items:center;justify-content:${side?'start':'center'};font-size:15px;font-weight:600;letter-spacing:3.5px;gap:12px}
.brand svg{width:32px;height:37px;${dark?'filter:brightness(1.9)':''}}
h1{font:normal ${side?'62px/1.08':'75px/1.15'} Georgia;letter-spacing:-2.9px;margin:${side?'47px 0 27px':'8px 0 6px'}}
h1 em{color:${accent};${side?'display:block':''}}
.lead{${side?'max-width:370px;font-size:24px;line-height:1.55':''};opacity:.89}
footer{display:flex;${side?'flex-direction:column;left:79px;top:660px;gap:23px;':'bottom:41px;left:0;width:100%;justify-content:center;gap:55px;'}position:absolute;font-size:21px;font-weight:500}
footer span{display:flex;align-items:center;gap:13px}
i{width:28px;height:28px;display:grid;place-items:center;color:${dark?'#263f36':'white'};background:${dark?'#eacda7':'#557560'};font:600 16px Arial;border-radius:50%}
.frame{position:absolute;${side?'top:86px;right:45px;':'top:245px;left:50%;transform:translateX(-50%)'};width:${w*s+38}px;height:${h*s+38}px;padding:19px;border-radius:${side?45:31}px;background:linear-gradient(150deg,#3a3a38,#131515 32%,#202222);box-shadow:inset 0 0 0 2px #89897f,inset 0 0 0 4px #171816,0 25px 42px -14px #13131250,0 6px 11px #2e261f2a}
.frame:before{position:absolute;content:"";width:6px;height:6px;border-radius:50%;background:#11151e;box-shadow:inset 1px 1px 2px #485057;top:7px;left:50%}
.screen{width:${w*s}px;height:${h*s}px;border-radius:${side?27:13}px;overflow:hidden}
iframe{width:${w}px;height:${h}px;transform-origin:0 0;transform:scale(${s});border:none}
.base{position:absolute;top:932px;left:44px;width:1262px;height:25px;background:linear-gradient(#eeeeea,#bdbdb7 47%,#878781 60%,#555552 90%);border-radius:3px 3px 55px 55px/3px 3px 24px 24px;box-shadow:0 11px 14px -6px #251b1466}
.base:before{content:"";display:block;margin:auto;width:180px;height:12px;border-radius:0 0 12px 12px;background:linear-gradient(90deg,#777,#dadad6 12%,#e0dfda 88%,#777)}
.line{position:absolute;left:80px;top:612px;width:320px;height:1px;background:currentColor;opacity:.23}
.folio{position:absolute;bottom:90px;left:80px;font:italic 21px Georgia;color:${accent}}
.plant{position:absolute;top:-32px;${side?'left:30px;width:310px;transform:rotate(-12deg);':'left:-75px;width:340px;'}opacity:${dark?.34:.55}}
.right{left:auto;right:-75px;transform:scaleX(-1)}
</style><svg class="texture"><filter id="noise"><feTurbulence baseFrequency=".48" numOctaves="2"/></filter><rect width="100%" height="100%" filter="url(#noise)"/></svg><svg class="plant" viewBox="0 0 340 235">${sprig}</svg>${side?'':`<svg class="plant right" viewBox="0 0 340 235">${sprig}</svg>`}<div class="copy"><div class="brand">${logo}WILLOW &nbsp; / &nbsp; ${i?'2027 LIFE PLANNER':'DIGITAL EDITION'}</div><h1>${a} <em>${b}</em></h1><div class="lead">${sub}</div></div><footer>${tags.map(t=>`<span><i>✓</i>${t}</span>`).join('')}</footer><div class="frame"><div class="screen"><iframe src="${file}"></iframe></div></div>${side?`<div class="line"></div><div class="folio"></div>`:'<div class="base"></div>'}`)
const frame=p.frames()[1]
await frame.waitForSelector('.hero',{timeout:5000})
await frame.evaluate(i=>{
db.demo=false
db.year=['Make time for weekend adventures, more reading and a little more room in my budget.','See the northern lights • Visit Florence • Learn to bake sourdough','Start a reading club and put aside $600 each month.','Take a weekend train trip and plant a kitchen garden.','Visit the coast with friends and practise Italian.','Finish my reading list and plan a family dinner.']
const goals=list(3);goals[0].date='2027-12-31';goals[0].notes='Read a chapter with my morning coffee.';goals[1].date='2027-09-01';goals[1].notes='Practice before our autumn trip.'
sample(3,'Hike 12 new trails',{progress:50,notes:'One new trail every month.',date:'2027-12-01'})
for(const [j,title] of ['Book train tickets','Plan weekend meals','Pick up library books'].entries())sample(2,title,{priority:['High','Medium','Low'][j],date:shift(today,j+1)})
for(const [j,title] of ['Coffee with Maya','Design review','Pilates class','Book club','Dinner with friends','Dentist appointment','Sunday market'].entries())sample(1,title,{time:['09:00','11:30','17:00','18:00','19:00','12:00','10:00'][j],date:shift(today,[0,0,0,5,9,-6,-10][j])})
for(const [j,title] of ['Yoga studio','Music subscription','Home insurance'].entries())sample(7,title,{date:shift(today,-j-1),amount:[49,12,85][j],done:true})
for(const [j,title] of ['Rested','Happy','Focused','Relaxed','Content','Energized'].entries())sample(10,title,{date:shift(today,-j-1),water:[7,8,6,7,8,7][j],sleep:[8,7,7.5,8.5,7,8][j]})
for(const [j,t] of list(9).entries())for(let n=7;n<28;n++)if((n*7+j*5)%13>j)t.days.push(shift(today,-n))
const entries=[['Weekend away','Book the early train. Pack a sketchbook, a light jacket and the camera.'],['Books to read','A Room with a View\nThe Secret Garden\nLittle Women'],['Garden plans','Basil by the kitchen window. Mint in a pot of its own.'],['Dinner with friends','Friday at seven. Lemon pasta, a big green salad and homemade bread.'],['Three good things','A long walk in the sunshine, fresh coffee and a call from my sister.']]
entries.forEach(([title,notes],j)=>sample(12,title,{notes,date:shift(today,-j)}))
if(i===2){
sample(2,'Water the plants',{priority:'Low',done:true})
sample(2,'Choose a birthday gift',{priority:'Medium',date:shift(today,4)})
sample(2,'Return library books',{priority:'Medium'})
}
if(i===7)for(const [j,title] of ['Gym membership','Streaming service','Car insurance','Water bill'].entries())sample(7,title,{date:shift(today,11+j),amount:[35,9,84,28][j]})
if(i===6)list(6).filter(x=>x.date===today).forEach((x,j)=>x.date=shift(today,-Math.floor(j/3)*3))
if(i===11)db.dark=true
go(i)
},i)
const name=await frame.locator('h1').innerText()
const num=String(i+1).padStart(2,'0')
if(side)await p.locator('.folio').evaluate((el,t)=>el.textContent=t,num+'   /   '+name)
const slug=num+'-'+name.toLowerCase().replace(/[^a-z]+/g,'-')+'.png'
console.log(slug)
files.push(slug)
await p.screenshot({path:dir+'/'+slug})
}
const sheet=await browser.newPage({viewport:{width:1200,height:1600}})
await sheet.goto(file)
await sheet.setContent('<style>body{margin:0;display:grid;grid-template-columns:repeat(3,400px)}img{width:400px;height:320px}</style>'+files.map(f=>`<img src="${pathToFileURL(dir+'/'+f).href}">`).join(''))
await sheet.screenshot({path:'Listing-Preview.jpg',quality:92})
await browser.close()

