const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3000';
const OUT_DIR = 'C:/Users/User/.gemini/antigravity/brain/8fc0a5ce-b1ea-4002-9733-d8f8da44e4c1/screenshots';

(async () => {
    console.log('Launching browser for missing screenshots...');
    const browser = await puppeteer.launch({
        headless: "new",
        defaultViewport: { width: 1920, height: 1080 },
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();

    try {
        // Clear cookies to be safe
        const client = await page.target().createCDPSession();
        await client.send('Network.clearBrowserCookies');

        // 3. Doctor Flow
        console.log('Capturing Doctor Flow...');
        await page.goto(`${BASE_URL}/login/doctor`, { waitUntil: 'domcontentloaded' });

        console.log('Logging in as Doctor...');
        await page.type('input[name="email"]', 'sarah.smith@hospital.com');
        await page.type('input[name="password"]', 'password123');

        await Promise.all([
            page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
            page.click('button[type="submit"]'),
        ]);

        // Wait for dashboard to load
        await new Promise(r => setTimeout(r, 5000));

        await page.screenshot({ path: path.join(OUT_DIR, '03b_doctor_dashboard.png'), fullPage: true });
        console.log('Captured Doctor Dashboard');

        await client.send('Network.clearBrowserCookies');

        // 4. Admin Flow
        console.log('Capturing Admin Flow...');
        await page.goto(`${BASE_URL}/login/admin`, { waitUntil: 'domcontentloaded' });
        // Admin Login Screenshot
        await page.screenshot({ path: path.join(OUT_DIR, '04a_admin_login.png'), fullPage: true });

        console.log('Logging in as Admin...');
        await page.type('input[name="email"]', 'admin@hospital.com');
        await page.type('input[name="password"]', 'password123');

        await Promise.all([
            page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
            page.click('button[type="submit"]'),
        ]);

        await new Promise(r => setTimeout(r, 5000));

        await page.screenshot({ path: path.join(OUT_DIR, '04b_admin_dashboard.png'), fullPage: true });
        console.log('Captured Admin Dashboard');

    } catch (e) {
        console.error('Error in capture script:', e);
    } finally {
        await browser.close();
        console.log('Missing capture closed.');
    }
})();
