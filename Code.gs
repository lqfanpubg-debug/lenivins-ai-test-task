// @OnlyCurrentDoc
// В этой конфигурации только адреса общедоступных ресурсов.
const SITE = 'https://lqfanpubg-debug.github.io/lenivins-ai-test-task/'
const REPO = 'https://github.com/lqfanpubg-debug/lenivins-ai-test-task'
const CHAT = 'https://t.me/iloyou482716bot'
const REPORT = 'Задание №1'
const LEDGER = 'Задача 2'
const PRODUCT = 'NovaSkill — Sales Intelligence'
const BOT_NAME = 'NovaSkill | Sales Assistant'

function reportUrl_(){
  const book=SpreadsheetApp.getActiveSpreadsheet()
  return book.getUrl().split('#')[0].split('?')[0]+'?gid='+book.getSheetByName(REPORT).getSheetId()
}

function setup(){
  const book=SpreadsheetApp.getActiveSpreadsheet()
  if(!book.getSheetByName(REPORT)) book.getSheets()[0].setName(REPORT)
  if(!book.getSheetByName(LEDGER)) book.insertSheet(LEDGER)
  refreshReport()
  const triggers=ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='poll')
  if(!triggers.length) ScriptApp.newTrigger('poll').timeBased().everyMinutes(1).create()
}

function refreshReport(){
  const book=SpreadsheetApp.getActiveSpreadsheet()
  const first=book.getSheetByName(REPORT)
  const data=book.getSheetByName(LEDGER)
  if(!first || !data) throw new Error('Проверьте имена двух рабочих листов.')
  const download=REPO+'/releases/download/v1.0.0/NovaSkill.html'
  const rows=[
    ['NovaSkill','Sales Intelligence   /   Демо'],
    ['Открыть дашборд',SITE],
    ['Исходный код',REPO],
    ['Как проверить','Сравните три месяца и обе воронки. Измените смену с 6 до 8 человек и проверьте, как меняются часы и штат. Раскройте рекомендацию вверху страницы.'],
    ['Решение','Начните с собственной вечерней смены. С 18:30 до 22:30 поступает 64% контактов, а за 15 минут отвечают на 6% обращений. Для обычного дня нужно 7 менеджеров в смене и 10 в штате при 5/2. До сравнения скорости ответа, оплат и затрат оставьте подрядчика на пиковые дни.'],
    ['Время работы','Оценка по времени сессий без перерывов: около 30 мин на первую версию (из них ≈5 мин на код и локальные тесты страницы), ещё ≈2 мин на настройку Pages. Финальная доработка до выпуска: ≈10 мин на интерфейс, ≈7 мин на интеграции, ≈10 мин на тесты и документацию.'],
    ['Инструменты','OpenAI Codex (ChatGPT), Computer Use, Chrome, WSL, GitHub CLI, Google Apps Script, Telegram Bot API.'],
    ['Telegram-бот',CHAT],
    ['Проверка бота','Нажмите /start и отправьте вымышленный email, например demo@example.com. Ответ обычно приходит примерно через минуту. Лист «Задача 2» виден всем по ссылке.'],
    ['Автономная версия',download]
  ]
  const blue='#101C32'
  const ice='#EAF1FC'
  const all=first.getRange('A1:B10')
  all.setValues(rows).setWrap(true).setVerticalAlignment('middle').setHorizontalAlignment('left')
    .setFontFamily('Arial').setFontSize(11).setFontColor('#193152').setFontWeight('normal')
    .setBackgrounds(rows.map((_,i)=>[i%2?'#E7EFFD':ice,i%2?'#F3F7FD':'#FFFFFF']))
  first.setColumnWidth(1,202).setColumnWidth(2,570).setHiddenGridlines(true)
  first.setFrozenRows(1)
  first.setTabColor('#5086F5')
  first.getRange('A1:A10').setFontWeight('bold')
  first.getRange('A1:B1').setBackground(blue).setFontColor('#F1F5FC').setFontWeight('bold').setFontSize(17)
  first.getRange('B1').setFontColor('#77DAF4').setFontSize(14)
  first.getRange('A5:B5').setBackground('#193458').setFontColor('#F1F5FC')
  first.getRange('A5').setFontColor('#7DE5CB')
  first.getRange('A9:B9').setBackground('#FFF3DB').setFontColor('#694213')
  ;[56,48,48,76,108,116,58,48,82,52].forEach((height,i)=>first.setRowHeight(i+1,height))
  const captions={2:'Открыть NovaSkill в браузере ↗',3:'GitHub · код и документация ↗',8:'NovaSkill | Sales Assistant ↗',10:'Скачать HTML и открыть без интернета ↓'}
  for(const [row,title] of Object.entries(captions)){
    const target=rows[Number(row)-1][1]
    const style=SpreadsheetApp.newTextStyle().setBold(true).setUnderline(true).setForegroundColor('#194DB0').build()
    first.getRange('B'+row).setRichTextValue(SpreadsheetApp.newRichTextValue().setText(title).setLinkUrl(target).setTextStyle(style).build())
  }
  const last=data.getLastRow()
  data.setColumnWidth(1,360).setColumnWidth(2,390).setHiddenGridlines(true)
  data.setFrozenRows(1)
  data.setTabColor('#39BFA2')
  data.getRange('A1:B1').setValues([['Тестовый email','NovaSkill  /  Реестр тестовых заявок']])
    .setBackground(blue).setFontColor('#F1F5FC').setFontWeight('bold').setFontSize(13).setVerticalAlignment('middle')
  data.setRowHeight(1,52)
  data.getRange('B2').setValue('Только вымышленные адреса. Реестр открыт для чтения всем по ссылке.').setWrap(true)
    .setFontColor('#714110').setBackground('#FFF3DB').setVerticalAlignment('middle')
  data.setRowHeight(2,56)
  const height=data.getMaxRows()-1
  data.getRange(2,1,height,1).setFontFamily('Arial').setFontSize(11).setFontColor('#163252').setVerticalAlignment('middle')
    .setBackgrounds(Array.from({length:height},(_,i)=>[i%2?'#F5F8FE':'#E9F1FE']))
  if(height>1) data.setRowHeights(3,height-1,36)
  SpreadsheetApp.flush()
  if(last>1 && data.getLastRow()!==last) throw new Error('Проверьте границы реестра.')
  console.log('Ссылки отчёта: '+[2,3,8,10].every(i=>first.getRange('B'+i).getRichTextValue().getLinkUrl()===rows[i-1][1]))
  console.log('Триггеры poll: '+ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='poll').length)
}

function applyProfile(){
  const me=api_('getMe',{})
  if('https://t.me/'+me.username!==CHAT) throw new Error('Проверьте имя демо-бота.')
  api_('setMyName',{name:BOT_NAME})
  api_('setMyShortDescription',{short_description:'Тестовые заявки NovaSkill. Используйте вымышленный email. Запись видна всем по ссылке.'})
  api_('setMyDescription',{description:'NovaSkill — Sales Intelligence\n\nЗдесь можно проверить, как заявка из Telegram попадает в Google Таблицу. Нажмите «Старт», затем отправьте вымышленный email. Обработка обычно занимает около минуты. Все, у кого есть ссылка, могут прочитать реестр.'})
  const image=UrlFetchApp.fetch(SITE+'assets/avatar.jpg',{muteHttpExceptions:true})
  if(image.getResponseCode()!==200 || image.getBlob().getContentType()!=='image/jpeg') throw new Error('Аватар ещё не опубликован.')
  api_('setMyProfilePhoto',{photo:JSON.stringify({type:'static',photo:'attach://avatar'}),avatar:image.getBlob().setName('avatar.jpg')},true)
  const current=api_('getMe',{})
  const pics=api_('getUserProfilePhotos',{user_id:current.id,limit:1})
  console.log('Имя: '+(current.first_name===BOT_NAME)+', аватар: '+(pics.total_count>0)+', username: '+(current.username===me.username))
}

function startMessage_(){
  return {
    text: PRODUCT+'\n\nДобро пожаловать! Отправьте вымышленный email, чтобы зарегистрировать тестовую заявку в Google Таблице.\n\nБот проверяет сообщения в облаке примерно раз в минуту. Адрес появится на листе «Задача 2».\n\nРеестр виден всем по ссылке. Используйте только тестовые адреса, например demo@example.com.',
    reply_markup:{inline_keyboard:[
      [{text:'📊 Открыть дашборд',url:SITE}],
      [{text:'📋 Google Таблица',url:reportUrl_()},{text:'💻 GitHub',url:REPO}]
    ]}
  }
}

function api_(method,body,upload=false){
  const token=PropertiesService.getScriptProperties().getProperty('BOT_TOKEN')
  try {
    const response=UrlFetchApp.fetch('https://api.telegram.org/bot'+token+'/'+method,{
      method:'post',muteHttpExceptions:true,
      ...(upload ? {payload:body} : {contentType:'application/json',payload:JSON.stringify(body)})
    })
    const json=JSON.parse(response.getContentText())
    if(json.ok) return json.result
  } catch(e) {}
  throw new Error('Telegram unavailable')
}
function poll(){
  const lock=LockService.getScriptLock()
  if(!lock.tryLock(1000)) return
  try {
    const props=PropertiesService.getScriptProperties()
    if(!props.getProperty('BOT_TOKEN')) return
    const updates=api_('getUpdates',{offset:Number(props.getProperty('offset')||0),limit:25,allowed_updates:['message']})
    for(const update of updates){
      const msg=update.message
      if(msg && msg.chat.type==='private'){
        let answer={text:'NovaSkill · Не удалось записать заявку. Попробуйте ещё раз через минуту.'}
        try {
          const text=String(msg.text||'').trim()
          answer=text==='/start' ? startMessage_() : {text:processEmail_(text)}
        } catch(e) {}
        try {
          api_('sendMessage',{chat_id:msg.chat.id,...answer,disable_web_page_preview:true})
        } catch(e) {
          return
        }
      }
      props.setProperty('offset',String(update.update_id+1))
    }
  } finally {
    lock.releaseLock()
  }
}
function processEmail_(email){
  if(email.length>254 || !/^(?=.{1,64}@)[a-z0-9_][a-z0-9_+-]*(?:\.[a-z0-9_+-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(email)){
    return 'NovaSkill · Проверьте формат email. Отправьте один вымышленный адрес, например demo@example.com. Реестр открыт по ссылке.'
  }
  const sheet=SpreadsheetApp.getActiveSpreadsheet().getSheetByName(LEDGER)
  if(sheet.getRange('A:A').createTextFinder(email).matchEntireCell(true).findNext()) return 'NovaSkill · Этот email уже зарегистрирован. Повторную строку не добавляю.'
  sheet.getRange(sheet.getLastRow()+1,1).setNumberFormat('@').setValue(email)
  SpreadsheetApp.flush()
  return 'NovaSkill · Заявка зарегистрирована. Откройте лист «Задача 2», чтобы проверить запись.'
}
