// Без сети, токена и доступа к аккаунту Google.
const { readFileSync } = require('node:fs')
const { runInNewContext } = require('node:vm')
const assert = require('node:assert/strict')
const test = require('node:test')
const path = require('node:path')
const source = readFileSync(path.join(__dirname, '..', 'Code.gs'), 'utf8')

function simulate() {
  const values = ['Тестовый email']
  const sent = []
  const props = new Map()
  const registry = {
    getLastRow: () => values.length,
    getRange(range,col) {
      if (range==='A:A') return {
        createTextFinder: email=>({
          matchEntireCell: exact=>{
            assert.ok(exact)
            return {findNext:()=>values.some(s=>s.toLowerCase()===email.toLowerCase())}
          }
        })
      }
      assert.equal(col,1)
      assert.equal(range,values.length+1)
      return {setNumberFormat: f=>{
        assert.equal(f,'@')
        return {setValue:v=>values.push(v)}
      }}
    }
  }
  const context = {
    SpreadsheetApp:{
      getActiveSpreadsheet:()=>({
        getUrl:()=> 'https://example.com/demo',
        getSheetByName:n=>n==='Задача 2'?registry:{getSheetId:()=>0}
      }),
      flush:()=>{}
    },
    LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})},
    PropertiesService:{getScriptProperties:()=>({
      getProperty:k=>k==='BOT_TOKEN'?true:props.get(k),
      setProperty:(k,v)=>props.set(k,v)
    })}
  }
  runInNewContext(source,context)
  function deliver(messages,fail=false){
    context.api_=(method,body)=>{
      if(method==='getUpdates') return messages.filter(m=>m.update_id>=body.offset)
      assert.equal(method,'sendMessage')
      if(fail) throw Error('offline')
      sent.push(body)
    }
    context.poll()
  }
  return {context,values,sent,props,deliver}
}
const message=(id,text,type='private')=>({update_id:id,message:{text,chat:{type,id:1}}})

test('Email: формат, защита от формулы, повтор независимо от регистра',()=>{
  const {context,values}=simulate()
  for (const bad of ['', '=1+2@example.com','@x.io','+a@example.com','two..dots@example.com','test@a','a@b.c','a@b..cc','a b@example.com','x'.repeat(65)+'@example.com']){
    assert.match(context.processEmail_(bad),/формат/)
  }
  assert.equal(values.length,1)
  const email='pilot+1@example.com'
  context.processEmail_(email)
  context.processEmail_(email.toUpperCase())
  assert.deepEqual(values.slice(1),[email])
})

test('Опрос: личный чат, /start, три ссылки, отложенная доставка и повтор',()=>{
  const {deliver,sent,values,props}=simulate()
  const updates=[message(1,'/start'),message(2,'ignore@example.com','group'),message(3,'demo@example.com')]
  deliver(updates.slice(0,2))
  assert.equal(sent.length,1)
  assert.equal(values.length,1)
  const urls=sent[0].reply_markup.inline_keyboard.flat().map(b=>b.url)
  assert.deepEqual(Array.from(urls,url=>new URL(url).hostname.split('.').slice(-2).join('.')),['github.io','example.com','github.com'])
  deliver(updates,true)
  assert.equal(props.get('offset'),'3')
  assert.equal(values.length,2)
  deliver(updates)
  deliver(updates)
  assert.equal(props.get('offset'),'4')
  assert.equal(sent.length,2)
  assert.equal(values.length,2)
})
