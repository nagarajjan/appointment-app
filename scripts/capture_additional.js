const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const BASE_URL = 'http://localhost:3000';
const OUT_DIR = 'C:/Users/User/.gemini/antigravity/brain/8fc0a5ce-b1ea-4002-9733-d8f8da44e4c1/screenshots';

(async () => {
    console.log('Launching browser for comprehensive capture...');
    const browser = await puppeteer.launch({
        headless: "new",
        defaultViewport: { width: 1440, height: 900 },
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();

    try {
        // 1. Get Appointment IDs from DB
        const pending = await prisma.appointment.findFirst({
            where: { status: 'PENDING' },
            orderBy: { createdAt: 'desc' }
        });
        const confirmed = await prisma.appointment.findFirst({
            where: { status: 'CONFIRMED' },
            orderBy: { createdAt: 'desc' }
        });
        const completed = await prisma.appointment.findFirst({
            where: { status: 'COMPLETED' },
            include: { consultation: true },
            orderBy: { createdAt: 'desc' }
        });

        console.log(`Target IDs: Pending=${pending?.id}, Confirmed=${confirmed?.id}, Completed=${completed?.id}`);

        // --- DOCTOR FLOW ---
        console.log('Logging in as Doctor...');
        await page.goto(`${BASE_URL}/login/doctor`, { waitUntil: 'networkidle0' });
        await page.type('input[name="email"]', 'sarah.smith@hospital.com');
        await page.type('input[name="password"]', 'anyPass');
        await Promise.all([
            page.waitForNavigation({ waitUntil: 'networkidle0' }),
            page.click('button[type="submit"]'),
        ]);

        // 5. Calendar
        console.log('Capturing Calendar...');
        await page.goto(`${BASE_URL}/doctor/calendar`, { waitUntil: 'networkidle0' });
        await new Promise(r => setTimeout(r, 2000)); // Wait for calendar events
        await page.screenshot({ path: path.join(OUT_DIR, '05_calendar.png'), fullPage: true });

        // 6. Approval UI
        if (pending) {
            console.log('Capturing Approval UI...');
            await page.goto(`${BASE_URL}/doctor/consultations/${pending.id}`, { waitUntil: 'networkidle0' });
            await page.screenshot({ path: path.join(OUT_DIR, '06_approval_ui.png'), fullPage: true });
        }

        // 8. Cancel UI (on a confirmed appointment)
        if (confirmed) {
            console.log('Capturing Cancel UI...');
            await page.goto(`${BASE_URL}/doctor/consultations/${confirmed.id}`, { waitUntil: 'networkidle0' });
            // Scroll to bottom where cancel button usually is
            await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
            await page.screenshot({ path: path.join(OUT_DIR, '08_cancel_ui.png'), fullPage: true });
        }

        // 7. Report Sample (Invoice view)
        if (completed && completed.consultation) {
            console.log('Capturing Report Sample (Invoice)...');
            await page.goto(`${BASE_URL}/patient/invoice/${completed.consultation.id}`, { waitUntil: 'networkidle0' });
            await page.screenshot({ path: path.join(OUT_DIR, '07_report_sample.png'), fullPage: true });
        }

    } catch (e) {
        console.error('Capture failed:', e);
    } finally {
        await browser.close();
        await prisma.$disconnect();
        console.log('Capture process finished.');
    }
})();
