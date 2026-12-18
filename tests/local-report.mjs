import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import assert from 'node:assert/strict'

const server = await createServer({envFile:false,define:{
    'import.meta.env.VITE_SUPABASE_URL':JSON.stringify('https://fixture.supabase.co'),
    'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY':JSON.stringify('fixture')
  },optimizeDeps:{include:["leaflet"]},server:{host:'127.0.0.1',port:5198}})
await server.listen()
const browser = await chromium.launch({channel:'chrome'})
try {
  const page = await browser.newPage({viewport:{width:390,height:844},geolocation:{latitude:13.05,longitude:80.24,accuracy:12},permissions:['geolocation']})
  await page.route('https://fonts.googleapis.com/**',route=>route.abort())
  page.setDefaultNavigationTimeout(30000)
  page.setDefaultTimeout(7000)
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/api/**',r=>r.abort())
  const user={id:'citizen',email_confirmed_at:new Date().toISOString(),email:'fixture@example.org'}
  await page.route('https://fixture.supabase.co/**',route=>route.fulfill({json:route.request().url().endsWith('/user')?user:{
    access_token:'fixture',refresh_token:'fixture',expires_in:3600,token_type:'bearer',user
  }}))
  await page.goto(server.resolvedUrls.local[0]+'app/live',{waitUntil:'domcontentloaded'})
  await page.getByLabel('Email').fill(user.email)
  await page.getByLabel('Password',{exact:true}).fill('fixture123')
  await page.getByRole('button',{name:'Sign in'}).click()
  await page.waitForURL('**/app')
  await page.goto(server.resolvedUrls.local[0]+'app/live',{waitUntil:'domcontentloaded'})
  await page.getByRole('button',{name:'Report Hazard'}).click()
  const gps=page.getByText('Use My Current Location')
  await gps.click()
  await page.getByText('GPS accuracy ±12 m').waitFor()
  const pin=page.locator('.lr-pin')
  await page.waitForFunction(()=>{
    const pin=document.querySelector('.lr-pin')?.getBoundingClientRect()
    const map=document.querySelector('.leaflet-container').getBoundingClientRect()
    return pin && Math.abs(pin.x+16-map.x-map.width/2)<3 && Math.abs(pin.bottom-map.y-map.height/2)<3
  })
  await pin.scrollIntoViewIfNeeded()
  const box=await pin.boundingBox()
  const map=await page.locator('.leaflet-container').boundingBox()
  assert.ok(Math.abs(box.x+16-map.x-map.width/2)<3)
  await page.mouse.move(box.x+16,box.y+16)
  await page.mouse.down()
  await page.mouse.move(box.x+66,box.y+30,{steps:10})
  await page.mouse.up()
  await page.getByText('unavailable (manual)',{exact:false}).waitFor()
  await page.evaluate(()=>Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition:(_,fail)=>fail({code:1})}}))
  await gps.click()
  await page.getByText(/permission denied/).waitFor()
  const photo={name:'road.png',mimeType:'image/png',buffer:await page.screenshot()}
  const gallery=page.getByLabel('Upload photo from gallery')
  await gallery.waitFor()
  await gallery.setInputFiles(photo)
  const preview=page.getByAltText('Photo preview')
  await preview.waitFor()
  await page.getByLabel('Replace photo').setInputFiles(photo)
  await page.getByText('Remove photo').click()
  await preview.waitFor({state:'detached'})
  const camera=page.getByLabel('Take photo with camera')
  assert.equal(await camera.getAttribute('capture'),'environment')
  await camera.setInputFiles(photo)
  await preview.waitFor()
  await page.getByLabel('Title').fill('Test')
  await page.getByLabel('Description').fill('Test road')
  await page.getByText('Preview report').click()
  assert.ok(await page.getByText('Submit report').isEnabled())
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  console.log('Local mobile reporting passed')
} finally {
  await browser.close()
  await server.close()
}
