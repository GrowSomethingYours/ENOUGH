from pathlib import Path
import os
from playwright.sync_api import sync_playwright

def keyboard_story(browser, lang):
    """Complete every chapter using Tab, Enter and arrow keys at 320 px."""
    page=browser.new_page(locale=lang,viewport={'width':320,'height':760},reduced_motion='reduce')
    page.set_default_timeout(2500)
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.add_init_script('Math.random=()=>0.60')
    page.goto(Path(__file__).with_name('ENOUGH.html').resolve().as_uri())
    def usable():
        assert page.locator('h1').count()==1
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert not errors,errors
    def tab_to(selector):
        for _ in range(36):
            if page.evaluate('(s)=>document.activeElement.matches(s)',selector):return
            page.keyboard.press('Tab')
        raise AssertionError(f'Unreachable by Tab: {selector}')
    def key(k):
        sel=f'[data-go="{k}"]'
        tab_to(sel)
        page.keyboard.press('Enter')
        if k.startswith('src-see') or k=='flip':
            assert page.locator(sel).evaluate('el=>document.activeElement===el')
        else:
            assert page.evaluate("document.activeElement.tagName==='H1'"),k
        usable()
    def clean():
        # Check the full DOM as well as names exposed to assistive technology.
        assert not page.locator('#policy,#answer,#terms,#save,.sibling,.readout,[data-go=inspect]').count()
        raw=page.locator('main').inner_html()+' '+page.locator('main').aria_snapshot()
        for word in ['Optimal','最优','expected net','期望净收益','59.52%','119.05','£14,800','£17,000','£211.9']:
            assert word not in raw,word
    clean()
    if lang=='zh':key('lang')
    key('begin')
    assert ('精选案例' if lang=='zh' else 'Featured case') in page.locator('.draw-note').inner_text()
    key('reset')
    assert ('随机开局' if lang=='zh' else 'Random start') in page.locator('.draw-note').inner_text()
    assert page.locator('.box button.choice').count()==3
    assert len(set(page.locator('.box button.choice').evaluate_all('xs=>xs.map(x=>getComputedStyle(x).fontSize)')))==1
    key('bet-hold')
    clean()
    assert all(x in page.locator('.test').all_inner_texts()[0] for x in ['80%','90.32%','36.84%'])
    assert '100%' in page.locator('.test').all_inner_texts()[1]
    key('0')
    clean()
    assert '36.84%' in page.locator('.intro').inner_text()
    key('back')
    assert page.evaluate("game.n===game.root && game.real===1 && game.log.length===0")
    key('0')
    key('send')
    assert '36,000' in page.locator('.figure').inner_text()
    key('predict-yes')
    assert '23,157.89' in page.locator('.box').inner_text()
    key('mirror')
    assert '−£64,000' in page.locator('.figure').inner_text()
    key('flip')
    key('lesson')
    tab_to('#fee')
    page.keyboard.press('Home')
    assert page.locator('#fee').input_value()=='0'
    key('next')
    clean()
    key('0')
    clean()
    key('1')
    key('hold')
    key('judge')
    key('riddle')
    key('avoid0')
    assert '50' in page.locator('.solve').inner_text()
    key('back')
    key('avoid50')
    assert not page.locator('#fee').count()
    key('lesson')
    assert not page.locator('.solve').count()
    key('next')
    clean()
    key('src-desk')
    assert 'ICE-047' not in page.locator('main').inner_html()
    key('src-audit')
    assert page.locator('.paper code').first.inner_text().endswith('ICE-047')
    key('src-merge')
    assert [x.split()[-1] for x in page.locator('.paper code').all_inner_texts()]==['ICE-047','ICE-047']
    key('src-interpret')
    assert '80%' in page.locator('.answerHead').inner_text()
    key('src-see?')
    assert '85.71%' in page.locator('.answerHead').inner_text()
    key('src-see0')
    assert '94.12%' in page.locator('.answerHead').inner_text()
    key('src-see1')
    assert '80%' in page.locator('.answerHead').inner_text()
    page.evaluate('Math.random=()=>0.05')
    key('src-play')
    clean()
    key('src-0')
    key('src-2')
    clean()
    key('back')
    assert page.evaluate("expedition.seen[2]==='?' && expedition.n.budget===110")
    key('src-2')
    key('src-1')
    clean()
    key('src-act')
    key('src-puzzle')
    choices=page.locator('[data-go^="guess"]')
    assert choices.count()==3
    for i,(action,price) in enumerate([('guess0','£20'),('guess2','£50'),('guess1','£60')],1):
        item=choices.nth(i-1)
        assert item.get_attribute('data-go')==action
        assert item.inner_text().startswith(f'第 {i} 步' if lang=='zh' else f'Step {i}')
        assert item.inner_text().endswith(price)
    assert not page.locator('#policy,#terms').count()
    key('guess0')
    assert page.locator('.blocked').count()==1
    assert not page.locator('#terms').count()
    key('back')
    key('guess1')
    assert '£59' in page.locator('.recap').inner_text()
    assert '£129' in page.locator('#amount').inner_text()
    tab_to('#limit')
    page.keyboard.press('ArrowRight')
    assert '£130' in page.locator('#amount').inner_text()
    assert not page.locator('.blocked').count()
    key('src-ending')
    assert not page.locator('#terms,#policy').count()
    assert page.locator('.epiRow').count()==3
    key('src-ending2')
    assert ('改变主意' if lang=='zh' else 'change your mind') in page.locator('.ending').inner_text()
    key('src-ending3')
    assert ('勇气' if lang=='zh' else 'courage') in page.locator('.ending').inner_text()
    closing = page.locator('.ending').inner_text()
    lines = ['机器', '做好了准备', '难能可贵', '破釜沉舟', '概率无法计算'] if lang=='zh' else ['machine', 'you’re ready', 'being human', 'risk it all', 'no probability can measure']
    positions = [closing.index(line) for line in lines]
    assert positions == sorted(positions)
    key('src-lab')
    tab_to('.tools > summary')
    page.keyboard.press('Enter')
    assert page.locator('#net').inner_text()=='£50'
    usable()
    print(lang,'320px keyboard journey, undo, puzzles and spoiler checks passed')
    page.close()


with sync_playwright() as pw:
    exe=os.environ.get('CHROME')
    browser=pw.chromium.launch(executable_path=exe)
    for lang in ('en','zh'):keyboard_story(browser,lang)
    errors=[]
    for lang, width in [('en',1280),('zh',390),('en',320),('zh',320)]:
        page=browser.new_page(locale=lang,viewport={'width':width,'height':844})
        page.on('pageerror',lambda err:errors.append(err))
        page.goto(Path(__file__).with_name('ENOUGH.html').resolve().as_uri())
        page.set_default_timeout(2000)
        def click(a):
            page.locator(f'[data-go="{a}"]').first.evaluate('el=>el.click()')
        def unseal():
            page.locator('.maths').first.evaluate('el=>el.open=true')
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
        if lang=='zh':click('lang')
        click('begin')
        click('bet-look')
        click('0')
        click('send')
        assert not page.locator('.ledger,.maths,.sibling').count()
        assert '90.32%' in page.locator('.figure').inner_text()
        click('expect-open')
        assert ('你选对了' if lang=='zh' else 'You made the right call') in page.locator('h1').inner_text()
        assert not page.locator('.maths,.figure').count()
        click('account')
        assert '−£64,000' in page.locator('.figure').inner_text()
        for key in ['judge','mirror','lesson','next','rift-begin','order-both','bill']:
            click(key)
        assert '£6,000' in page.locator('.figure').inner_text()
        click('return-gates')
        assert page.evaluate('game.n.budget===6000')
        page.evaluate('featured(1);drawUI()')
        click('rift-begin')
        click('order-one')
        assert page.evaluate("game.scene==='reading' && game.n.budget===12000")
        click('hold')
        assert '£6,000' in page.locator('.figure').inner_text()
        assert page.evaluate("game.done==='hold' && game.log.length===1")
        click('return-gates')
        assert page.evaluate("game.scene==='outcome'")
        count=0
        for stage,worlds in [(1,['00','01','10','11']),(0,['1','1','0','0'])]:
            for j,w in enumerate(worlds):
                draw=(j+.5)/4 if stage else [.2,.6,.72,.8][j]
                for test in range(3 if stage else 2):
                    page.evaluate('([s,u])=>{Math.random=()=>u;start(s);drawUI()}',[stage,draw])
                    check('?'*len(w))
                    if not stage:click('bet-look')
                    click(test)
                    assert page.locator('.trail details').count()==1
                    assert not page.locator('.sibling,#policy').count()
                    page.locator('.trail summary').first.evaluate('el=>el.click()')
                    assert page.locator('.trail details p').first.is_visible()
                    if stage:
                        check([w[0]+'?','?'+w[1],w][test])
                    else:
                        check('?' if test==0 else w)
                    if not stage and test==0:
                        assert ('37' if j in [1,3] else '10') in page.locator('.signal-risk').inner_text()
                    else:
                        assert not page.locator('.signal-risk').count()
                    click('send')
                    check(w)
                    click('judge')
                    assert page.locator(".sibling").count()>0
                    if not stage:click('mirror')
                    if page.locator('[data-go=flip]').count():
                        grade=page.locator('.box h2').inner_text()
                        click('flip')
                        check(w)
                        click('flip')
                        assert grade==page.locator('.box h2').inner_text()
                        assert page.evaluate('game.n.ids.includes(game.shown) && game.m.worlds[game.real].safe!==game.m.worlds[game.shown].safe')
                        click('flip')
                        check(w)
                    count+=1
        # A player can skip every test and then try drilling on the displayed route.
        page.evaluate('Math.random=()=>0.1')
        for cmd in ['reset','bet-look','send','judge','mirror']:
            click(cmd)
        assert not page.locator(".compare").is_visible()
        unseal()
        assert page.locator('.compare tbody tr').count()==3
        assert '−£20,000' in page.locator('.compare tbody tr').last.inner_text()
        displayed=page.evaluate('game.shown')
        click('same')
        assert page.evaluate('game.real')==displayed
        click('1')
        assert ('封堵' if lang=='zh' else 'Blocked') in page.locator('.reading strong').inner_text()
        for cmd in ['hold','judge','mirror','lesson']:
            click(cmd)
        assert not page.locator('#compare').is_visible()
        assert not page.locator('.fineTune').is_visible()
        unseal()
        assert '14,800' in page.locator('#compare').inner_text()
        page.locator('#fee').fill('12259')
        assert page.locator('.leader').count()==1
        page.locator('[data-quote="-1"]').click()
        assert page.locator('#fee').input_value()=='12258'
        assert '15,742' in page.locator('.leader').inner_text()
        assert page.evaluate('game.n.budget===0 && game.m.budget===20000')
        # A blocked echo can be wrong. Keep the real draw even when the user
        # moves the slider while viewing a counterfactual illustration.
        page.evaluate('Math.random=()=>0.60')
        click('reset')
        click('bet-send')
        click('0')
        assert page.locator('[data-go="1"]').is_disabled()
        click('hold')
        click('judge')
        click('mirror')
        assert page.evaluate('game.real!==game.shown')
        click('lesson')
        unseal()
        page.locator('#fee').fill('13200')
        assert '15,384' in page.locator('#estimate').inner_text()
        click('lang')
        click('lang')
        assert page.locator('#fee').input_value()=='13200'
        page.evaluate('Math.random=()=>0.90')
        click('practice')
        assert page.evaluate('game.practice && game.real===1')
        assert ('沿用原局' if lang=='zh' else 'Same round') in page.locator('.draw-note').inner_text()
        click('0')
        assert page.locator('[data-go="1"]').is_enabled()
        click('1')
        check('1')
        click('send')
        assert '22,800' in page.locator('.box').inner_text()
        click('judge')
        unseal()
        assert '9,016' in page.locator('.readout').inner_text()
        assert page.locator('[data-go=flip]').count()==0
        click('reset')
        assert page.evaluate('!game.practice && game.real===3 && game.m.cost[1]===20000')
        def edit(**values):
            # Strategy previews are available only after making a decision.
            if not page.evaluate('!!game.done'):
                if page.evaluate("game.scene==='intent'"):click('bet-look')
                click('hold')
            page.locator('.tune summary').click()
            for key,value in values.items():
                page.locator(f'[name="{key}"]').fill(str(value))
            click('inspect')
            assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
            return page.locator('#preview').inner_text()
        def play():
            page.locator('#settings [type=submit]').click()
            if page.evaluate("game.scene==='intent'"):click('bet-look')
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
        click('judge')
        unseal()
        assert '15,384' in page.locator('.readout').inner_text()
        click('back')
        assert '£49' in edit(win=70,loss=50,budget=1,cost0=99,cost1=0)
        play()
        assert page.locator('[data-go="0"]').is_disabled()
        assert page.locator('[data-go="1"]').is_enabled()
        click('1')
        click('send')
        click('judge')
        unseal()
        page.locator('.readout summary').click()
        assert page.locator('.readout details').inner_text().count('超预算' if lang=='zh' else 'Over budget')==2
        valid_ui()
        click('back')
        assert '£0' in edit(win=0,loss=0,budget=0,cost1=99)
        play()
        assert page.locator('.test:disabled').count()==2
        click('hold')
        valid_ui()
        click('judge')
        click('mirror')
        click('lesson')
        page.locator('#fee').fill('0')
        click('practice')
        assert page.evaluate('game.m.budget===0 && game.m.loss===0 && game.m.win===0')
        assert page.locator('[data-go="1"]').is_enabled()
        click('m1')
        click('reset')
        assert '17,000' in edit()
        for invalid in ['','-1','1.5','10000001','50.000000001','1e-8','1.00000000000000001']:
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
        click('judge')
        unseal()
        assert 'Two clues worth' not in page.locator('.readout').inner_text() or page.evaluate('game.root.choices[0].oneGain===0')
        click('back')
        edit(win=300000,loss=100000,budget=20000,cost0=1,cost1=1,cost2=20000)
        play()
        click('send')
        assert page.evaluate('game.root.choices[0].oneGain>0')
        click('judge')
        unseal()
        assert '£0' not in page.locator('.readout h3').first.inner_text()
        valid_ui()
        click('riddle')
        click('explain')
        click('lesson')
        click('next')
        click('src-desk')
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
            assert page.locator('main').inner_html().count('ICE-047')==1
            src('merge')
            assert page.locator('.converge').count()==1
            assert not page.locator('.maths,.lenses').count()
            src('interpret')
            src('see?')
            unseal()
            assert amount in page.locator('.maths').inner_text()
            assert '59.52%' in page.locator('.maths').inner_text()
            assert '85.71%' in page.locator('.answerHead').inner_text()
            if key!='audit':src('reset')
        src('see0')
        assert '94.12%' in page.locator('.answerHead').inner_text()
        unseal()
        assert '647.06' in page.locator('.maths').inner_text()
        src('see1')
        unseal()
        assert '−£200' in page.locator('.maths').inner_text()
        click('m0')
        click('m2')
        unseal()
        assert '−£200' in page.locator('.maths').inner_text()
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
            assert not page.locator('[data-go="src-0"]').count()
            assert not page.locator('.trail').is_visible()
            src('2')
            assert page.locator('.trail details').count()==2
            assert page.locator('.sibling,#policy').count()==0
            assert page.evaluate('expedition.seen[2]')==origin
            if origin=='0':
                src('1')
                src('act')
            else:
                src('decide')
                src('stop')
            assert ('你的方案平均收益最高' if lang=='zh' else 'Your plan had the highest expected return') in page.locator('.box').inner_text()
            unseal()
            assert '£10' in page.locator('.box').inner_text()
        assert page.locator('.sibling').count()>0
        src('puzzle')
        src('ending')
        src('ending2')
        src('ending3')
        src('lab')
        unseal()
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
        page.locator('.tally summary').click()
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
        unseal()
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
        for field in ['budget','prior','accuracy','audit']:
            previous=page.locator(f'[name={field}]').input_value()
            fields(**{field:'50.000000001'})
            assert page.locator('#policy').is_hidden()
            assert page.locator('#save').is_disabled()
            assert page.locator('[data-go="src-custom"]').is_disabled()
            fields(**{field:previous})
            assert page.locator('#save').is_enabled()
            assert page.locator('#policy').is_visible()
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
        assert page.evaluate('expedition.n.choices[2]===null')
        assert not page.locator('[data-go="src-2"]').count()
        if page.locator('[data-go="src-decide"]').count():src('decide')
        src('stop')
        src('lab')
        unseal()
        fields(prior=13,accuracy=90,audit=100,win=333,loss=777,budget=40,a=11,b=29,copy=20)
        assert page.locator('#answer').inner_text().count('£0.0004')==3
        assert page.locator('#net').inner_text()=='£0.0004'
        valid_ui()
        page.locator('#example').click()
        assert page.locator('[name=budget]').input_value()=='130'
        src('reset')
        unspoiled()
        click('m0')
        click('begin')
        check('?')
        print(lang,width,count,'survey paths + custom rounds, source comparison, replay, lab and download passed')
        assert not errors,errors
        page.close()
    browser.close()
