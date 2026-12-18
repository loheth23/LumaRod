import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import assert from 'node:assert/strict'

const server = await createServer({envFile:false,define:{
  'import.meta.env.VITE_SUPABASE_URL':JSON.stringify('https://fixture.supabase.co'),
  'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY':JSON.stringify('fixture')
},server:{host:'127.0.0.1',port:5199}})
await server.listen()
const browser = await chromium.launch({channel:'chrome'})
try {
  const page = await browser.newPage()
  await page.route('https://fonts.googleapis.com/**',route=>route.abort())
  page.setDefaultNavigationTimeout(30000)
  page.setDefaultTimeout(7000)
  const base = server.resolvedUrls.local[0]
  const user = {id:'citizen',email:'fixture@example.org',email_confirmed_at:new Date().toISOString()}
  const calls = []
  await page.route('**/api/**',route=>route.abort())
  await page.route('https://fixture.supabase.co/**',async route=>{
    const request = route.request()
    const url = new URL(request.url())
    const endpoint = url.pathname.split('/').pop()
    calls.push({endpoint,body:request.postDataJSON(),redirect:url.searchParams.get('redirect_to')})
    if (endpoint==='user') await new Promise(resolve=>setTimeout(resolve,200))
    await route.fulfill({json:endpoint==='token'?{
      access_token:'fixture',refresh_token:'fixture',expires_in:3600,token_type:'bearer',user
    }:user})
  })
  const visit = path=>page.goto(base+path,{waitUntil:'domcontentloaded'})
  const fill = (name,value)=>page.locator('input[name='+name+']').fill(value)
  const submit = ()=>page.locator('.lr-submit').click()
  for (const path of ['app','app/live','app/reports','app/unknown','%61pp/live']) {
    await visit(path)
    await page.waitForURL('**/login')
    assert.equal(await page.locator('.lr-console').count(),0)
  }
  for (const width of [320,390,768,1024,1440]) {
    await page.setViewportSize({width,height:800})
    for (const path of ['login','register','forgot-password','reset-password','auth/callback']) {
      await visit(path)
      await page.locator('.lr-auth h1').waitFor()
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path+' '+width)
      assert.equal(await page.locator('.lr-sidebar').count(),0)
    }
  }
  await visit('register')
  await fill('name','Test Citizen')
  await fill('email',user.email)
  await fill('password','fixture123')
  await fill('confirm','fixture456')
  await submit()
  await page.getByText('Passwords do not match.').waitFor()
  await fill('confirm','fixture123')
  await submit()
  await page.getByText('Check your email',{exact:true}).waitFor()
  assert.deepEqual(calls.at(-1).body.data,{full_name:'Test Citizen'})
  assert.equal(calls.at(-1).redirect,base+'auth/callback')
  await submit()
  await page.getByText(/Verification email sent/).waitFor()
  assert.equal(calls.at(-1).endpoint,'resend')
  await visit('forgot-password')
  await fill('email',user.email)
  await submit()
  await page.getByText(/on its way/).waitFor()
  assert.equal(calls.at(-1).redirect,base+'reset-password')
  const hash='#access_token=fixture&refresh_token=fixture&expires_in=3600&token_type=bearer&type='
  await visit('reset-password'+hash+'recovery')
  await fill('password','fixture789')
  await fill('confirm','fixture789')
  await submit()
  await page.waitForURL('**/app')
  assert.ok(calls.some(c=>c.endpoint==='user' && c.body?.password==='fixture789'))
  await page.reload({waitUntil:'domcontentloaded'})
  await page.locator('.lr-loading').waitFor()
  assert.equal(await page.locator('.lr-console').count(),0)
  const logout = page.getByRole('button',{name:'Sign out'})
  await logout.click()
  await page.waitForURL('**/login')
  await visit('auth/callback'+hash+'signup')
  await page.waitForURL('**/app')
  await logout.click()
  await page.waitForURL('**/login')
  await fill('email',user.email)
  await fill('password','fixture123')
  await page.getByRole('button',{name:'Show password'}).click()
  assert.equal(await page.locator('#password').getAttribute('type'),'text')
  await submit()
  await page.waitForURL('**/app')
  await visit('register')
  await page.waitForURL('**/app')
  console.log('Auth flows, protected routes and responsive layouts passed')
} finally {
  await browser.close()
  await server.close()
}
