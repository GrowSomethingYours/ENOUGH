from pathlib import Path
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    exe=os.environ.get('CHROME')
    browser=pw.chromium.launch(executable_path=exe)
    errors=[]
    for lang, width in [('en',1280),('zh',390),('en',320)]:
        page=browser.new_page(locale=lang,viewport={'width':width,'height':844})
        page.on('pageerror',lambda err:errors.append(err))
        page.goto(Path(__file__).with_name('ENOUGH.html').resolve().as_uri())
        page.set_default_timeout(2000)
        def click(a):
            page.locator(f'[data-go="{a}"]').first.evaluate('el=>el.click()')
        def check(gates):
            labels={'1':('✓','畅通' if lang=='zh' else 'Open'),
                    '0':('×','封堵' if lang=='zh' else 'Blocked'),
                    '?':('?','未知' if lang=='zh' else 'Unknown')}
            expected=[]
            for i,x in enumerate(gates):
                icon,label=labels[x]
                expected.extend([icon,'AB'[i]+' · '+label])
            actual=page.locator('svg g g text').all_text_contents()
            assert actual==expected,(actual,expected)
            assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
        count=0
        for stage,worlds in [(1,['00','01','10','11']),(0,['1','1','0','0'])]:
            for j,w in enumerate(worlds):
                draw=(j+.5)/4 if stage else [.2,.6,.72,.8][j]
                for test in range(3 if stage else 2):
                    page.evaluate('([s,u])=>{Math.random=()=>u;start(s);drawUI()}',[stage,draw])
                    check('?'*len(w))
                    click(test)
                    if stage:
                        check([w[0]+'?','?'+w[1],w][test])
                    else:
                        check('?' if test==0 else w)
                    click('send')
                    check(w)
                    if page.locator('[data-go=flip]').count():
                        grade=page.locator('h2').inner_text()
                        click('flip')
                        assert grade==page.locator('h2').inner_text()
                        assert page.evaluate('game.n.ids.includes(game.shown) && game.m.worlds[game.real].safe!==game.m.worlds[game.shown].safe')
                        click('flip')
                        check(w)
                    count+=1
        # A blocked echo can be wrong. Keep the real draw even when the user
        # moves the slider while viewing a counterfactual illustration.
        page.evaluate('Math.random=()=>0.60')
        click('reset')
        click('0')
        assert page.locator('[data-go="1"]').is_disabled()
        click('hold')
        click('flip')
        page.locator('#fee').fill('13200')
        assert '15,384' in page.locator('#estimate').inner_text()
        click('lang')
        click('lang')
        assert page.locator('#fee').input_value()=='13200'
        page.evaluate('Math.random=()=>0.90')
        click('practice')
        assert page.evaluate('game.practice && game.real===1')
        click('0')
        assert page.locator('[data-go="1"]').is_enabled()
        click('1')
        check('1')
        click('send')
        assert '22,800' in page.locator('.box').inner_text()
        assert '9,016' in page.locator('.readout').inner_text()
        assert page.locator('[data-go=flip]').count()==0
        click('reset')
        assert page.evaluate('!game.practice && game.real===3 && game.m.cost[1]===20000')
        print(lang,width,count,'survey paths passed')
        assert not errors,errors
        page.close()
    browser.close()
