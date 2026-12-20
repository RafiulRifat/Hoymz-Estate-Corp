import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {samples,matches,query,startTime,localDate} from '../src/catalog.js'

test('unique sample IDs, local images and valid property time zones',()=>{
 assert.equal(new Set(samples.map(h=>h.id)).size,samples.length)
 for(const h of samples){
  assert.ok(h.images.every(src=>existsSync('public'+src)))
  assert.match(localDate(h.zone),/^\d{4}-\d{2}-\d{2}$/)
 }
})
test('shareable links preserve search, deal, price, bedrooms, bathrooms and type',()=>{
 const input=query({q:'dhAkA',kind:'Apartment',deal:'buy',max:180000,beds:2,baths:2})
 const selected=matches(samples,new URLSearchParams(input))
 assert.deepEqual(selected.map(h=>h.title),['Lakeview Residence'])
 assert.equal(matches(samples,new URLSearchParams('q=nueva+andalucia')).length,1)
 assert.equal(matches(samples,new URLSearchParams('q=UAE')).length,2)
 assert.equal(matches(samples,new URLSearchParams('q=Dhaka&max=200')).length,0)
})
test('lowest rental price first',()=>{
 const sorted=matches(samples,new URLSearchParams('deal=rent&sort=low'))
 assert.ok(sorted.every((x,i)=>x.deal==='rent'&&(!i||x.price>=sorted[i-1].price)))
})
test('calendar exports honor local and daylight saving time',()=>{
 assert.equal(startTime('Asia/Dhaka','2027-01-15','09:00').getUTCHours(),3)
 assert.equal(startTime('America/New_York','2027-01-15','14:00').getUTCHours(),19)
 assert.equal(startTime('America/New_York','2027-07-15','14:00').getUTCHours(),18)
})
