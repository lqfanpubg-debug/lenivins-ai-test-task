// @OnlyCurrentDoc
function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet()
  const report = book.getSheetByName('Задание №1') || book.getSheets()[0].setName('Задание №1')
  const data = book.getSheetByName('Задача 2') || book.insertSheet('Задача 2')
  const rows = [
    ['NovaSkill','Решение о собственном отделе продаж'],
    ['Дашборд','https://lqfanpubg-debug.github.io/lenivins-ai-test-task/'],
    ['Исходный код','https://github.com/lqfanpubg-debug/lenivins-ai-test-task'],
    ['Что проверить','Выберите месяц и тип обращения, измените смену и раскройте рекомендацию.'],
    ['Вывод','Запустить свой отдел с усилением вечера: 64% контактов поступают с 18:30 до 22:30. Для ежедневного покрытия нужно 7 человек в смене, или 10 в штате при 5/2. До сравнения скорости ответа, оплат и затрат оставить подрядчика на пики.'],
    ['Время на дашборд','Уточнить после проверки публикации'],
    ['Инструменты','OpenAI Codex (ChatGPT), Computer Use, Chrome, WSL, GitHub CLI, Apps Script'],
    ['Telegram','https://t.me/iloyou482716bot'],
    ['Проверка','Отправьте только вымышленный адрес, например test@example.com. Лист «Задача 2» виден всем по ссылке. Ответ обычно в течение минуты.']
  ]
  report.getRange('A1:B9').setValues(rows).setWrap(true).setVerticalAlignment('middle')
  report.setColumnWidth(1,185).setColumnWidth(2,540).setRowHeights(1,9,54).setRowHeight(5,100)
  report.getRange('A1:A9').setBackground('#ecf2ff').setFontWeight('bold')
  data.getRange('A1').setValue('Тестовый email')
  data.setColumnWidth(1,350)
  for(const tab of [report,data]){
    tab.setFrozenRows(1)
    tab.getRange(1,1,1,tab.getLastColumn()).setBackground('#19264c').setFontColor('white').setFontWeight('bold')
  }
  ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='poll').forEach(t=>ScriptApp.deleteTrigger(t))
  ScriptApp.newTrigger('poll').timeBased().everyMinutes(1).create()
}
function api_(method,body){
  const token=PropertiesService.getScriptProperties().getProperty('BOT_TOKEN')
  try {
    const response=UrlFetchApp.fetch('https://api.telegram.org/bot'+token+'/'+method,{
      method:'post',contentType:'application/json',payload:JSON.stringify(body),muteHttpExceptions:true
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
        let answer='Не удалось сохранить адрес. Повторите позже.'
        try {
          answer=processEmail_(String(msg.text||'').trim())
        } catch(e) {}
        try {
          api_('sendMessage',{chat_id:msg.chat.id,text:answer})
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
  if(email==='/start') return 'Тестовый бот записывает email в таблицу, доступную всем по ссылке. Используйте только вымышленный адрес, например test@example.com.'
  if(email.length>254 || !/^(?=.{1,64}@)[a-z0-9_][a-z0-9_+-]*(?:\.[a-z0-9_+-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(email)){
    return 'Проверьте формат. Отправьте один тестовый адрес, например test@example.com. Таблица доступна по ссылке.'
  }
  const sheet=SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Задача 2')
  if(sheet.getRange('A:A').createTextFinder(email).matchEntireCell(true).findNext()) return 'Этот адрес уже есть в таблице.'
  sheet.getRange(sheet.getLastRow()+1,1).setNumberFormat('@').setValue(email)
  SpreadsheetApp.flush()
  return 'Тестовый email записан в таблицу.'
}
