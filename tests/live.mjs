import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import assert from 'node:assert/strict'

const server = await createServer({envFile:false,optimizeDeps:{include:['leaflet']},define:{
  'import.meta.env.VITE_SUPABASE_URL':JSON.stringify('https://fixture.supabase.co'),
  'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY':JSON.stringify('fixture'),
  'import.meta.env.VITE_API_BASE_URL':JSON.stringify('/fixture')
},server:{host:'127.0.0.1',port:5197}})
await server.listen()
const browser = await chromium.launch({channel:'chrome'})
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(9000)
  page.on('pageerror',e=>console.error(e.message))
  let failUpload=true
  const rows=[]
  const user={id:'citizen',email_confirmed_at:new Date().toISOString(),email:'fixture@example.org',app_metadata:{},user_metadata:{}}
  await page.route('https://fixture.supabase.co/**',route=>route.fulfill({json:route.request().url().endsWith('/user')?user:{
    access_token:'fixture',refresh_token:'fixture',expires_in:3600,token_type:'bearer',user
  }}))
  await page.route('**/fixture/**',async route=>{
    const req=route.request()
    const path=new URL(req.url()).pathname
    let data=rows
    if(path.endsWith('/profile'))data={role:'citizen'}
    if(req.method()==='POST'){
      assert.equal(req.headers().authorization,'Bearer fixture')
      assert.match(req.postDataBuffer().toString(),/road.png/)
      if(failUpload){
        failUpload=false
        return route.fulfill({status:503,json:{success:false,error:{message:'Photo upload failed.'}}})
      }
      data={id:'1',category:'lighting',title:'Test lamp',description:'Test road',severity:'medium',
        verification_status:'pending',resolution_status:'open',latitude:13.0827,longitude:80.2707,observed_at:new Date().toISOString()}
      rows.push(data)
    }
    return route.fulfill({json:{success:true,data}})
  })
  await page.goto(server.resolvedUrls.local[0]+'app',{waitUntil:'domcontentloaded'})
  await page.getByLabel('Email').fill(user.email)
  await page.getByLabel('Password',{exact:true}).fill('fixture123')
  await page.getByRole('button',{name:'Sign in'}).click()
  await page.getByText('Live hazards',{exact:true}).first().click()
  await page.getByText('No matching reports in view.').waitFor()
  const map=page.locator('.leaflet-container')
  await map.click()
  await page.getByText('Preview report').click()
  assert.equal(await page.locator('input[name=title]').evaluate(el=>el.validity.valueMissing),true)
  await page.getByLabel('Title').fill('Test lamp')
  await page.getByLabel('Description').fill('Test road')
  await page.locator('input[type=file]').first().setInputFiles({name:'road.png',mimeType:'image/png',buffer:await map.screenshot()})
  await page.getByAltText('Photo preview').waitFor()
  await page.getByText('Preview report').click()
  await page.getByText('Submit report').click()
  await page.getByText(/Photo upload failed/).waitFor()
  await page.getByText('Submit report').click()
  await page.getByText('Report submitted').waitFor()
  await page.locator('path.leaflet-interactive').first().waitFor()
  assert.equal(rows.length,1)
  console.log('Desktop workflow passed. Loaded tile count',await page.locator('.leaflet-tile-loaded').count())
  await page.setViewportSize({width:390,height:844})
  await page.waitForTimeout(600)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  assert.ok((await map.boundingBox()).width>250)
  console.log('Mobile layout passed')
} finally {
  await browser.close()
  await server.close()
}
