# 🚀 Quick Setup & Testing Guide

## Step 1: Run Database Migration

Since we added new columns (`revoke_date` and `super_admin_decision`), you need to migrate the existing database:

### Option A: Via Browser (Recommended)
1. Open your browser
2. Navigate to: **http://localhost:3000/api/migrate**
3. You should see: `{"success":true,"message":"Database migration completed successfully!"}`

### Option B: Via Terminal
```bash
curl http://localhost:3000/api/migrate
```

---

## Step 2: Test the Complete Workflow

### 🎯 Test Scenario: Super Admin Blocks Student

1. **Login as Admin** (or navigate without auth)
   - Go to: http://localhost:3000/dashboard/admin

2. **View a Complaint**
   - Click the 👁 "View" icon on any complaint
   - Add a comment: "Forwarding to Super Admin for review"
   - Click "Escalate" button
   - Status changes to "Forwarded"

3. **Login as Super Admin**
   - Go to: http://localhost:3000/dashboard/super-admin

4. **Process the Forwarded Complaint**
   - Click "View" on the forwarded complaint
   - Click "Add Note" button
   - Type: "Request approved. Student access blocked for policy violation."
   - Click "Save Note"
   - ☑️ Check "Block student access"
   - 📅 Select a date (e.g., 1 week from today)
   - Click "Approve & Resolve"

5. **Check Email** (if configured)
   - Student should receive email with:
     - Approval message
     - Super Admin's comment
     - Block warning with date

6. **Verify Admin Can See Decision**
   - Go back to: http://localhost:3000/dashboard/admin
   - **The resolved complaint should now appear in the list**
   - Click "View" on it
   - **You should see:**
     - 🟢 Green box: "✓ Complaint Resolved" with Super Admin's comment
     - 🟠 Amber box: "⚠️ Student Access Blocked" with revoke date

---

## Step 3: Verify Database

Check if the new columns were added:

```bash
# If you have sqlite3 installed
sqlite3 data.db "PRAGMA table_info(block_requests);"
```

You should see `revoke_date` and `super_admin_decision` in the column list.

---

## 🔍 Troubleshooting

### Migration Issues

**Error: "columns already exist"**
- This is fine! It means migration already ran.

**Error: "table not found"**
- Make sure the server is running
- Try accessing any page first to initialize the database
- Then run migration again

### Email Not Sending

**Check Environment Variables:**
1. Open `.env` file
2. Verify these exist:
   ```env
   EMAIL_USER=your-gmail@gmail.com
   EMAIL_PASS=your-app-password
   ```
3. Restart server after adding:
   ```bash
   # Stop current server (Ctrl+C)
   npm run dev
   ```

**Check Console Logs:**
- Look for lines starting with `[Mail]` or `[Email]`
- Should see: `[Mail] Email successfully sent to...`

---

## 📊 Expected Console Output

When Super Admin resolves with blocking, you should see:

```
[Email] Logic triggered for status: Resolved
[Email] Found student: student@example.com
[Email] Found Super Admin comment: Request approved...
[Mail] Attempting to send email to student@example.com...
[Mail] Email successfully sent to student@example.com
[Email] Send result: { success: true }
```

---

## ✅ Verification Checklist

After testing, verify:

- [ ] Migration successful (visit /api/migrate)
- [ ] Admin can escalate complaints
- [ ] Super Admin sees forwarded complaints
- [ ] Super Admin can add notes
- [ ] Date picker appears when checking "Block student access"
- [ ] Email sent when resolving (check console logs)
- [ ] **Resolved complaint appears in Admin dashboard**
- [ ] **Admin sees green box with Super Admin decision**
- [ ] **Admin sees amber box with revoke date**

---

## 🎨 Visual Indicators

### Admin Dashboard Table

| Status | Badge Color | Visible To |
|--------|-------------|------------|
| Submitted | Blue | Admin |
| Under Review | Amber | Admin |
| Forwarded | Indigo | Super Admin |
| **Resolved** | **Green** | **Admin** (NEW!) |
| Rejected | Red | Super Admin |

### Admin Modal (Resolved Complaint)

```
┌─────────────────────────────────────┐
│  [Normal Details]                   │
├─────────────────────────────────────┤
│  Super Admin Decision:              │
│                                     │
│  ┌──────────────────────────────┐  │
│  │ ✓ Complaint Resolved         │  │
│  │ [Super Admin's comment]      │  │
│  └──────────────────────────────┘  │
│                                     │
│  ┌──────────────────────────────┐  │
│  │ ⚠️ Student Access Blocked     │  │
│  │ Until: 1/13/2026             │  │
│  │ Admin must enforce           │  │
│  └──────────────────────────────┘  │
└─────────────────────────────────────┘
```

---

## 🎯 Next Actions

1. **Run migration**: Visit http://localhost:3000/api/migrate
2. **Test workflow**: Follow the test scenario above
3. **Configure email** (optional): Add EMAIL_USER and EMAIL_PASS to .env
4. **Review documentation**: Check ADMIN_ENFORCEMENT_WORKFLOW.md for details

---

**Everything is ready! Start with Step 1.** 🚀
