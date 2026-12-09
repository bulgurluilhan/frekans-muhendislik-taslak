'use strict'
document.documentElement.classList.add('js')
const menu=document.querySelector('.menu')
const nav=document.querySelector('#navigation')
function toggleMenu(open){
  nav.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',String(open))
}
menu.addEventListener('click',()=>toggleMenu(!nav.classList.contains('open')))
nav.addEventListener('click',()=>toggleMenu(false))
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && nav.classList.contains('open')){toggleMenu(false);menu.focus()}
})

const panels=[...document.querySelectorAll('.service')]
for(const panel of panels){
  const summary=panel.querySelector('summary')
  panel.addEventListener('pointerenter',event=>{
    if(event.pointerType==='mouse') panel.open=true
  })
  panel.addEventListener('pointerleave',()=>{
    if(!panel.classList.contains('pinned')) panel.open=false
  })
  summary.addEventListener('click',event=>{
    event.preventDefault()
    const expand=!panel.classList.contains('pinned')
    for(const other of panels){
      other.open=false
      other.classList.remove('pinned')
    }
    panel.open=expand
    panel.classList.toggle('pinned',expand)
  })
}

const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
const counts=document.querySelectorAll('[data-count]')
function countUp(element){
  if(reduced.matches)return
  const target=Number(element.dataset.count)
  const start=performance.now()
  function tick(now){
    const progress=Math.min(1,(now-start)/850)
    element.textContent=Math.round(target*(1-(1-progress)**3))
    if(progress<1)requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue
      if(entry.target.hasAttribute('data-count'))countUp(entry.target)
      else entry.target.classList.add('group-enter')
      observer.unobserve(entry.target)
    }
  },{threshold:.08})
  counts.forEach(el=>observer.observe(el))
  document.querySelectorAll('.service-group').forEach((el,i)=>{
    el.style.setProperty('--delay',i*.07+'s')
    observer.observe(el)
  })
}

const pricing=JSON.parse(document.querySelector('#settings').textContent)
const field=id=>document.getElementById(id)
const currency=new Intl.NumberFormat('tr-TR',{style:'currency',currency:'TRY',maximumFractionDigits:0})
let current=[0,0],animation
function updateBudget(animate){
  const area=Number(field('area').value),points=Number(field('points').value)
  const sum=(pricing.base+area*pricing.area+points*pricing.points)*pricing.types[field('type').value]*pricing.scope[field('scope').value]
  const target=[sum*pricing.lower,sum*pricing.upper]
  field('area-value').textContent=area+' m²'
  field('points-value').textContent=points
  field('area').setAttribute('aria-valuetext',area+' metrekare')
  field('points').setAttribute('aria-valuetext',points+' bağlantı noktası')
  cancelAnimationFrame(animation)
  const initial=current.slice(),start=performance.now()
  function draw(now){
    const progress=(!animate||reduced.matches)?1:Math.min(1,(now-start)/180)
    current=target.map((amount,i)=>initial[i]+(amount-initial[i])*progress)
    field('amount').textContent=current.map(n=>currency.format(n)).join(' – ')
    if(progress<1)animation=requestAnimationFrame(draw)
  }
  draw(start)
}
document.querySelector('.calculator').addEventListener('input',()=>updateBudget(true))
updateBudget(false)

