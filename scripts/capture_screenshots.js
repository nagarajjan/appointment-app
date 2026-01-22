const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3000';
const OUT_DIR = 'C:/Users/User/.gemini/antigravity/brain/8fc0a5ce-b1ea-4002-9733-d8f8da44e4c1/screenshots';

// Ensure output directory exists
if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
}

(async () => {
    console.log('Launching browser...');
    const browser = await puppeteer.launch({
        headless: "new",
        defaultViewport: { width: 1920, height: 1080 },
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();

    try {
        // 1. Landing Page
        console.log(`Navigating to ${BASE_URL}...`);
        await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
        await page.screenshot({ path: path.join(OUT_DIR, '01_landing.png'), fullPage: true });
        console.log('Captured Landing');

        // 2. Patient Flow
        console.log('Capturing Patient Flow...');
        await page.goto(`${BASE_URL}/login/patient`, { waitUntil: 'networkidle0' });
        // Login Page Screenshot
        await page.screenshot({ path: path.join(OUT_DIR, '02a_patient_login.png'), fullPage: true });

        console.log('Logging in as Patient...');
        await page.type('input[name="email"]', 'john.doe@example.com');
        await page.type('input[name="password"]', 'password123'); // Required by HTML

        await Promise.all([
            page.waitForNavigation({ waitUntil: 'networkidle0' }),
            page.click('button[type="submit"]'),
        ]);

        // Dashboard
        await page.screenshot({ path: path.join(OUT_DIR, '02b_patient_dashboard.png'), fullPage: true });
        console.log('Captured Patient Dashboard');

        // Logout by clearing cookies
        const client = await page.target().createCDPSession();
        await client.send('Network.clearBrowserCookies');

        // 3. Doctor Flow
        console.log('Capturing Doctor Flow...');
        await page.goto(`${BASE_URL}/login/doctor`, { waitUntil: 'networkidle0' });
        await page.screenshot({ path: path.join(OUT_DIR, '03a_doctor_login.png'), fullPage: true });

        console.log('Logging in as Doctor...');
        await page.type('input[name="email"]', 'sarah.smith@hospital.com');
        await page.type('input[name="password"]', 'password123');

        await Promise.all([
            page.waitForNavigation({ waitUntil: 'networkidle0' }),
            page.click('button[type="submit"]'),
        ]);

        await page.screenshot({ path: path.join(OUT_DIR, '03b_doctor_dashboard.png'), fullPage: true });
        console.log('Captured Doctor Dashboard');

        await client.send('Network.clearBrowserCookies');

        // 4. Admin Flow
        console.log('Capturing Admin Flow...');
        await page.goto(`${BASE_URL}/login/admin`, { waitUntil: 'networkidle0' });
        // Admin Login Screenshot
        await page.screenshot({ path: path.join(OUT_DIR, '04a_admin_login.png'), fullPage: true });

        console.log('Logging in as Admin...');
        await page.type('input[name="email"]', 'admin@hospital.com');
        await page.type('input[name="password"]', 'password123');

        await Promise.all([
            page.waitForNavigation({ waitUntil: 'networkidle0' }),
            page.click('button[type="submit"]'),
        ]);

        await page.screenshot({ path: path.join(OUT_DIR, '04b_admin_dashboard.png'), fullPage: true });
        console.log('Captured Admin Dashboard');

    } catch (e) {
        console.error('Error in capture script:', e);
    } finally {
        await browser.close();
        console.log('Browser closed.');
    }
})();
