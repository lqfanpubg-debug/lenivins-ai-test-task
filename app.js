const el = id => document.getElementById(id)
const months = ['Июнь','Июль','Август']
const warm = [92,127,176]
const hot = [9,14,18]
const fmt = value => value.toLocaleString('ru-RU',{maximumFractionDigits:2})
function metric(value,label){
  return '<div><b>'+value+'</b>'+label+'</div>'
}
function bar(label,value,width,active){
  return '<div class="row"><span>'+label+'</span><strong>'+value+'</strong></div><div class="track"><i class="'+(active?'teal':'')+'" style="width:'+width+'%"></i></div>'
}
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
}
switcher('months',months,2,index=>{
  el('metrics').innerHTML = metric(warm[index],'тёплых в день')+metric(hot[index],'горячих в день')
  el('trend').innerHTML = months.map((label,i)=>bar(label+' · '+warm[i],hot[i],100*warm[i]/176,i===index)).join('')
})
switcher('types',['Тёплые контакты','Горячие заявки'],0,index=>{
  const values = index ? [82,61,43] : [64,18,7]
  el('steps').innerHTML = ['Начали диалог','Заказ или взнос','Полная оплата'].map((label,i)=>bar(label,values[i],values[i],i===2)).join('')
})
function calculate(){
  const n = Number(el('team').value)
  const gap = n*7-48
  el('count').textContent = n
  el('status').textContent = gap<0?'Дефицит '+(-gap)+' ч':n===7?'Баланс · +1 ч':'Резерв +'+gap+' ч'
  el('status').style.background = gap<0?'#ffe1db':n===7?'#e7eaff':'#def9ef'
  el('result').innerHTML = metric(fmt(48/n)+' ч','на менеджера при норме 7 ч')+metric(fmt(100*48/(7*n))+'%','загрузка смены')+metric(Math.ceil(n*7/5),'в штате при 5/2')+metric(Math.ceil(n*7/6),'в штате при 6 сменах в неделю')
}
el('team').oninput = calculate
calculate()
el('show').onclick = function(){
  const panel = el('decision')
  panel.hidden = !panel.hidden
  this.setAttribute('aria-expanded',!panel.hidden)
  this.textContent = panel.hidden?'Показать рекомендацию ↗':'Скрыть рекомендацию ↑'
}
