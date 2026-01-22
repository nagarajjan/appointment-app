// --- Service Configuration ---
// To use Real services, set these env vars in .env:
// NOTIFICATION_PROVIDER=REAL
// EMAIL_SERVICE_API_KEY=... (e.g., SendGrid Key)
// SMS_SERVICE_SID=...       (e.g., Twilio SID)
// SMS_SERVICE_TOKEN=...     (e.g., Twilio Token)
// SMS_FROM_NUMBER=...       (e.g., +1234567890)

const PROVIDER = process.env.NOTIFICATION_PROVIDER || 'MOCK';

export type NotificationType = 'EMAIL' | 'SMS';

interface EmailPayload {
    to: string;
    subject: string;
    body: string;
    icsAttachment?: string;
}

interface SMSPayload {
    to: string;
    body: string;
}

// --- Internal Implementations ---

// --- Internal Implementations ---
import nodemailer from 'nodemailer';

async function sendEmailMock(payload: EmailPayload) {
    console.log(`\n--- [MOCK EMAIL] To: ${payload.to} ---`);
    console.log(`Subject: ${payload.subject}`);
    console.log(`Body: ${payload.body}`);
    if (payload.icsAttachment) {
        console.log(`[Attachment] Calendar Invite (.ics) size: ${payload.icsAttachment.length} bytes`);
    }
    console.log('-----------------------------\n');
    return true;
}

async function sendSMSMock(payload: SMSPayload) {
    console.log(`\n--- [MOCK SMS] To: ${payload.to} ---`);
    console.log(`Message: ${payload.body}`);
    console.log('---------------------------\n');
    return true;
}

async function sendEmailReal(payload: EmailPayload) {
    // ... (Keep existing implementation)
    console.log(`[REAL EMAIL] Sending to ${payload.to} via External API...`);
    return true;
}

async function sendEmailSMTP(payload: EmailPayload, config: any) {
    const transporter = nodemailer.createTransport({
        host: config.emailHost,
        port: config.emailPort || 587,
        secure: config.emailPort === 465, // true for 465, false for other ports
        auth: {
            user: config.emailUser,
            pass: config.emailPass,
        },
        tls: {
            rejectUnauthorized: false
        }
    });

    try {
        await transporter.sendMail({
            from: `"${config.name || 'Hospital'}" <${config.emailUser}>`,
            to: payload.to,
            subject: payload.subject,
            text: payload.body,
            attachments: payload.icsAttachment ? [{
                filename: 'appointment.ics',
                content: payload.icsAttachment
            }] : undefined
        });
        console.log(`[SMTP EMAIL] Sent to ${payload.to}`);
        return true;
    } catch (error) {
        console.error('[SMTP EMAIL] Error:', error);
        throw error;
    }
}

async function sendSMSReal(payload: SMSPayload) {
    // ... (Keep existing implementation)
    return true;
}


// --- Public API ---

import { prisma } from '@/lib/db';

export async function sendEmail(payload: EmailPayload) {
    // Check DB Config first
    const config = await prisma.hospitalConfig.findFirst();

    if (config?.emailProvider === 'SMTP' && config.emailHost && config.emailUser && config.emailPass) {
        return sendEmailSMTP(payload, config);
    }

    if (config?.emailProvider === 'REAL' && config.emailApiKey) {
        process.env.EMAIL_SERVICE_API_KEY = config.emailApiKey; // Temp set for the function
        return sendEmailReal(payload);
    }

    if (PROVIDER === 'REAL') {
        return sendEmailReal(payload);
    }
    return sendEmailMock(payload);
}

export async function sendSMS(payload: SMSPayload) {
    // Check DB Config first
    const config = await prisma.hospitalConfig.findFirst();
    if (config?.smsProvider === 'REAL' && config.smsSid && config.smsAuthToken && config.smsFromNumber) {
        process.env.SMS_SERVICE_SID = config.smsSid;
        process.env.SMS_SERVICE_TOKEN = config.smsAuthToken;
        process.env.SMS_FROM_NUMBER = config.smsFromNumber;
        return sendSMSReal(payload);
    }

    if (PROVIDER === 'REAL') {
        return sendSMSReal(payload);
    }
    return sendSMSMock(payload);
}

export function generateICS(event: {
    start: Date;
    end: Date;
    title: string;
    description: string;
    location?: string;
    organizer?: { name: string; email: string };
    attendee?: { name: string; email: string };
}): string {
    const formatDate = (date: Date) => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const now = formatDate(new Date());

    return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//MedicalApp//Appointment//EN
CALSCALE:GREGORIAN
METHOD:REQUEST
BEGIN:VEVENT
DTSTART:${formatDate(event.start)}
DTEND:${formatDate(event.end)}
DTSTAMP:${now}
UID:${now}-${Math.random().toString(36).substr(2, 9)}@medicalapp.com
SUMMARY:${event.title}
DESCRIPTION:${event.description.replace(/\n/g, '\\n')}
LOCATION:${event.location || 'Medical Center'}
ORGANIZER;CN=${event.organizer?.name || 'Doctor'}:mailto:${event.organizer?.email || 'noreply@hospital.com'}
ATTENDEE;CUTYPE=INDIVIDUAL;ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=TRUE;CN=${event.attendee?.name || 'Patient'}:mailto:${event.attendee?.email || 'patient@example.com'}
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;
}
