import os
from playwright.sync_api import sync_playwright, expect

url = "http://127.0.0.1:3333"

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"),
                                args=["--disable-gpu", "--no-proxy-server"])
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.set_default_timeout(10000)

    def click(text):
        page.get_by_text(text, exact=True).first.click()

    def status(path, post=False):
        return page.evaluate("""async ([path,post]) => (await fetch(path, post
          ? {method:'POST', headers:{'Content-Type':'application/json'}, body:'{}'}
          : {})).status""", [path, post])

    def login(email, register=True):
        page.goto(url + "/account")
        page.wait_for_load_state("networkidle")
        if register:
            click("New here? Create an account")
        page.locator("[name=email]").fill(email + "@example.invalid")
        page.locator("[name=password]").fill("local-fake-12345")
        click("Register" if register else "Sign in")
        page.wait_for_url(url + ("/onboarding" if register else "/dashboard"))

    def baseline(name, exam, subjects, answers, percent):
        page.get_by_label("Nickname").fill(name)
        click("Continue")
        click(exam)
        click("Continue")
        for subject in subjects:
            click(subject)
        click("Continue")
        page.get_by_label("Study goal").fill("Study test")
        click("Start diagnostic")
        for i, answer in enumerate(answers):
            click(answer)
            click("Finish diagnostic" if i == len(answers)-1 else "Next")
        click("See my learning plan")
        expect(page.get_by_text(percent, exact=True)).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert status("/api/diagnostic", True) == 409

    def logout():
        click("Sign out")
        page.wait_for_url(url + "/account")
        assert status("/api/student/dashboard") == 401
        assert status("/api/diagnostic", True) == 401
        assert status("/api/student/setup", True) == 401

    assert page.request.get(url + "/api/student/dashboard").status == 401
    login("alice")
    baseline("Alpha", "WAEC", ["Mathematics", "English"], ["4", "Slow"], "50%")
    first = page.evaluate("fetch('/api/student/dashboard').then(r=>r.json())")
    assert first["dailyPlan"][0]["topic"].startswith("Vocabulary")
    assert "studentId" not in first["profile"]
    logout()
    login("bob")
    assert status("/api/student/dashboard") == 404
    baseline("Beta", "NECO", ["Physics", "Biology"], ["Speed", "Nucleus"], "100%")
    expect(page.locator("body")).not_to_contain_text("Alpha")
    logout()
    login("alice", False)
    expect(page.get_by_text("50%", exact=True)).to_be_visible()
    assert page.evaluate("fetch('/api/student/dashboard').then(r=>r.json())") == first
    logout()
    print("PASS: two profiles, four subjects, priorities, repeat protection and sign-out")
