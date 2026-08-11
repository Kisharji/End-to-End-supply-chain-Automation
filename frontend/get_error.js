import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', error => console.log('PAGE ERROR:', error.message));
  page.on('requestfailed', request => console.log('REQUEST FAILED:', request.url(), request.failure()?.errorText));

  console.log("Navigating to login...");
  await page.goto('http://localhost:5173/');
  
  await new Promise(r => setTimeout(r, 2000));
  
  console.log("Typing credentials...");
  try {
    await page.type('input[type="email"]', 'admin@shopsphere.com');
    await page.type('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
  } catch (e) {
    console.log("Could not login (maybe already on dashboard?):", e.message);
  }
  
  console.log("Waiting for dashboard to load and potentially crash...");
  await new Promise(r => setTimeout(r, 5000));
  
  console.log("Done.");
  await browser.close();
})();
