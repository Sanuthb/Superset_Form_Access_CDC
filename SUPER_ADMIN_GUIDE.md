# 🎯 Super Admin - Email & Blocking Quick Guide

## How to Send Email with Blocking Information

### Step-by-Step Process:

#### 1️⃣ **View Complaint Details**
- Navigate to **Super Admin Dashboard**
- Click the **👁 View** button on any complaint

#### 2️⃣ **Add Internal Note** (Optional but Recommended)
- Click **"Add Note"** button in the modal
- Type your comment, for example:
  ```
  Your request has been reviewed and approved. However, due to 
  policy violation, your access is temporarily restricted.
  ```
- Click **"Save Note"**

#### 3️⃣ **Enable Student Blocking** (If Required)
In the same modal, scroll down to **"Student Access Control"** section:

**Option A: Approve WITHOUT Blocking**
- Just click **"Approve & Resolve"**
- ✅ Student receives approval email with your comment

**Option B: Approve WITH Blocking**
- ☑️ Check the **"Block student access"** checkbox
- 📅 Select date from the **date picker** (e.g., 1 week from today)
- Click **"Approve & Resolve"**
- ✅ Student receives email with:
  - Approval message
  - Your comment
  - ⚠️ **Warning about access restriction** until selected date

**Option C: Reject Request**
- Click **"Reject"** button
- ✅ Student receives rejection email with your comment

---

## 📧 What Student Receives

### Example Email: Approved WITH Blocking

```
From: CDC Support <cdc.support@example.com>
To: student@example.com
Subject: Update on your Request: Accepted - Access Restricted

──────────────────────────────────

Hello Sanuth Bibin.B,

Your request status has been updated to: Accepted

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📝 Super Admin Comments:
Your request has been reviewed and approved. However, 
due to policy violation, your access is temporarily 
restricted.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️ Access Restriction:
Your access has been restricted until 1/13/2026.
You will not be able to submit new requests until 
this date.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Regards,
CDC Support Team
```

### Example Email: Approved WITHOUT Blocking

```
From: CDC Support <cdc.support@example.com>
To: student@example.com
Subject: Update on your Request: Accepted

──────────────────────────────────

Hello Sanuth Bibin.B,

Your request status has been updated to: Accepted

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📝 Super Admin Comments:
Your request has been approved. Thank you for 
your cooperation.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Regards,
CDC Support Team
```

### Example Email: Rejected

```
From: CDC Support <cdc.support@example.com>
To: student@example.com
Subject: Update on your Request: Rejected

──────────────────────────────────

Hello Sanuth Bibin.B,

Your request status has been updated to: Rejected

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📝 Super Admin Comments:
Your request has been rejected due to insufficient 
supporting evidence. Please submit a new request 
with proper documentation.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Regards,
CDC Support Team
```

---

## 🔐 What Blocking Does

When you block a student until a specific date:

1. ✅ **Email Notification**: Student receives warning about restriction
2. ✅ **Database Record**: Block entry created in `student_blocks` table
3. ✅ **Access Prevention**: Student cannot submit new complaints until that date
4. ✅ **Audit Trail**: Action logged in `audit_logs` table

---

## 💡 Best Practices

### When to Add Comments:
- ✅ Always add a comment explaining your decision
- ✅ Be professional and clear
- ✅ Provide guidance for future submissions if rejecting

### When to Block Access:
- 🚫 Repeated policy violations
- 🚫 Spam or frivolous complaints
- 🚫 Disciplinary actions
- ✅ Usually for 1-4 weeks depending on severity

### When NOT to Block:
- ✅ First-time issues
- ✅ Genuine mistakes
- ✅ Already resolved matters

---

## ⚡ Quick Actions Summary

| Action | Checkbox | Date Required | Email Sent | Access Blocked |
|--------|----------|---------------|------------|----------------|
| **Approve** | Unchecked | No | ✅ Yes | ❌ No |
| **Approve + Block** | ☑️ Checked | ☑️ Yes | ✅ Yes | ✅ Until date |
| **Reject** | Unchecked | No | ✅ Yes | ❌ No |

---

## 🎨 UI Elements Overview

### In Request Details Modal:

```
┌─────────────────────────────────────────┐
│  Request Details          USN: 1NH24MC119│
├─────────────────────────────────────────┤
│                                          │
│  Student Name: [Name]                    │
│  Status: [Badge]                         │
│  Email: [email]                          │
│  Date: [date]                            │
│                                          │
│  Reason for Request:                     │
│  [Gray box with reason text]             │
│                                          │
│  Supporting Document:                    │
│  [📄 Document Attached] [View]           │
│                                          │
│  ─────────────────────────────────────  │
│                                          │
│  Internal Notes:          [Add Note]     │
│  [Comment display area]                  │
│                                          │
│  ─────────────────────────────────────  │
│                                          │
│  Student Access Control:                 │
│  ☐ Block student access                  │
│                                          │
│  (When checked, date picker appears)     │
│  Block until date:                       │
│  [📅 Date Picker]                        │
│  ℹ️ Student will not be able to submit   │
│     new requests until this date.        │
│                                          │
├─────────────────────────────────────────┤
│  [Reject] [Approve & Resolve]  [Close]  │
└─────────────────────────────────────────┘
```

---

## ✅ Checklist Before Taking Action

- [ ] Read the complaint thoroughly
- [ ] Check supporting documents
- [ ] Review admin comments/remarks
- [ ] Decide on action (Approve/Reject)
- [ ] Add your comment explaining the decision
- [ ] If blocking, select appropriate date
- [ ] Click action button
- [ ] Verify email logs in console

---

**Remember**: The email is automatically sent when you click "Approve & Resolve" or "Reject". Make sure to add your comment before clicking the button!
