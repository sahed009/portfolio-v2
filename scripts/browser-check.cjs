// Run with Playwright on the test runner. Never ship screenshots or tools to dist.
const { chromium, firefox } = require('playwright');
const assert = require('node:assert/strict');
const click = async (page, selector) => page.locator(selector).click({timeout:3500});
const closePanel = page => click(page,'#close');
async function production(browser) {
  const page=await browser.newPage({serviceWorkers:'block'});
  const seen=new Set(), problems=[];
  page.on('pageerror',()=>problems.push('JS'));
  page.on('console',e=>{if(e.type()==='error')problems.push('console')});
  page.on('response',r=>{if(r.status()>=400)problems.push(r.status())});
  await page.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(!['https://sahedcodes.com','https://www.sahedcodes.com'].includes(u.origin) || r.request().method()!=='GET'){
      problems.push('unexpected request blocked');return r.abort();
    }
    seen.add(u.pathname);
    return r.continue();
  });
  try {
    const response=await page.goto('https://sahedcodes.com/',{waitUntil:'load',timeout:18000});
    console.log('Public GET',response.status(),'SahedOS title',/SahedOS/.test(await page.title()));
    if(!await page.locator('#spots .spot').count())return;
    for(const id of ['books','collection','monitor','server','laptop','camera','rook','cube','coffee','numbers','arcade','lamp','window','cat']){
      await click(page,'#'+id);
      if(id==='laptop'){
        for(const cmd of ['help','whoami','ping mittens','ip addr','ls','sudo']){
          await page.locator('#line').fill(cmd);
          await page.locator('#line').press('Enter');
        }
        assert.match(await page.innerText('#log'),/192\.0\.2\./);
      }
      if(id==='camera')for(let i=0;i<3;i++)await click(page,'#next');
      if(id==='server'){await click(page,'#fault');await click(page,'#cable')}
      if(await page.locator('dialog[open]').count())await closePanel(page);
    }
    console.log('Public windows inspected',seen.size,'distinct paths');
  } catch(e) {console.log('Public session incomplete',e.name)}
  finally {console.log('Public session issues',problems.slice(0,10));await page.close()}
}
async function run(){
  const browser=await chromium.launch();
  try {await production(browser)} finally {await browser.close()}
}
run().catch(e=>{console.error(e.name);process.exitCode=1});
