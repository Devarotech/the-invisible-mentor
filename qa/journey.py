import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox','--disable-gpu','--no-proxy-server'])
 url='http://127.0.0.1:3333'
 a=b.new_page(viewport={'width':390,'height':844})
 a.set_default_timeout(10000)
 a.on('response',lambda r: print(r.status,r.text()[:130],flush=True) if '/api/student/setup' in r.url else None)
 def click(t):a.get_by_text(t,exact=True).first.click()
 def show():
  a.wait_for_timeout(600)
  print(a.url,a.locator('body').inner_text()[:210],flush=True)
 def login(email,register=True):
  a.goto(url+'/account');a.wait_for_timeout(400)
  if register:click('New here? Create an account')
  a.locator('[name=email]').fill(email+'@example.invalid');a.locator('[name=password]').fill('local-fake-12345');click('Register' if register else 'Sign in');a.wait_for_timeout(1200);show()
 assert a.request.get(url+'/api/student/dashboard').status==401
 login('alice')
 a.get_by_label('Nickname').fill('Alpha');click('Continue');click('WAEC');click('Continue');click('Mathematics');click('English');click('Continue');a.get_by_label('Study goal').fill('Study test');click('Start diagnostic');show()
 click('4');click('Next');click('Slow');click('Finish diagnostic');show();click('See my learning plan');show()
 assert '50%' in a.locator('body').inner_text()
 assert 'Vocabulary' in a.locator('body').inner_text()
 assert a.evaluate('document.documentElement.scrollWidth<=innerWidth')
 assert a.evaluate("""fetch('/api/diagnostic',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}).then(r=>r.status)""")==409
 click('Sign out');show()
 assert a.evaluate("fetch('/api/student/dashboard').then(r=>r.status)")==401
 login('bob')
 assert a.evaluate("fetch('/api/student/dashboard').then(r=>r.status)")==404
 a.context.clear_cookies()
 login('alice',False)
 assert '50%' in a.locator('body').inner_text()
 print('PASS')
