# Profit Genie Calculator - Web Version

A standalone web version of the Profit Genie Calculator that can be deployed to any web server.

## 🌐 Features

- ✅ **Fully Responsive** - Works on desktop, tablet, and mobile
- ✅ **No Server Required** - Pure client-side application
- ✅ **PDF Export** - Generate professional PDFs (works in all browsers)
- ✅ **Dark Mode** - Light/Dark theme toggle
- ✅ **Auto-Save** - Data persists in browser localStorage
- ✅ **Cross-Browser** - Works in Chrome, Safari, Firefox, Edge

## 📁 File Structure

```
profit-genie-web/
├── index.html          # Main HTML file
├── css/
│   └── styles.css      # Stylesheet
├── js/
│   └── script.js       # Application logic
├── assets/             # Images and icons (optional)
└── README.md           # This file
```

## 🚀 Deployment Options

### Option 1: Static Web Hosting (Easiest)

Upload all files to any of these services:

**Free Options:**
- **Netlify** (netlify.com)
  1. Drag and drop the folder to Netlify
  2. Get instant URL
  3. Free SSL certificate included

- **Vercel** (vercel.com)
  1. Import from folder or GitHub
  2. Automatic deployment
  3. Free SSL certificate

- **GitHub Pages** (pages.github.com)
  1. Create a repository
  2. Upload files
  3. Enable GitHub Pages in settings
  4. Access at `username.github.io/repo-name`

- **Cloudflare Pages** (pages.cloudflare.com)
  1. Connect GitHub repo or upload files
  2. Automatic deployment
  3. Free CDN and SSL

**Paid Options:**
- **AWS S3 + CloudFront** - Scalable, fast
- **Google Cloud Storage** - Reliable hosting
- **Azure Static Web Apps** - Microsoft hosting

### Option 2: Traditional Web Server

Upload to your web server via FTP/SFTP:

```bash
# Example using SCP
scp -r profit-genie-web/* user@yourserver.com:/var/www/html/
```

### Option 3: Local Testing

Open `index.html` directly in your browser, or use a local server:

```bash
# Python 3
python3 -m http.server 8000

# Node.js (http-server)
npx http-server

# PHP
php -S localhost:8000
```

Then open: http://localhost:8000

## 🔧 Configuration

### Custom Domain

After deploying, you can add a custom domain:

1. **Netlify/Vercel**: Go to domain settings, add your domain
2. **GitHub Pages**: Add CNAME file with your domain
3. **Traditional Server**: Configure DNS A record to server IP

### SSL Certificate

- **Netlify/Vercel/Cloudflare**: Automatic free SSL
- **Traditional Server**: Use Let's Encrypt (free)

```bash
# Install Certbot
sudo apt-get install certbot

# Get certificate
sudo certbot --nginx -d yourdomain.com
```

## 📊 Features by Tab

### 1. Buying Tab
- Purchase price analysis
- Loan calculations
- Cash-on-cash return
- Profit/loss calculations

### 2. Owner Finance Tab
- Seller financing scenarios
- Payment calculations
- Profit percentage
- Amortization schedules

### 3. Selling Outright Tab
- Traditional sale calculations
- Agent commissions
- Net proceeds
- Profit analysis

### 4. Lease Option Tab
- Lease-to-own analysis
- Monthly cash flow
- Option fees
- Exit strategies

### 5. Sandwich LO Tab
- Sandwich lease strategies
- Spread analysis
- Cash flow projections

### 6. OFEP Tab
- Owner finance with extra principal
- Accelerated payoff
- Interest savings

### 7. Amortization Tab
- Detailed payment schedules
- Principal vs interest breakdown
- CSV export
- Multiple loan comparison

## 🎨 Customization

### Change Colors

Edit `css/styles.css` and modify the CSS variables:

```css
:root {
  --primary-color: #34495e;        /* Main color */
  --secondary-color: #2c3e50;      /* Secondary color */
  --success-color: #2ecc71;        /* Green for profits */
  --danger-color: #e74c3c;         /* Red for losses */
}
```

### Change Branding

Edit `index.html`:
- Line 7: `<title>` tag
- Line 18: `<h1>` header text

### Add Logo

1. Add logo image to `assets/` folder
2. Edit `index.html` header section:

```html
<header>
    <img src="assets/logo.png" alt="Logo" style="height: 40px;">
    <h1>Profit Genie Calculator</h1>
    ...
</header>
```

## 🔒 Security & Privacy

- **No Data Collection**: All calculations happen in the browser
- **No Server Calls**: Completely offline-capable
- **localStorage Only**: Data saved locally on user's device
- **No Cookies**: No tracking or analytics
- **HTTPS Recommended**: Use SSL for production deployment

## 📱 Mobile Optimization

The calculator is fully responsive and works on:
- ✅ iPhone (Safari, Chrome)
- ✅ Android (Chrome, Firefox)
- ✅ iPad/Tablets
- ✅ Desktop browsers

## 🐛 Troubleshooting

### PDF Export Not Working

**Issue**: PDF doesn't download
**Solution**: 
- Check browser console for errors
- Ensure jsPDF CDN is accessible
- Try different browser

### Data Not Saving

**Issue**: Data disappears after refresh
**Solution**:
- Check if localStorage is enabled
- Clear browser cache
- Check browser privacy settings

### Styling Issues

**Issue**: Layout looks broken
**Solution**:
- Clear browser cache (Ctrl+Shift+R)
- Check if CSS file loaded (browser dev tools)
- Verify file paths are correct

### Tabs Not Working

**Issue**: Can't switch between tabs
**Solution**:
- Check browser console for JavaScript errors
- Ensure script.js is loaded
- Try different browser

## 📈 Performance

- **Load Time**: < 1 second
- **File Size**: ~150KB total
- **No Dependencies**: Except jsPDF from CDN
- **Offline Capable**: Works without internet (after first load)

## 🔄 Updates

To update the calculator:

1. Replace files on your server
2. Clear browser cache
3. Refresh the page

For automatic updates, use Netlify/Vercel which redeploy on file changes.

## 💾 Backup

User data is stored in browser localStorage. To backup:

1. Open browser console (F12)
2. Go to Application → Local Storage
3. Export data manually

Or add an export feature to save data as JSON.

## 📞 Support

For issues or questions:
- Check browser console for errors
- Verify all files uploaded correctly
- Test in different browsers
- Check file permissions on server

## 📝 License

This is a proprietary application. All rights reserved.

## 🎯 Best Practices

### For Production:

1. ✅ Use HTTPS (SSL certificate)
2. ✅ Enable gzip compression on server
3. ✅ Add meta tags for SEO
4. ✅ Test on multiple devices
5. ✅ Monitor with analytics (optional)
6. ✅ Regular backups
7. ✅ Keep jsPDF CDN updated

### For SEO (Optional):

Add to `<head>` in index.html:

```html
<meta name="description" content="Real estate investment calculator">
<meta property="og:title" content="Profit Genie Calculator">
<meta property="og:description" content="Analyze real estate deals">
<meta property="og:image" content="assets/preview.png">
```

## 🚀 Quick Deploy Commands

### Netlify
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod
```

### Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

### GitHub Pages
```bash
# Push to GitHub
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/username/repo.git
git push -u origin main

# Enable Pages in repository settings
```

---

**Deployed and ready to use!** 🎉

For custom deployment needs or questions, refer to your hosting provider's documentation.
