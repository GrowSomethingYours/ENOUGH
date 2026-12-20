from pathlib import Path
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    exe=os.environ.get('CHROME')
    browser=pw.chromium.launch(executable_path=exe)
    errors=[]
    for lang, width in [('en',1280),('zh',390),('en',320),('zh',320)]:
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
                    assert page.locator('.trail details').count()==1
                    assert not page.locator('.sibling,#policy').count()
                    page.locator('.trail summary').first.evaluate('el=>el.click()')
                    assert page.locator('.trail details p').first.is_visible()
                    if stage:
                        check([w[0]+'?','?'+w[1],w][test])
                    else:
                        check('?' if test==0 else w)
                    click('send')
                    assert page.locator('.sibling').count()>0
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
        def edit(**values):
            page.locator('.tune summary').click()
            for key,value in values.items():
                page.locator(f'[name="{key}"]').fill(str(value))
            click('inspect')
            assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
            return page.locator('#preview').inner_text()
        def play():
            page.locator('#settings [type=submit]').click()
            assert page.evaluate('game.custom && game.log.length===0 && !game.done')
        def valid_ui():
            assert not page.locator('body').get_by_text('NaN').count()
            assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
        assert '15,384' in edit(cost1=13200)
        assert page.evaluate('game.m.cost[1]===20000')
        play()
        click('0')
        assert page.locator('[data-go="1"]').is_enabled()
        click('1')
        click('hold')
        assert '15,384' in page.locator('.readout').inner_text()
        assert '£49' in edit(win=70,loss=50,budget=1,cost0=99,cost1=0)
        play()
        assert page.locator('[data-go="0"]').is_disabled()
        assert page.locator('[data-go="1"]').is_enabled()
        click('1')
        click('send')
        page.locator('.readout summary').click()
        assert page.locator('.readout details').inner_text().count('超预算' if lang=='zh' else 'Over budget')==2
        valid_ui()
        assert '£0' in edit(win=0,loss=0,budget=0,cost1=99)
        play()
        assert page.locator('.test:disabled').count()==2
        click('hold')
        valid_ui()
        page.locator('#fee').fill('0')
        click('practice')
        assert page.evaluate('game.m.budget===0 && game.m.loss===0 && game.m.win===0')
        assert page.locator('[data-go="1"]').is_enabled()
        click('m1')
        assert '17,000' in edit()
        for invalid in ['','-1','1.5','10000001']:
            page.locator('[name=win]').fill(invalid)
            assert not page.locator('#settings').evaluate('f=>f.checkValidity()')
            assert page.locator('#preview').inner_text()==''
        click('defaults')
        assert page.locator('[name=win]').input_value()=='100000'
        page.locator('[name=cost0]').fill('8000')
        page.locator('[name=cost1]').fill('4000')
        click('inspect')
        assert ('东侧探孔' if lang=='zh' else 'East bore') in page.locator('#preview b').inner_text()
        play()
        click('send')
        assert page.evaluate('game.root.pick===1')
        valid_ui()
        edit(win=10000000,loss=10000000,budget=10000000,cost0=10000000,cost1=10000000,cost2=10000000)
        play()
        valid_ui()
        click('hold')
        valid_ui()
        assert 'Two clues worth' not in page.locator('.readout').inner_text() or page.evaluate('game.root.choices[0].oneGain===0')
        edit(win=300000,loss=100000,budget=20000,cost0=1,cost1=1,cost2=20000)
        play()
        click('send')
        assert page.evaluate('game.root.choices[0].oneGain>0')
        assert '£0' not in page.locator('.readout h3').first.inner_text()
        valid_ui()
        click('next')
        def src(name):
            page.locator(f'[data-go="src-{name}"]').first.click()
            valid_ui()
        def unspoiled():
            assert page.locator('#terms,#save,#answer,.lenses').count()==0
            text=page.locator('#app').inner_text()
            assert not any(s in text for s in ['119.05','59.52%','85.71%','211.9'])
            assert page.locator('.choice').count()==3
            valid_ui()
        def choose(key):
            page.locator(f'[data-go="src-{key}"]').focus()
            page.keyboard.press('Enter')
        unspoiled()
        click('lang')
        unspoiled()
        click('lang')
        for key,amount in [('hold','211.9'),('send','69.05'),('audit','119.05')]:
            choose(key)
            assert amount in page.locator('.box').inner_text()
            assert '59.52%' in page.locator('.box').inner_text()
            assert '85.71%' in page.locator('.answerHead').inner_text()
            if key!='audit':src('reset')
        src('see0')
        assert '94.12%' in page.locator('.answerHead').inner_text()
        assert '647.06' in page.locator('.answerHead').inner_text()
        src('see1')
        assert '−£200' in page.locator('.answerHead').inner_text()
        click('m0')
        click('m2')
        assert '−£200' in page.locator('.answerHead').inner_text()
        click('lang')
        click('lang')
        # The first two world rows are independent ++ and copied ++.
        for draw,origin in [(0.05,'0'),(0.25,'1')]:
            page.evaluate('(u)=>{Math.random=()=>u}',draw)
            src('play' if origin=='0' else 'again')
            assert page.locator('.trail details,#policy,.sibling').count()==0
            src('0')
            assert page.locator('.trail details').count()==1
            assert page.locator('#policy,.sibling').count()==0
            assert page.locator('[data-go="src-0"]').is_disabled()
            src('2')
            assert page.locator('.trail details').count()==2
            assert page.locator('.sibling,#policy').count()==0
            assert page.evaluate('expedition.seen[2]')==origin
            if origin=='0':
                src('1')
                src('act')
            else:src('stop')
            assert ('全程最优' if lang=='zh' else 'Optimal throughout') in page.locator('.box').inner_text()
            assert '£10' in page.locator('.box').inner_text()
        assert page.locator('.sibling').count()>0
        src('lab')
        assert page.locator('.route li').count()==4
        assert '94.12%' in page.locator('.leaf').inner_text()
        page.locator('[data-depth="1"][data-signal="1"]').click()
        assert '80%' in page.locator('.leaf').inner_text()
        assert page.locator('.leaf h3').inner_text()==('放弃' if lang=='zh' else 'Walk away')
        assert page.locator('.route li').count()==3
        assert page.locator('#net').inner_text()=='£50'
        page.locator('[data-depth="0"][data-signal="0"]').click()
        assert page.locator('.route li').count()==2
        assert '20%' in page.locator('.leaf').inner_text()
        page.locator('[data-shift="-1"]').click()
        assert page.locator('#net').inner_text()=='£10'
        assert '£40' in page.locator('#constraint').inner_text()
        assert '£1' in page.locator('.blocked').inner_text()
        assert page.locator('[name=budget]').input_value()=='129'
        assert '85.71%' in page.locator('.leaf').inner_text()
        with page.expect_download() as changed:
            page.locator('#save').click()
        updated=changed.value.path().read_text()
        assert '£129' in updated and '£10' in updated and '−£70' in updated
        page.locator('#limit').focus()
        page.keyboard.press('ArrowRight')
        assert not page.locator('.blocked').count()
        assert page.locator('#net').inner_text()=='£50'
        valid_ui()
        with page.expect_download() as event:
            page.locator('#save').click()
        record=event.value.path().read_text()
        assert '119.05' in record and '59.52%' in record and '£50' in record
        assert '−£70' in record and '0–76%' in record and '£130' in record
        assert ('上轮试玩' if lang=='zh' else 'Last round') in record
        assert all(x not in record for x in ('{','}','copy =','audit =','undefined','NaN'))
        src('reset')
        unspoiled()
        choose('lab')
        assert '0–76%' in page.locator('#answer').inner_text()
        assert page.locator('#copy').input_value()=='50'
        def fields(**data):
            for key,val in data.items():
                page.locator(f'[name={key}]').fill(str(val))
        page.locator('#cap').click()
        assert '£10' in page.locator('.answerHead').inner_text()
        page.locator('#cap').click()
        assert '£50' in page.locator('.answerHead').inner_text()
        fields(copy=0,loss=4000,budget=80,audit=100)
        assert '£190' in page.locator('.answerHead').inner_text()
        for acc,amount in [('20','£190'),('0','£480'),('50','£0')]:
            fields(accuracy=acc)
            assert page.locator('.warning').is_visible()
            assert amount in page.locator('.answerHead').inner_text()
        fields(accuracy=80)
        assert not page.locator('.warning').count()
        page.locator('#title').fill('试验 <pilot> & check')
        assert '94.12%' in page.locator('.answerHead').inner_text(),page.locator('.answerHead').inner_text()
        fields(copy=100)
        assert '80%' in page.locator('.answerHead').inner_text()
        fields(copy=79)
        assert '£0.40' in page.locator('.answerHead').inner_text()
        fields(copy=80)
        assert page.locator('.answerHead h2').inner_text()==('放弃' if lang=='zh' else 'Walk away')
        click('lang')
        click('lang')
        with page.expect_download() as event:
            page.locator('#save').click()
        record=event.value.path().read_text()
        assert '试验 <pilot> & check' in record and ('同源先验 80%' if lang=='zh' else 'Prior sharing 80%') in record and '0–79%' in record
        assert ('上轮试玩' if lang=='zh' else 'Last round') not in record
        assert '119.05' not in record
        page.locator('#limit').fill('0')
        assert page.locator('[data-shift="-1"]').is_disabled()
        assert page.locator('.route li').count()==1
        assert page.locator('.blocked').count()==0  # At q=80%, buying is suboptimal even at full budget.
        fields(copy=0)
        assert page.locator('.blocked').count()==1
        fields(prior=101)
        assert page.locator('#policy').is_hidden()
        assert page.locator('#save').is_disabled()
        assert page.locator('[data-go="src-custom"]').is_disabled()
        fields(prior=50,budget=10000000,win=10000000,loss=10000000,a=10000000,b=10000000,audit=10000000)
        assert page.locator('[data-shift="1"]').is_disabled()
        valid_ui()
        fields(prior=100,accuracy=0,win=10000000,loss=10000000,budget=0)
        assert '10,000,000' in page.locator('#answer').inner_text()
        valid_ui()
        src('custom')
        assert page.locator('[data-go="src-2"]').is_disabled()
        src('stop')
        src('lab')
        fields(prior=13,accuracy=90,audit=100,win=333,loss=777,budget=40,a=11,b=29,copy=20)
        assert page.locator('#answer').inner_text().count('£0.0004')==3
        assert page.locator('#net').inner_text()=='£0.0004'
        valid_ui()
        page.locator('#example').click()
        assert page.locator('[name=budget]').input_value()=='130'
        src('reset')
        unspoiled()
        click('m0')
        check('?')
        print(lang,width,count,'survey paths + custom rounds, source comparison, replay, lab and download passed')
        assert not errors,errors
        page.close()
    browser.close()
