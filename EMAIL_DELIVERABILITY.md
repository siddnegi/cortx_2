# Email Deliverability Troubleshooting Guide

## Issue: Users Not Receiving OTP Emails

### ✅ Fixed Issues:

1. **Added proper email headers**:
   - `Message-ID`: Unique identifier for each email
   - `Reply-To`: Proper reply address
   - `Date`: RFC-compliant date header
   - UTF-8 encoding for all content

2. **Improved HTML structure**:
   - Uses proper `<table>` layout (better for email clients)
   - Inline styles instead of `<style>` tags
   - Mobile-responsive design
   - Proper DOCTYPE and meta tags

3. **Better plain text version**:
   - Clean formatting without extra whitespace
   - Proper line breaks

## 🔍 Why Emails May Go to Spam:

### 1. **Recipient's Email Provider Filtering**
Most common reasons:
- **First-time sender**: Gmail/Outlook may flag new senders
- **Domain reputation**: cortx.in is relatively new
- **Content triggers**: OTP codes can trigger spam filters

### 2. **Missing Email Authentication** (CRITICAL)
Your domain needs:
```
SPF Record: v=spf1 include:_spf.google.com ~all
DKIM: Configured in Gmail settings
DMARC: v=DMARC1; p=none; rua=mailto:admin@cortx.in
```

## 📋 Action Items for Users:

### Immediate Solutions:

1. **Check Spam/Junk Folder**
   - Ask users to check spam first
   - Mark as "Not Spam" to train the filter

2. **Whitelist the Sender**
   ```
   Add noreply@cortx.in (or your SMTP_USER email) to contacts
   ```

3. **Check Gmail Tabs**
   - Gmail may put it in "Promotions" or "Updates" tab
   - Users should check all tabs

### For Admins (You):

#### 1. **Add SPF Record to cortx.in DNS**
```
Type: TXT
Name: @
Value: v=spf1 include:_spf.google.com ~all
TTL: 3600
```

#### 2. **Enable DKIM in Gmail**
If sending from Google Workspace:
1. Go to Google Admin Console
2. Apps → Google Workspace → Gmail → Authenticate email
3. Generate DKIM key
4. Add TXT record to DNS

#### 3. **Add DMARC Record**
```
Type: TXT
Name: _dmarc
Value: v=DMARC1; p=none; rua=mailto:admin@cortx.in; ruf=mailto:admin@cortx.in; fo=1
TTL: 3600
```

#### 4. **Improve Sender Reputation**
- Start with known good email addresses for testing
- Gradually increase sending volume
- Monitor bounce rates
- Keep bounce rate < 5%

#### 5. **Consider Email Service Provider**
For production, consider:
- **SendGrid** (99% deliverability)
- **AWS SES** (cheap, reliable)
- **Mailgun** (developer-friendly)
- **Postmark** (transactional email specialist)

## 🧪 Testing Deliverability:

### Test Email Setup:
```bash
# Run the test
python auth.py

# Send to your own email first
# Then send to test addresses:
# - Gmail: your-test@gmail.com
# - Outlook: your-test@outlook.com
# - Yahoo: your-test@yahoo.com
```

### Check Email Headers:
When you receive the email, view source and check for:
```
SPF: PASS
DKIM: PASS
DMARC: PASS
```

### Use Email Testing Tools:
1. **Mail-Tester**: https://www.mail-tester.com/
   - Send email to their test address
   - Get deliverability score (aim for 10/10)

2. **MxToolbox**: https://mxtoolbox.com/SuperTool.aspx
   - Check SPF, DKIM, DMARC records

## 🚨 Emergency Workaround:

If you need immediate delivery while fixing DNS:

### Option A: Add Unsubscribe Link (reduces spam score)
```python
msg['List-Unsubscribe'] = '<mailto:unsubscribe@cortx.in>'
```

### Option B: Use Google Cloud SMTP Relay
More trusted than regular Gmail SMTP

### Option C: Switch to Transactional Email Service
Implementation example:

```python
# Using SendGrid (recommended)
import sendgrid
from sendgrid.helpers.mail import Mail

def send_otp_sendgrid(email: str, otp: str, name: str) -> bool:
    sg = sendgrid.SendGridAPIClient(api_key=os.getenv('SENDGRID_API_KEY'))
    message = Mail(
        from_email='noreply@cortx.in',
        to_emails=email,
        subject=f'Your CortxAI Verification Code: {otp}',
        html_content=html_template
    )
    try:
        response = sg.send(message)
        return response.status_code == 202
    except Exception as e:
        print(f"SendGrid error: {e}")
        return False
```

## 📊 Monitor Email Delivery:

Add logging to track delivery issues:

```python
# In backend_complete.py
import logging

logging.basicConfig(
    filename='email_delivery.log',
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)

# When sending email:
if send_otp_email(email, otp, name):
    logging.info(f"OTP sent successfully to {email}")
else:
    logging.error(f"Failed to send OTP to {email}")
```

## ✅ Quick Wins (Do These First):

1. ✅ **Updated email template** - Done!
2. ⬜ **Add SPF record** - Takes 5 minutes
3. ⬜ **Enable DKIM** - Takes 10 minutes
4. ⬜ **Test with mail-tester.com** - Immediate feedback
5. ⬜ **Ask users to check spam** - User education

## 🎯 Expected Results:

After implementing DNS changes:
- **Gmail**: 95%+ inbox placement
- **Outlook**: 90%+ inbox placement  
- **Yahoo**: 85%+ inbox placement
- **Corporate email**: May still have issues (needs IT whitelist)

**Note**: DNS changes take 24-48 hours to propagate fully.

## 📞 Support Response Template:

For users reporting missing OTP:

```
Hi [Name],

Please check the following:

1. **Spam/Junk folder** - The email might have been filtered
2. **All Gmail tabs** - Check Promotions, Updates, Social tabs
3. **Whitelist our email** - Add [your-smtp-email] to your contacts
4. **Wait 2-3 minutes** - Sometimes there's a delay

Still not received? Reply with your email provider (Gmail/Outlook/Other) and we'll investigate immediately.

Best regards,
CortxAI Support
```
