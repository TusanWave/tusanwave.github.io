(()=>{
const $=id=>document.getElementById(id),root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)')
function setting(key,value){
 try{if(value===undefined)return localStorage.getItem('tw-'+key);localStorage.setItem('tw-'+key,value)}catch{}
}
let en=setting('lang')==='en', active=null
root.classList.toggle('light',setting('theme')==='light')
const txt=(cn,english)=>en?english:cn
const clock=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false,timeZone:'Asia/Shanghai'})
function tick(){document.querySelector('.clock time').textContent=clock.format(Date.now())+' UTC+8'}
tick();setInterval(tick,1000)
const translatable=[...document.querySelectorAll('[data-en]')]
translatable.forEach(el=>el.dataset.cn=el.textContent)
function renderList(){
 const query=$('query').value.toLowerCase().trim()
 const results=posts.filter(post=>[post.tags,post.date,...post.title,...post.body.flat()].join(' ').toLowerCase().includes(query))
 $('entries').innerHTML=results.map(post=>`<a class="entry" href="#post/${post.slug}"><time datetime="${post.date.replaceAll('.','-')}">${post.date}</time><div><h3>${post.title[+en]}</h3><small>${post.tags}</small></div><b aria-hidden="true">↗</b></a>`).join('')||'<p>'+txt('没有匹配的文章，试试其他关键词。','No matches. Try another keyword.')+'</p>'
 layout()
}
function read(post){
 const next=posts[(posts.indexOf(post)+1)%posts.length]
 const title=post.title[+en]
 document.title=title+' — TusanWave'
 $('reader').innerHTML=`<div><a href="#writing">← ${txt('全部文章','All writing')}</a><div class="meta">${post.date} &nbsp; / &nbsp; ${post.tags}</div><h2 tabindex="-1">${title}</h2>${post.body.map(section=>section[+en]).map(line=>line[0]==='#'?'<h3>'+line.slice(1)+'</h3>':'<p>'+line+'</p>').join('')}<a class="source" href="${post.link}" target="_blank" rel="noopener">${txt('相关资料','Reference')} ↗</a><a class="following" href="#post/${next.slug}">${txt('下一篇','Next')} / ${next.title[+en]} →</a></div>`
}
function language(){
 root.lang=en?'en':'zh-CN'
 $('lang').textContent=en?'中':'EN'
 $('lang').setAttribute('aria-label',txt('Switch to English','切换到中文'))
 $('theme').setAttribute('aria-label',txt('切换明暗模式','Toggle contrast'))
 $('query').placeholder=txt('搜索标题、语言或主题',$('query').dataset.placeholder)
 $('query').setAttribute('aria-label',$('query').placeholder)
 translatable.forEach(el=>el.textContent=en?el.dataset.en:el.dataset.cn)
 renderList();if(active)read(active)
}
$('lang').onclick=()=>{en=!en;setting('lang',en?'en':'zh');language()}
$('theme').onclick=()=>{
 const light=root.classList.toggle('light')
 setting('theme',light?'light':'dark')
 document.querySelector('meta[name=theme-color]').content=light?'#f4f4f2':'#080808'
}
function search(on){
 $('lookup').hidden=!on
 $('search').setAttribute('aria-expanded',String(on))
 if(on){$('query').focus({preventScroll:true});$('writing').scrollIntoView({behavior:reduce.matches?'instant':'smooth'})}
 else{$('query').value='';renderList();$('search').focus({preventScroll:true})}
}
$('search').onclick=()=>search($('lookup').hidden)
$('clear').onclick=()=>search(false)
$('query').oninput=renderList
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey)return
 if(e.key==='Escape'){
  if(active)go('writing')
  else if(!$('lookup').hidden)search(false)
 }
 if(e.key==='/'&&!active&&e.target!==$('query')){e.preventDefault();search(true)}
})
const wall=document.querySelector('.walls'),hero=document.querySelector('.hero')
function layout(){
 const h=$('sections').offsetHeight
 if(!h||innerWidth<721)return
 const edge=innerWidth<=980?50:110,top=innerWidth*.08
 const lines=[]
 for(let j=0;j<=6;j++){
  const d=1-Math.pow(1-j/6,1.42)
  lines.push(`M${d*edge} ${d*top}H${1000-d*edge}V${h-d*top}H${d*edge}Z`)
 }
 for(let j=1;j<12;j++)lines.push(`M${1000*j/12} 0L${edge+(1000-2*edge)*j/12} ${top} M${1000*j/12} ${h}L${edge+(1000-2*edge)*j/12} ${h-top}`)
 wall.innerHTML=`<svg viewBox="0 0 1000 ${h}" preserveAspectRatio="none"><path d="${lines.join('')}" opacity=".74"/><path id="depthlines"/></svg>`
 motion()
}
let scheduled=false
function motion(){
 scheduled=false;if(active)return
 const rect=$('sections').getBoundingClientRect(),h=rect.height
 const depth=$('depthlines')
 if(depth){
  const y=reduce.matches?h/2:innerHeight*.5-rect.top
  const edge=innerWidth<=980?50:110
  const paths=[]
  for(let i=-4;i<=h/115+4;i++){
   const v=i*115,outer=v+(v-y)*.48
   paths.push(`M0 ${outer}L${edge} ${v}M1000 ${outer}L${1000-edge} ${v}`)
  }
  depth.setAttribute('d',paths.join(''))
 }
 if(!reduce.matches){
  const ratio=Math.min(1,Math.max(0,scrollY/hero.clientHeight))
  $('form').style.transform='translateY('+ratio*25+'%) scale('+(1-ratio*.14)+')'
  document.querySelector('h1 g').setAttribute('transform','translate(682 88) rotate('+ratio*150+')')
 }
}
addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(motion)}},{passive:true})
addEventListener('resize',layout)
new ResizeObserver(layout).observe($('sections'))
function route(name,back=false){
 const wasReading=!!active
 active=posts.find(p=>'post/'+p.slug===name)
 document.body.classList.toggle('reading',!!active)
 $('home').hidden=!!active;$('reader').hidden=!active
 if(active){
  if(wasReading&&!reduce.matches)$('reader').animate([{opacity:.15,transform:'translateY(22px)'},{opacity:1,transform:'none'}],{duration:430,easing:'ease-out'})
  read(active);window.scrollTo(0,0);$('reader').querySelector('h2').focus({preventScroll:true})
 }else{
  document.title='TusanWave — Developer Journal'
  layout()
  const target=['writing','projects','about'].includes(name)?$(name):null
  const y=back&&history.state?.offset!=null?history.state.offset:target?target.getBoundingClientRect().top+scrollY-18:0
  window.scrollTo({top:y,behavior:reduce.matches||wasReading||back?'instant':'smooth'})
  motion()
 }
}
function go(name){
 if(name===location.hash.slice(1)){route(name);return}
 history.replaceState({offset:scrollY},'')
 history.pushState(null,'','#'+name)
 route(name)
}
history.scrollRestoration='manual'
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]')
 if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault();go(a.hash.slice(1))
})
addEventListener('popstate',()=>route(location.hash.slice(1),true))
language();route(location.hash.slice(1),true)
})()
