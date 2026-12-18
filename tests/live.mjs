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
  await page.route('https://fonts.googleapis.com/**',route=>route.abort())
  page.setDefaultNavigationTimeout(30000)
  page.setDefaultTimeout(9000)
  page.on('pageerror',e=>console.error(e.message))
  let failUpload=true, failOverview=false, authority=false
  const events=[]
  const rows=[]
  const user={id:'citizen',email_confirmed_at:new Date().toISOString(),email:'fixture@example.org',app_metadata:{},user_metadata:{}}
  await page.route('https://fixture.supabase.co/**',route=>route.fulfill({json:route.request().url().endsWith('/user')?user:{
    access_token:'fixture',refresh_token:'fixture',expires_in:3600,token_type:'bearer',user
  }}))
  await page.route('**/fixture/**',async route=>{
    const req=route.request()
    const path=new URL(req.url()).pathname
    let data=rows
    if(path.endsWith('/dashboard/overview')){
      if(failOverview)return route.fulfill({status:503,json:{success:false}})
      data={total:rows.length,pending:rows.length-events.length,verified:events.length,resolved:0,recent:rows,areas:[],daily:[],
        categories:rows.length?{lighting:rows.length}:{}}
    }
    if(path.endsWith('/feed/flood'))data=[]
    if(path.endsWith('/review')){
      assert.equal(req.headers().authorization,'Bearer fixture')
      assert.match(req.postDataBuffer().toString(),/Checked crossing/)
      rows[0].verification_status='verified'
      events.push({id:'review',action_type:'verify',target_entity:'hazard_reports',target_id:'1',created_at:new Date().toISOString(),inspection_note:'Checked crossing'})
      return route.fulfill({json:{success:true,data:{action:'verify'}}})
    }
    if(path.endsWith('/audit'))data=events
    if(!authority && (path.endsWith('/audit')||path.endsWith('/feed/dispatch')))return route.fulfill({status:403,json:{success:false}})
    if(path.endsWith('/images'))data='data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs='
    if(path.endsWith('/profile'))data={role:'citizen'}
    if(req.method()==='POST'){
      assert.equal(req.headers().authorization,'Bearer fixture')
      assert.match(req.postDataBuffer().toString(),/road.png/)
      if(failUpload){
        failUpload=false
        return route.fulfill({status:503,json:{success:false,error:{message:'Photo upload failed.'}}})
      }
      data={id:'1',created_at:new Date().toISOString(),has_image:true,category:'lighting',title:'Test lamp',description:'Test road',severity:'medium',
        verification_status:'pending',resolution_status:'open',latitude:13.0827,longitude:80.2707,observed_at:new Date().toISOString()}
      rows.push(data)
    }
    return route.fulfill({json:{success:true,data}})
  })
  await page.goto(server.resolvedUrls.local[0]+'app',{waitUntil:'domcontentloaded'})
  await page.getByLabel('Email').fill(user.email)
  await page.getByLabel('Password',{exact:true}).fill('fixture123')
  await page.getByRole('button',{name:'Sign in'}).click()
  await page.getByText('No reports yet').waitFor()
  assert.deepEqual(await page.locator('.metrics strong').allTextContents(),['0','0','0','0'])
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
  const visit=async path=>{
    await page.goto(server.resolvedUrls.local[0]+'app'+path,{waitUntil:'domcontentloaded'})
    await page.locator('main h1').waitFor()
    await page.locator('.loading').waitFor({state:'detached'})
    assert.equal(await page.getByText(/simulation mode|telemetry/i).count(),0)
  }
  await visit('/mine')
  await page.getByText('Test lamp').waitFor()
  await page.reload({waitUntil:'domcontentloaded'})
  await page.getByText('Test lamp').waitFor()
  await page.getByRole('button',{name:'Open navigation'}).click()
  await page.getByRole('link',{name:'Lighting',exact:true}).click()
  await page.getByText('Test lamp').waitFor()
  await visit('/flood')
  await page.getByText('No flood reports yet').waitFor()
  await visit('/hazards')
  await page.getByText('Analysis unavailable').waitFor()
  await page.getByText('View photo').click()
  await page.getByAltText('Road evidence for Test lamp').waitFor()
  for(const path of ['/dispatch','/reports']){
    await visit(path)
    await page.getByText('Authority access required').waitFor()
  }
  authority=true
  await visit('/dispatch')
  await page.getByText('Test lamp').click()
  await page.getByLabel('Review action').selectOption('verify')
  await page.getByLabel('Private inspection note').fill('Checked crossing')
  await page.getByRole('button',{name:'Save review'}).click()
  await page.getByText('verified · open',{exact:true}).waitFor()
  await visit('/reports')
  await page.getByText('Checked crossing').waitFor()
  assert.equal(events.length,1)
  failOverview=true
  await visit('')
  await page.getByText('Records unavailable').waitFor()
  assert.equal(await page.locator('.metrics').count(),0)
  failOverview=false
  await page.getByText('Retry').click()
  await page.getByText('Test lamp').waitFor()
  assert.deepEqual(await page.locator('.metrics strong').allTextContents(),['1','0','1','0'])
  for(const width of [320,390,768,1024,1440]){
    await page.setViewportSize({width,height:850})
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overview '+width)
    if(process.env.LR_SHOT && width===1440)await page.screenshot({path:process.env.LR_SHOT})
  }
  await page.getByRole('button',{name:'Report Hazard'}).click()
  await page.locator('#report').waitFor()
  assert.equal(new URL(page.url()).hash,'#report')
  await page.context().grantPermissions([])
  await page.getByText('Use My Current Location').click()
  await page.getByText(/Location permission denied/).waitFor()
  await page.locator('.leaflet-container').click()
  await page.getByText('Continue with this location').waitFor()
  for(const width of [320,390,768,1024,1440]){
    await page.setViewportSize({width,height:850})
    await page.waitForTimeout(250)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'live '+width)
    if(process.env.LR_SHOT && [390,1440].includes(width))await page.screenshot({path:process.env.LR_SHOT.replace('overview','map'+width)})
  }
  console.log('Overview, errors, personal history, mobile navigation, filters and photo access passed')
} finally {
  await browser.close()
  await server.close()
}
