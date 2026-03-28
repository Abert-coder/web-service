# 🚀 Deployment Guide

## Option 1: Docker (Recommended for Full Control)

If you have Docker installed:

```bash
# Build and run
npm run docker:build
npm run docker:up

# Access at http://localhost:3000
```

## Option 2: Direct Node.js Deployment

For hosting platforms like Heroku, Railway, Render, or DigitalOcean:

```bash
# Install dependencies
npm install

# Start in production mode
npm run prod
```

### Environment Variables
Set these for production:
- `PORT` - Server port (defaults to 3000)
- `NODE_ENV` - Set to 'production'

## Option 3: Cloud Platforms

### Heroku
1. Create Heroku app
2. Connect GitHub repo or push code
3. Set build command: `npm install`
4. Set start command: `npm start`

### Railway
1. Connect GitHub repo
2. Auto-deploys on push
3. Uses `npm start` by default

### Render
1. Create Web Service
2. Connect repo
3. Set build command: `npm install`
4. Set start command: `npm start`

### Vercel (Frontend Only)
For static frontend with serverless functions:
- Deploy frontend to Vercel
- Convert API routes to serverless functions

## 📦 Production Checklist

- [ ] Environment variables configured
- [ ] Data directory has proper permissions
- [ ] HTTPS enabled (for production)
- [ ] Domain configured
- [ ] Monitoring/logging set up

## 🔧 Troubleshooting

**Port already in use:**
```bash
# Find process using port 3000
netstat -ano | findstr :3000
# Kill process (replace PID)
taskkill /PID <PID> /F
```

**Permission errors:**
Ensure the data directory is writable:
```bash
chmod 755 data/
```