# Notification Service Setup Guide

This application defaults to a **Mock Notification Service** (writes to console) to allow free development and testing.

To enable **Real Email and SMS** notifications, follow these steps.

## 1. Choose Providers

- **Email**: We recommend [SendGrid](https://sendgrid.com/) or [AWS SES](https://aws.amazon.com/ses/).
- **SMS**: We recommend [Twilio](https://twilio.com).

## 2. Get Credentials

### Twilio (for SMS)
1.  Sign up at [twilio.com](https://www.twilio.com/).
2.  Get a Phone Number.
3.  Copy your **Account SID** and **Auth Token**.

### SendGrid (for Email)
1.  Sign up at [sendgrid.com](https://sendgrid.com/).
2.  Create an API Key with "Mail Send" permissions.

## 3. Configure Environment

Create or edit the `.env` file in the root directory (`appointment-app/.env`).

```env
# Change this to REAL to enable external calls
NOTIFICATION_PROVIDER=REAL

# Email Settings
EMAIL_SERVICE_API_KEY=your_sendgrid_api_key_here

# SMS Settings (Twilio Example)
SMS_SERVICE_SID=your_twilio_account_sid
SMS_SERVICE_TOKEN=your_twilio_auth_token
SMS_FROM_NUMBER=+1234567890
```

## 4. Install SDKs (Optional but Recommended)

For better reliability, install the official SDKs instead of using generic fetch.

```bash
npm install twilio @sendgrid/mail
```

Then update `src/lib/notifications.ts` to import and use these libraries in `sendEmailReal` and `sendSMSReal`.

## 5. Verification

1.  Restart your server: `npm run dev`
2.  Book an appointment.
3.  If configured correctly, the recipient will receive a real SMS/Email.
4.  If credentials are wrong, the server logs will show an error.
