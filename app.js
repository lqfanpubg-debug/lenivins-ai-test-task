const el = id => document.getElementById(id)
const months = ['Июнь','Июль','Август']
const warm = [92,127,176]
const hot = [9,14,18]
const fmt = value => value.toLocaleString('ru-RU',{maximumFractionDigits:2})
const icons = {
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18',
  target:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l9-9m-4 0v4h4',
  down:'M6 9l6 6 6-6',
  bars:'M4 20v-6m7 6V9m7 11V4',
  bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
  moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11ZM17 2v5m-2.5-2.5h5M21 8v2m-1-1h2',
  users:'M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 21v-2a5 5 0 0 1 5-4h5a5 5 0 0 1 5 4v2m0-17a4 4 0 0 1 0 8m2 3q3 1 3 6',
  funnel:'M2 4h20l-8 9v6l-4 2v-8Z',
  call:'M4 3h4l2 5-3 2q2 5 7 7l2-3 5 2v4q0 2-3 1C10 20 4 14 3 6q0-3 1-3Z',
  chat:'M3 4h18v13H9l-6 4ZM7 9h10M7 13h6',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 2',
  timer:'M20 14a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM12 14l3-4M9 2h6m-3 0v4m6 2 2-2',
  calc:'M5 2h14v20H5zM9 6h6M9 11h.5m5 0h.5M9 15h.5m5 0h.5M9 18h.5m5 0h.5',
  out:'M6 18 18 6M7 6h11v11',
  send:'M2 10 22 3l-5 18-7-6-4 3 1-5zM7 13 18 6',
  sheet:'M5 2h10l4 4v16H5zM8 10h8v8H8zM8 14h8m-4-4v8',
  git:'M8 21v-3q-4 1-5-3m13 6v-4q0-1-1-2c7-1 7-7 5-9l-.2-4L15 4q-3-1-6 0L4 2l.2 4c-3 3-2 8 5 9q-1 1-1 3'
}
document.querySelectorAll('[data-icon]').forEach(icon=>{
  icon.setAttribute('aria-hidden','true')
  icon.innerHTML = '<svg viewBox="0 0 24 24"><path d="'+icons[icon.dataset.icon]+'"/></svg>'
})

function switcher(id,labels,start,render){
  const buttons = labels.map(label=>{
    const button = document.createElement('button')
    button.textContent = label
    el(id).append(button)
    return button
  })
  function select(index){
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
    render(index)
  }
  buttons.forEach((button,i)=>button.onclick=()=>select(i))
  select(start)
  return select
}

// Высота лицевой грани отсчитывается от единого нуля. Глубина находится позади неё.
const columns=months.map((label,i)=>{
  const group=document.createElement('button')
  group.className='month'
  group.setAttribute('aria-label',label+': тёплых контактов '+warm[i]+', горячих заявок '+hot[i]+' в день')
  group.innerHTML='<span class="pair" aria-hidden="true">'+[warm[i],hot[i]].map((n,j)=>
    '<span class="bar '+(j?'amber':'blue')+'" style="height:'+n/2+'%"><b>'+n+'</b></span>'
  ).join('')+'</span><span class="xlabel">'+label+'</span>'+
    '<span class="tip" role="tooltip">'+label+' · в день<br>'+warm[i]+' тёплых контактов<br>'+hot[i]+' горячих заявок<br>1 горячая на '+fmt(warm[i]/hot[i])+' тёплых</span>'
  group.onclick=()=>{
    chooseMonth(i)
    delete group.dataset.dismissed
    group.dataset.tip='visible'
  }
  group.onblur=()=>{delete group.dataset.tip;delete group.dataset.dismissed}
  group.onpointerleave=()=>{delete group.dataset.tip}
  group.onkeydown=e=>{
    if(e.key==='Escape'){
      delete group.dataset.tip
      group.dataset.dismissed='yes'
    }
  }
  el('trend').append(group)
  return group
})
const chooseMonth=switcher('months',months,2,index=>{
  columns.forEach((bar,i)=>{
    bar.setAttribute('aria-pressed',index===i)
    delete bar.dataset.tip
  })
  el('warm').textContent=warm[index]
  el('hot').textContent=hot[index]
  el('metrics').setAttribute('aria-label',months[index])
})

const stages=['Входящие обращения','Начали диалог','Оформили заказ или внесли деньги','Полностью оплатили за 14 дней']
const layers=stages.map(label=>{
  const line=document.createElement('div')
  line.className='step'
  line.innerHTML='<div class="shape" aria-hidden="true"><i></i></div><span>'+label+'</span><b></b>'
  el('steps').append(line)
  return line
})
switcher('types',['Тёплые контакты','Горячие заявки'],0,index=>{
  const values=index ? [100,82,61,43] : [100,64,18,7]
  el('steps').classList.toggle('isHot',Boolean(index))
  layers.forEach((row,i)=>{
    row.querySelector('i').style.width=values[i]+'%'
    row.querySelector('b').textContent=values[i]
  })
  el('conversion').textContent=index
    ? 'Из 100 горячих заявок 43 приводят к полной оплате за 14 дней. Дайте этим заявкам приоритет вечером.'
    : 'Из 100 тёплых контактов 7 приводят к полной оплате за 14 дней. Больше всего обращений теряется между диалогом и заказом.'
})

const team=el('team')
function calculate(){
  const n=Number(team.value)
  const gap=n*7-48
  const state=gap<0?'short':n===7?'enough':'spare'
  el('count').textContent=n
  el('status').textContent=gap<0?'Дефицит '+(-gap)+' ч':n===7?'Баланс · +1 ч':'Резерв +'+gap+' ч'
  el('capacity').textContent=n*7+' ч'
  el('load').textContent=fmt(100*48/(7*n))+'%'
  el('per').textContent=fmt(48/n)+' ч'
  el('five').textContent=Math.ceil(n*7/5)
  el('six').textContent=Math.ceil(n*7/6)
  el('weekly').textContent='Нужно '+n*7+' выходов в неделю. Делим на 5 или 6 смен одного сотрудника и округляем вверх.'
  el('minus').disabled=n===1
  el('plus').disabled=n===18
  el('arc').style.strokeDasharray=(100*n/18)+' 100'
  el('team').style.setProperty('--pos',100*(n-1)/17+'%')
  el('team').setAttribute('aria-valuetext',n+' в смене. '+el('status').textContent)
  document.querySelector('.planner').dataset.state=state
}
team.oninput=calculate
el('plus').onclick=()=>{team.stepUp();calculate()}
el('minus').onclick=()=>{team.stepDown();calculate()}
calculate()

el('show').onclick=function(){
  const panel=el('decision')
  panel.hidden=!panel.hidden
  this.setAttribute('aria-expanded',!panel.hidden)
  this.querySelector('span').textContent=panel.hidden?'Показать рекомендацию':'Скрыть рекомендацию'
}
