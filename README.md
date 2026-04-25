# AutoHaul Pro — Vehicle Shipping Quote Tool

A fully functional vehicle shipping quote & booking system built with Node.js + Express.

## Features

- **Instant Quote Calculator** — Dynamic pricing by vehicle type, route, and options
- **5 Shipping Add-ons** — Non-running, enclosed, expedited, top-load, lift gate
- **7 Discount Types** — Military, senior, student, first responder, multi-car, returning
- **Booking Flow** — Customer info capture → order ID generation → deposit CTA
- **Manual Review Form** — Staff review request with reference ID
- **REST API** — `/api/quote`, `/api/book`, `/api/manual-quote`, `/api/admin/orders`
- **Video Popup** — Demo video modal
- **Rotating Reviews** — Auto-cycling customer testimonials
- **Animated Hero** — Page loader, stats, wave transition

## Deploy to Render (Free)

### Option 1: GitHub → Render (Recommended)

1. Push this folder to a GitHub repo
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your GitHub repo
4. Render auto-detects `render.yaml` — click **Deploy**
5. Your live URL: `https://autohaul-quote-tool.onrender.com`

### Option 2: Manual Render Setup

1. New Web Service on Render
2. **Build Command:** `npm install`
3. **Start Command:** `npm start`
4. **Environment:** Node
5. Deploy!

## Local Development

```bash
npm install
npm start
# Open http://localhost:3000
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/quote | Calculate quote (server-side pricing) |
| POST | /api/book | Submit booking, returns order ID |
| POST | /api/manual-quote | Request manual review |
| GET | /api/admin/orders | View all orders (demo) |
| GET | /api/health | Health check |

## Customization

- **Pricing:** Edit `PRICING` object in `server.js`
- **Vehicle types:** Add to `vehicleMultipliers`
- **Discounts:** Add to `discounts`
- **Branding:** Update colors in CSS `:root` variables in `public/index.html`
- **Payment:** Replace deposit link in booking confirmation with real Stripe link

## Production Upgrades

- Connect PostgreSQL / MongoDB for persistent orders
- Add Stripe payment integration
- Add email confirmation via SendGrid / Postmark  
- Add admin dashboard at `/admin`
- Integrate TMS / QuickBooks API
- Add load board auto-posting
