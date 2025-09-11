# Deployment Guide

This guide covers different deployment options for MindMender.

## 🚀 Vercel (Recommended)

Vercel is the easiest way to deploy your Next.js app.

### Steps:

1. **Connect to Vercel**

    - Go to [vercel.com](https://vercel.com)
    - Sign in with your GitHub account
    - Click "New Project"
    - Import your `charaschoe/mindmender` repository

2. **Configure Environment Variables**

    - Add your Supabase credentials:
        - `NEXT_PUBLIC_SUPABASE_URL`
        - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

3. **Deploy**
    - Click "Deploy"
    - Your app will be live at `https://your-project.vercel.app`

### Automatic Deployments

-   Every push to `master` triggers a new deployment
-   Preview deployments for pull requests
-   Custom domains supported

## 🌐 Netlify

### Steps:

1. **Connect to Netlify**

    - Go to [netlify.com](https://netlify.com)
    - Connect your GitHub repository

2. **Build Settings**

    - Build command: `npm run build`
    - Publish directory: `.next`

3. **Environment Variables**
    - Add Supabase credentials in Site Settings

## 🐳 Docker

### Create Dockerfile:

```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

### Build and Run:

```bash
docker build -t mindmender .
docker run -p 3000:3000 mindmender
```

## ☁️ Other Platforms

### Railway

-   Connect GitHub repository
-   Add environment variables
-   Automatic deployments

### DigitalOcean App Platform

-   Connect GitHub repository
-   Configure build settings
-   Add environment variables

### AWS Amplify

-   Connect GitHub repository
-   Configure build settings
-   Add environment variables

## 🔧 Environment Variables

Required for all deployments:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

## 📊 Performance Optimization

### For Production:

-   Enable compression
-   Use CDN for static assets
-   Optimize images
-   Enable caching headers

### Vercel Optimizations:

-   Automatic image optimization
-   Edge functions
-   Global CDN
-   Analytics included

## 🔒 Security Considerations

-   Never commit `.env.local` files
-   Use environment variables for secrets
-   Enable HTTPS
-   Configure CORS properly
-   Regular dependency updates

## 📈 Monitoring

### Recommended Tools:

-   Vercel Analytics (if using Vercel)
-   Sentry for error tracking
-   Google Analytics for usage stats
-   Uptime monitoring

## 🚨 Troubleshooting

### Common Issues:

-   **Build failures**: Check Node.js version compatibility
-   **Environment variables**: Ensure they're set correctly
-   **Database connection**: Verify Supabase credentials
-   **CORS errors**: Check Supabase configuration

### Debug Steps:

1. Check build logs
2. Verify environment variables
3. Test locally with production build
4. Check browser console for errors

## 📝 Post-Deployment

After deployment:

1. Test all functionality
2. Verify authentication works
3. Check responsive design
4. Test game functionality
5. Monitor performance

## 🔄 Updates

To update your deployment:

1. Push changes to your repository
2. Most platforms auto-deploy
3. Check deployment status
4. Test the updated version

---

For more help, check the [Next.js deployment documentation](https://nextjs.org/docs/deployment) or open an issue.


