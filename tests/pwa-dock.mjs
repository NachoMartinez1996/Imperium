import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const browser = await chromium.launch({args:['--mute-audio']});
try {
  for (const viewport of [{width:360,height:720},{width:1280,height:800}]) {
    const page=await browser.newPage({viewport});
    await page.route('**/*', route => route.request().url().startsWith('http://127.0.0.1:8765/') ? route.continue() : route.abort());
    await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});
    await page.locator('#pwa-dock').waitFor();
    const actual=await page.locator('#pwa-dock').evaluate(dock=>({
      position:getComputedStyle(dock).position, bottom:dock.getBoundingClientRect().bottom,
      viewport:innerHeight,width:dock.getBoundingClientRect().width,
      padding:parseFloat(getComputedStyle(document.body).paddingBottom),height:dock.getBoundingClientRect().height
    }));
    assert.equal(actual.position,'fixed'); assert.ok(Math.abs(actual.bottom-actual.viewport)<=1);
    assert.ok(actual.width<=viewport.width+1); assert.ok(actual.padding+1>=actual.height);
    for(const selector of ['#version','#share','#checkUpdate','#settings']) {
      assert.equal(await page.locator('#pwa-dock '+selector).count(),1);
      assert.equal(await page.locator(selector).isVisible(),true);
    }
    await page.locator('#settings').click();
    assert.equal(await page.locator('#prefs').evaluate(d=>d.open),true);
    for(const selector of ['#appearance','#installArea','#readiness','#contactOpen']) assert.equal(await page.locator('#prefs '+selector).count(),1);
    await page.locator('#prefs [data-close]').first().click();
    assert.equal(await page.locator('#prefs').evaluate(d=>d.open),false);
    await page.locator('#share').click();
    assert.equal(await page.locator('#shareDialog').evaluate(d=>d.open),true);
    await page.locator('#shareDialog [data-close]').first().click();
    assert.equal(await page.locator('#shareDialog').evaluate(d=>d.open),false);
    await page.close();
  }
  console.log('Pie fijo, controles y diálogos verificados en 360 y 1280 px.');
} finally { await browser.close(); }
