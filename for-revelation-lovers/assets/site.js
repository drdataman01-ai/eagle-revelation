{
const $$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
// menus: one open at a time, closed by a press elsewhere or Escape
const menus=$$('header details');
document.addEventListener('click',e=>menus.forEach(m=>{if(!m.contains(e.target))m.open=false}));
document.addEventListener('keydown',e=>{if(e.key==='Escape')menus.forEach(m=>m.open=false)});
// pick one of several panels (map, timeline, group plans)
const panels=$$('.city,.ev,.plan');
if(panels.length){
  root.classList.add('js');
  const first=document.querySelector('.plans')?.dataset.first||panels[0].id;
  const show=(id,jump)=>{const p=panels.find(x=>x.id===id)||panels.find(x=>x.id===first);
    panels.forEach(x=>x.classList.toggle('on',x===p));
    $$('[data-c]').forEach(a=>{const on=a.dataset.c===p.id;a.classList.toggle('on',on);on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});
    if(jump&&!matchMedia('(min-width:1081px)').matches||jump&&p.classList.contains('city'))p.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
  $$('[data-c]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();show(a.dataset.c,!a.closest('.tabs'));try{history.replaceState(null,'','#'+a.dataset.c)}catch{}}));
  addEventListener('hashchange',()=>show(location.hash.slice(1)));
  show(location.hash.slice(1));
}
// chapter contents: folded on small screens, and marks where you are
const toc=document.querySelector('.toc');let here='';
if(toc){
  if(!matchMedia('(min-width:1081px)').matches)toc.open=false;
  const heads=$$('article h2[id],article h3[id]'),links=$$('.toc a');
  const mark=()=>{let h=null,b=null;for(const x of heads){if(x.getBoundingClientRect().top>140)break;h=x;if(x.tagName==='H2')b=x}
    here=h?h.id:'';links.forEach(a=>a.classList.toggle('on',!!b&&a.hash==='#'+b.id))};
  addEventListener('scroll',mark,{passive:true});mark();
}
// the language button keeps your place
const lang=document.querySelector('header .lang');
if(lang)lang.addEventListener('click',()=>{const on=document.querySelector('.city.on,.ev.on,.plan.on');const id=on?on.id:here;if(id)lang.hash=id});
// search on the questions page
const find=document.getElementById('find');
if(find){const items=$$('.faq,.ql li'),none=document.getElementById('nohit');
  find.addEventListener('input',()=>{const w=find.value.trim().toLowerCase();let n=0;
    items.forEach((x,i)=>{const hit=!w||x.textContent.toLowerCase().includes(w);x.hidden=!hit;n+=hit;if(x.matches('.faq'))x.open=w?hit:i===0});
    $$('article h3').forEach(h=>h.hidden=!$$('li:not([hidden])',h.nextElementSibling).length);
    $$('article section').forEach(s=>s.hidden=!$$('.faq:not([hidden]),li:not([hidden])',s).length);
    none.hidden=n>0})}
// printing does not work inside the private preview frame, so the button shows only on the real site
const pr=document.getElementById('print');
if(pr&&self===top){pr.hidden=false;pr.addEventListener('click',()=>print())}
}
