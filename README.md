# Parhit Enterprises website (Vercel)

A static website (`index.html`) plus one serverless function (`api/request.js`).
When someone submits the "Request a pickup" form, the details are emailed to your Gmail within seconds.

## Files
- `index.html` - the whole website
- `api/request.js` - receives the form and emails it (Vercel runs this automatically at /api/request)
- `package.json` - tells Vercel to install `nodemailer`
- `vercel.json` - basic security headers
- `.env.example` - the settings you must add in Vercel (never put real passwords in the files)

## Step 1: Create a Gmail App Password (2 minutes)
Gmail does not let websites use your normal password, so you create a special one.
1. Go to myaccount.google.com > Security.
2. Turn on **2-Step Verification** if it is not on already.
3. Search for **App passwords** (in the search bar at the top of the Google Account page).
4. Name it "Parhit website" and click Create.
5. Copy the 16-character password (remove any spaces).

## Step 2: Deploy on Vercel
**Easiest way (no commands):**
1. Create a free account at github.com and make a new repository.
2. Upload every file from this folder to it (drag and drop on the GitHub page).
3. Go to vercel.com, sign up with GitHub, click **Add New > Project**, choose your repository.
4. Leave Framework Preset as **Other** and click **Deploy**.

**Using the command line instead:** install Node.js, then run `npm i -g vercel`, then `vercel` in this folder.

## Step 3: Add the email settings
In Vercel open your project > **Settings > Environment Variables** and add:
| Name | Value |
|---|---|
| `GMAIL_USER` | akankshaparijat.1105@gmail.com |
| `GMAIL_APP_PASSWORD` | the 16-character password from Step 1 |
| `TO_EMAIL` (optional) | another inbox if you want enquiries sent elsewhere |

Then go to **Deployments**, open the latest one, and click **Redeploy** so the settings take effect.

## Step 4: Test it
Open your site, fill in the pickup form and submit. An email titled "New pickup request PR-..." should reach your inbox. Check Spam the first time and mark it "Not spam".

## Step 5: Use your own domain
Vercel project > **Settings > Domains** > add your domain and follow the DNS steps it shows you at your domain registrar.

## Moving enquiries to a spreadsheet later
Each email contains one enquiry with a reference number, so you can paste them into a sheet now.
When you are ready, `api/request.js` can also append each enquiry to a Google Sheet automatically.

## Good to know
- The tracking section still shows sample data.
- Gmail allows around 500 emails a day, which is plenty for enquiries.
- Never commit your App Password to GitHub. Keep it only in Vercel's Environment Variables.
