// Preview CI only. Run after npm run build with Playwright available to Node.
const {chromium,firefox,devices}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {spawn}=require('node:child_process');
const url='http://127.0.0.1:8765/';
const base=path.resolve('dist');
const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1','-d',base],{stdio:'ignore'});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function exercise(browser,name,options){
  const phone=!!options.hasTouch;
  const ctx=await browser.newContext({...options,serviceWorkers:'block'});
  const page=await ctx.newPage(),problems=[],requests=[];
  page.setDefaultTimeout(4500);
  page.on('pageerror',err=>problems.push(err.name));
  page.on('console',e=>{if(e.type()==='error')problems.push('console')});
  page.on('response',r=>{if(r.status()>=400)problems.push('http '+r.status())});
  await page.route('**/*',r=>{
    const u=r.request().url();
    if(!u.startsWith(url)){problems.push('foreign request');return r.abort();}
    requests.push(u.slice(url.length));return r.continue();
  });
  const at=selector=>page.locator(selector);
  const click=async id=>{const b=at('#'+id);await (phone?b.tap():b.click());};
  const close=async()=>{await click('close');await at('#panel').waitFor({state:'hidden'});};
  const center=async id=>{if(phone)await at('#'+id).evaluate(el=>el.scrollIntoView({inline:'center',block:'nearest',behavior:'instant'}));};
  async function shot(label){
    await page.mouse.move(1,1);
    await page.evaluate(()=>document.fonts.ready);
    const overflow=await page.evaluate(()=>{
      const panel=document.querySelector('dialog');
      const nodes=[document.body,document.querySelector('header'),document.querySelector('footer')];
      if(panel.open)nodes.push(panel,document.querySelector('#inside'));
      return nodes.filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>n.tagName);
    });
    assert.deepEqual(overflow,[],label+' width '+name+' '+overflow);
    if(!name.startsWith('small'))await page.screenshot({path:'test-results/'+name+'-'+label+'.jpg',quality:93,scale:'css'});
  }
  async function jump(index){
    if(phone){await at('#pan button').nth(index).tap();await pause(650);}
  }
  const read=id=>at('#'+id).innerText();
  const audio=async (id,paused)=>page.waitForFunction(([id,paused])=>{
    const el=document.getElementById(id);
    return el.paused===paused&&(paused||el.currentTime>0);
  },[id,paused]);
  const linkStyle=async()=>{
    for(const b of await at('dialog a.key').all()){
      const style=()=>b.evaluate(e=>[getComputedStyle(e).backgroundColor,getComputedStyle(e).color]);
      await page.mouse.move(1,1);
      assert.deepEqual(await style(),['rgb(255, 202, 94)','rgb(31, 42, 43)']);
      if(!phone){
        await b.hover();assert.equal((await style())[0],'rgb(255, 220, 130)');
        await page.mouse.down();
        assert.notEqual(await b.evaluate(e=>getComputedStyle(e).transform),'none');
        await page.mouse.move(1,1);await page.mouse.up();
      }
    }
  };
  try{
    console.log('QA '+name+' initial');
    await page.goto(url);await page.waitForSelector('#rgb');
    assert.equal(await at('#spots button').count(),16);
    assert(!requests.some(r=>r.endsWith('.mp3')));
    await click('brand');await linkStyle();await shot('about');await page.keyboard.press('Escape');
    assert(!await at('dialog').isVisible());
    await jump(2);await click('collection');await linkStyle();
    await at('#shelf button').nth(1).click();assert.match(await read('gameNote'),/Nine Sols/);
    await shot('game-shelf');await close();
    await click('camera');
    const photos=require('node:vm').runInNewContext(fs.readFileSync(path.join(base,'album/photos.js'),'utf8')+';album');
    const total=photos.length,selected=Math.max(0,photos.findIndex(([file])=>file==='shift.jpg'));
    assert.equal(await read('frame'),'1 / '+total);
    for(let n=0;n<selected;n++){
      await at('#photo').evaluate(img=>img.decode());
      await click('next');
    }
    await at('#photo').evaluate(img=>img.decode());
    const dimensions=await at('#photo').evaluate(img=>[img.naturalWidth,img.naturalHeight]);
    assert.deepEqual(dimensions,Array.from(photos[selected].slice(-2)));
    await shot('night-shift');await click('next');await page.keyboard.press('ArrowLeft');
    assert.equal(await read('caption'),photos[selected][1]);
    if(phone){
      const session=await ctx.newCDPSession(page),r=await at('#albumFrame').boundingBox();
      for(const [type,x] of [['touchStart',.8],['touchMove',.2],['touchEnd',0]]){
        await session.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x:r.x+x*r.width,y:r.y+.5*r.height}]:[]});
      }
      await at('#frame').getByText(((selected+1)%total+1)+' / '+total,{exact:true}).waitFor();
      await at('#photo').evaluate(img=>img.decode());
      await pause(350);
    }
    await close();
    console.log('QA '+name+' lighting');
    await click('lamp');await pause(570);await jump(0);
    const state=async(day,rain)=>{
      assert.equal(await at('body.day').count(),+day);
      assert.equal(await at('#rain').isVisible(),rain);
      assert.equal(await at('#window').getAttribute('aria-pressed'),String(rain));
    };
    await state(true,true);await shot('day-rain');
    await click('window');await state(true,false);await shot('day-dry');
    await jump(1);await center('lightbar');await click('lightbar');await shot('day-light-off');
    await click('lightbar');await shot('day-light-on');
    await jump(2);await click('lamp');await pause(570);await jump(0);await state(false,false);
    await shot('night-dry');await click('window');await state(false,true);
    await jump(1);
    await center('rgb');
    for(const color of ['red','teal','amber','purple','ice','rainbow','off']){
      if(color!=='red')await click('rgb');
      await shot('rgb-'+color);
    }
    await click('rgb');await click('rgb');
    await click('laptop');await at('#line').fill('ping mittens');await click('run');
    assert.match(await read('log'),/192\.0\.2\.8/);await close();
    await click('monitor');await at('#walls button').nth(1).click();
    await jump(1);await shot('light-on');await click('lightbar');await shot('light-off');
    await click('monitor');await at('#walls button').nth(0).click();
    await center('cube');await shot('cube');
    await click('cube');await click('start');await close();
    await jump(0);for(let i=0;i<3;i++)await click('cat');
    await click('link');await click('cable');await click('back');
    await click('explore');assert.equal(await read('progress'),'12 / 16');assert.equal(await at('#menu button').count(),16);await shot('explore');await close();
    console.log('QA '+name+' player');
    await click('music');await shot('player');
    assert(!requests.some(r=>r.includes('music/')));
    await click('credits');await shot('credits');
    assert.equal(await at('#creditList a').count(),6);
    await click('backMusic');await click('playMusic');
    await audio('deck',false);await audio('shower',false);
    await click('nextTrack');await audio('deck',false);assert.equal(await read('trackTitle'),'Wonderment');
    await click('nextTrack');await audio('deck',false);assert.equal(await read('trackTitle'),'Wonderland');
    await click('previousTrack');await audio('deck',false);assert.equal(await read('trackTitle'),'Wonderment');
    await click('mix');await click('repeat');
    await at('#vol0').fill('23');await at('#vol1').fill('17');
    await click('rainMix');await audio('shower',true);await audio('deck',false);
    await click('rainMix');await audio('shower',false);
    await click('playMusic');await audio('deck',true);
    await close();await click('sound');await audio('shower',true);
    await page.reload();await page.waitForSelector('#rgb');
    assert.equal(await at('#lightbar').getAttribute('aria-pressed'),'false');
    assert.match(await at('#rgb').getAttribute('aria-label'),/teal/);
    await click('music');assert.equal(await read('pct0'),'23%');assert.equal(await read('pct1'),'17%');
    assert.equal(await read('playMusic'),'Play');assert.equal(await read('mix'),'Shuffle on');await close();
    console.log('QA '+name+' games');
    await jump(2);await click('arcade');await shot('arcade');
    await click('packets');await click('go');await click('otherGames');
    await click('memoryBtn');await at('#memory button').nth(0).click();await at('#memory button').nth(1).click();
    await click('backArcade');await click('quizBtn');await at('#answers button').first().click();await close();
    await click('arcade');await click('mateBtn');await shot('chess');
    const move=async s=>{for(const a of s.split(' '))await at('[data-square='+a+']').click();};
    await move('e1 e2');assert.match(await read('feedback'),/another/);await click('retry');
    await move('e1 e8');assert.match(await read('feedback'),/Solved/);
    await at('#level').selectOption('2');await click('hint');await move('f7 h6');
    await at('#feedback').getByText(/Black played/).waitFor();
    await move('c4 g8');await at('#feedback').getByText(/Black played/).waitFor();
    await move('h6 f7');assert.match(await read('feedback'),/Solved/);await shot('advanced');
    assert.ok(await at('#skip').evaluate(b=>b.getBoundingClientRect().bottom<=b.closest('dialog').getBoundingClientRect().bottom+1));
    await click('random');await click('skip');assert.match(await read('counts'),/2 \/ 30 solved/);await click('backArcade');await click('ticBtn');
    await at('#strength').selectOption('hard');await at('#tic button').first().click();
    await at('#tic [data-mark="O"]').waitFor();
    await at('#opponent').selectOption('local');
    const play=async seq=>{for(const i of seq)await at('#tic button').nth(i).click()};
    await play([0,3,1,4,2]);assert.match(await read('turn'),/X wins/);await shot('tic');
    await click('restart');await play([0,1,2,4,3,5,7,6,8]);assert.match(await read('turn'),/Draw/);
    await click('reset');await at('#opponent').selectOption('cpu');
    await at('#tic button').first().press('Enter');await close();await pause(850);
    await page.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await at('#rain i').first().evaluate(e=>getComputedStyle(e).animationName),'none');
    await click('explore');assert.equal(await read('progress'),'13 / 16');await close();
    for(const [index,id] of [[9,'answers'],[10,'board'],[12,'focusToggle']]){
      await click('explore');await at('#menu button').nth(index).click();
      await at('#'+id).waitFor();await close();
    }
    await click('explore');assert.equal(await read('progress'),'16 / 16');await shot('all-found');await close();
    assert.deepEqual(problems,[]);
    console.log('QA PASS',name,'requests',new Set(requests).size,'foreign requests and app errors',problems.length);
  }catch(e){
    console.error('QA FAIL',name,e.message.slice(0,440),e.stack.split('\n').filter(l=>l.includes('browser-check')).slice(-3),problems);
    process.exitCode=1;
  }finally{await ctx.close();}
}
async function run(){
  fs.mkdirSync('test-results',{recursive:true});
  for(const engine of [chromium,firefox]){
    const browser=await engine.launch();
    try{
      await exercise(browser,engine.name(),{viewport:{width:1440,height:900}});
      if(engine===chromium){
        const pixel={...devices['Pixel 5'],deviceScaleFactor:1};
        await exercise(browser,'android',pixel);
        await exercise(browser,'small',{...pixel,viewport:{width:320,height:568}});
      }
    }finally{await browser.close();}
  }
}
run().catch(e=>{console.error('QA FAIL',e.name);process.exitCode=1}).finally(()=>server.kill());
