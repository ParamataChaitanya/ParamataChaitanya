const fs=require('fs'),w=JSON.parse(fs.readFileSync(0,'utf8')).slice(-53),cells=[],route=[],colors=['#28213e','#635183','#ab87d0','#dd9567','#ffce89']
w.forEach((week,x)=>week.contributionDays.forEach(d=>cells.push({x,y:d.weekday,n:['NONE','FIRST_QUARTILE','SECOND_QUARTILE','THIRD_QUARTILE','FOURTH_QUARTILE'].indexOf(d.contributionLevel)})))
if(w.length < 52 || !w.every(week => week.contributionDays.length && week.contributionDays.every(d => /^\d{4}-\d{2}-\d{2}$/.test(d.date))) || cells.some(c => c.n < 0 || !Number.isInteger(c.y) || c.y < 0 || c.y > 6)) throw Error("Invalid contribution calendar")
let x=-1,y=3
function go(a,b){while(x!==a||y!==b){if(x!==a)x+=Math.sign(a-x);else y+=Math.sign(b-y);route.push([x,y])}}
for(let i=0;i<w.length;i++){
 let ys=cells.filter(c=>c.x===i&&c.n).map(c=>c.y)
 if(!ys.length)continue
 go(i,y)
 if(Math.abs(y-ys[0])>Math.abs(y-ys.at(-1)))ys.reverse()
 for(let j of ys)go(i,j)
}
go(54,y)
let pct=i=>(90*i/route.length).toFixed(3)+'%',css='@keyframes crawl{'+route.map(([a,b],i)=>pct(i)+'{transform:translate('+a*16+'px,'+b*16+'px)}').join('')+'100%{transform:translate(864px,'+y*16+'px)}}'
let tiles='',snake=''
for(let [i,c] of cells.entries()){
 let r='<rect x="'+16*c.x+'" y="'+16*c.y+'" width="12" height="12" rx="2" '
 tiles+=r+'fill="'+colors[0]+'"/>'
 if(!c.n)continue
 let k=route.findIndex(([a,b])=>a===c.x&&b===c.y)
 if(k<0)throw Error()
 css+='@keyframes eat'+i+'{0%,'+pct(Math.max(0,k-0.3))+'{opacity:1}'+pct(k)+',96%{opacity:0}100%{opacity:1}}'
 tiles+=r+'fill="'+colors[c.n]+'" style="animation:eat'+i+' 15s linear infinite"/>'
}
for(let j=7;j>=0;j--)snake+='<g style="animation:crawl 15s linear '+(13.5*j/route.length)+'s infinite backwards"><rect width="13" height="13" rx="3" fill="'+(j?'#91eb9d':'#d6ffae')+'" opacity="'+(1-j*.08)+'"/>'+(j?'':'<path fill="#100923" d="M8 2h3v3H8zM8 8h3v3H8z"/>')+'</g>'
fs.writeFileSync('snake.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 884 174"><title>Contribution snake through '+w.at(-1).contributionDays.at(-1).date+'</title><style>'+css+'@media(prefers-reduced-motion:reduce){g,rect{animation:none!important}}</style><rect width="884" height="174" rx="10" fill="#0d0a20"/><g font-family="monospace" font-weight="bold" font-size="17" letter-spacing="2"><text x="20" y="30" fill="#ffce89">AFTER HOURS</text><text x="864" y="30" text-anchor="end" fill="#a6f4ae">SNAKE  /  P1</text></g><clipPath id="board"><rect width="844" height="108"/></clipPath><g transform="translate(20 46)" clip-path="url(#board)">'+tiles+snake+'</g></svg>')

