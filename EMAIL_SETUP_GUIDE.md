# 📧 Email Notification Setup Guide

## Overview
The CDC Portal automatically sends email notifications to students when their complaint status is updated to **Resolved** or **Rejected** by the Super Admin.

## ✅ What's Already Implemented

### 1. **Email Sending Functionality** (`lib/mail.ts`)
- Configured with Gmail SMTP
- Sends professional HTML emails
- Includes Super Admin comments
- Shows block information if student is blocked

### 2. **Auto-Trigger on Status Change** (`app/api/requests/[id]/route.ts`)
- Automatically sends email when status is "Resolved" or "Rejected"
- Includes the latest Super Admin comment
- Includes block date if student access is restricted

### 3. **Super Admin Date Picker** (`app/dashboard/super-admin/page.tsx`)
- ✅ Checkbox to enable student blocking
- ✅ Date picker to select block-until date
- ✅ Automatic email with block information

## 🔧 Setup Instructions

### Step 1: Configure Gmail App Password

1. **Go to your Google Account**: https://myaccount.google.com/
2. **Enable 2-Step Verification** (if not already enabled)
3. **Go to App Passwords**: https://myaccount.google.com/apppasswords
4. **Generate a new app password**:
   - App: "Mail"
   - Device: "Other" (type "CDC Portal")
5. **Copy the 16-character password** (no spaces)

### Step 2: Update `.env` File

Add these environment variables to your `.env` file:

```env
# Email Configuration
EMAIL_USER=your-gmail-address@gmail.com
EMAIL_PASS=your-16-char-app-password
```

**Example:**
```env
EMAIL_USER=cdc.support@gmail.com
EMAIL_PASS=abcd efgh ijkl mnop
```

### Step 3: Restart the Server

```bash
# Stop the current server (Ctrl+C)
# Then restart
npm run dev
```

## 📧 Email Flow

### When Super Admin Takes Action:

1. **Super Admin reviews complaint**
2. **Super Admin optionally adds a comment** (using "Add Note" button)
3. **Super Admin decides**:
   - ✅ **Approve & Resolve** (with optional blocking)
   - ❌ **Reject**
4. **System automatically**:
   - Updates status in database
   - Creates audit log
   - **Sends email to student** with:
     - Decision (Approved/Rejected)
     - Super Admin's latest comment
     - Block information (if applicable)

### Email Content Includes:

- **Subject**: "Update on your Request: Accepted" or "Rejected"
- **Student Name**: Personalized greeting
- **Decision**: Clear status update
- **Super Admin Comments**: Latest comment from Super Admin
- **Block Warning** (if applicable):
  - Access restriction notice
  - Date until blocked
  - Red warning box in email

## 🧪 Testing the Email System

### Test Scenario 1: Resolve Without Blocking

1. Go to Super Admin dashboard
2. Click "View" on a complaint
3. Click "Add Note" and type: "Your request has been approved"
4. Click "Approve & Resolve"
5. **Expected**: Student receives email with approval and comment

### Test Scenario 2: Resolve With Blocking

1. Go to Super Admin dashboard
2. Click "View" on a complaint
3. Click "Add Note" and type: "Approved, but access restricted due to policy violation"
4. Check "Block student access"
5. Select a date (e.g., 7 days from today)
6. Click "Approve & Resolve"
7. **Expected**: Student receives email with:
   - Approval message
   - Comment from Super Admin
   - Warning about access restriction until selected date

### Test Scenario 3: Reject Request

1. Go to Super Admin dashboard
2. Click "View" on a complaint
3. Click "Add Note" and type: "Request rejected due to insufficient evidence"
4. Click "Reject"
5. **Expected**: Student receives rejection email with comment

## 🔍 Troubleshooting

### Email Not Sending?

1. **Check Console Logs**:
   ```
   [Mail] Attempting to send email to student@example.com...
   [Email] Logic triggered for status: Resolved
   [Email] Found student: student@example.com
   ```

2. **Check Environment Variables**:
   ```bash
   # Make sure .env file has EMAIL_USER and EMAIL_PASS
   ```

3. **Verify Gmail Settings**:
   - 2-Step Verification is enabled
   - App Password is correct (16 characters)
   - Less Secure Apps is NOT needed (we use App Password)

4. **Check Gmail Account**:
   - Make sure the Gmail account can send emails
   - Check if there are any security blocks

### Common Issues:

| Issue | Solution |
|-------|----------|
| "Authentication failed" | Regenerate App Password |
| "No EMAIL_USER found" | Add to .env file and restart server |
| "Email not received" | Check spam folder |
| "Connection timeout" | Check internet connection |

## 📝 Email Template Preview

```html
Subject: Update on your Request: Accepted - Access Restricted

Hello Sanuth Bibin.B,

Your request status has been updated to: Accepted

Super Admin Comments:
Your request has been approved, but access is temporarily restricted 
due to policy violation. Please contact admin for more details.

⚠️ Access Restriction:
Your access has been restricted until 1/13/2026.
You will not be able to submit new requests until this date.

Regards,
CDC Support Team
```

## ✨ Features Summary

✅ Automatic email notifications  
✅ Professional HTML email design  
✅ Includes Super Admin comments  
✅ Shows block information with date  
✅ Works for both "Resolved" and "Rejected" statuses  
✅ Date picker for selecting block duration  
✅ Prevents duplicate blocks (updates existing if present)  
✅ Audit logging for all actions  

## 🎯 Next Steps

1. **Set up Gmail App Password** ✅
2. **Update .env file** ✅
3. **Restart server** ✅
4. **Test with real complaint** ✅
5. **Monitor console for email logs** ✅

---

**Need Help?** Check the console logs for detailed information about email sending status.
