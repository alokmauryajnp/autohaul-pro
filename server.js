const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory store for demo (replace with DB in production)
const orders = [];
const manualRequests = [];

// Pricing engine
const PRICING = {
  baseRate: 695,
  vehicleMultipliers: {
    sedan: 1.0,
    suv: 1.12,
    truck: 1.18,
    van: 1.15,
    sport: 1.25,
    luxury: 1.55,
    motorcycle: 0.65,
    rv: 2.1
  },
  addons: {
    nonRunning: 175,
    enclosed: 320,
    expedited: 220,
    topLoad: 85,
    liftGate: 120
  },
  discounts: {
    military: 0.07,
    senior: 0.05,
    student: 0.05,
    multicar: 0.10,
    returning: 0.08,
    firstresponder: 0.06,
    none: 0
  },
  distanceAdjustment: (miles) => {
    if (miles < 500) return 1.15;
    if (miles < 1000) return 1.0;
    if (miles < 2000) return 0.92;
    return 0.85;
  }
};

// Quote calculation API
app.post('/api/quote', (req, res) => {
  const {
    vehicleType = 'sedan',
    vehicleYear,
    vehicleMake,
    vehicleModel,
    originZip,
    destinationZip,
    options = {},
    discount = 'none',
    estimatedMiles = 1200
  } = req.body;

  const multiplier = PRICING.vehicleMultipliers[vehicleType] || 1.0;
  const distAdj = PRICING.distanceAdjustment(estimatedMiles);
  let basePrice = Math.round(PRICING.baseRate * multiplier * distAdj);

  let addonsTotal = 0;
  const addonsBreakdown = [];

  if (options.nonRunning) {
    addonsTotal += PRICING.addons.nonRunning;
    addonsBreakdown.push({ label: 'Non-running vehicle surcharge', amount: PRICING.addons.nonRunning });
  }
  if (options.enclosed) {
    addonsTotal += PRICING.addons.enclosed;
    addonsBreakdown.push({ label: 'Enclosed transport', amount: PRICING.addons.enclosed });
  }
  if (options.expedited) {
    addonsTotal += PRICING.addons.expedited;
    addonsBreakdown.push({ label: 'Expedited shipping (48hr pickup)', amount: PRICING.addons.expedited });
  }
  if (options.topLoad) {
    addonsTotal += PRICING.addons.topLoad;
    addonsBreakdown.push({ label: 'Top-load placement', amount: PRICING.addons.topLoad });
  }
  if (options.liftGate) {
    addonsTotal += PRICING.addons.liftGate;
    addonsBreakdown.push({ label: 'Lift gate service', amount: PRICING.addons.liftGate });
  }

  const subtotal = basePrice + addonsTotal;
  const discountPct = PRICING.discounts[discount] || 0;
  const discountAmount = Math.round(subtotal * discountPct);
  const total = subtotal - discountAmount;
  const deposit = Math.round(total * 0.15);
  const balanceDue = total - deposit;
  const eta = options.expedited ? '2–4 business days' : '7–12 business days';

  res.json({
    success: true,
    quote: {
      basePrice,
      addonsBreakdown,
      addonsTotal,
      subtotal,
      discountType: discount,
      discountPct: Math.round(discountPct * 100),
      discountAmount,
      total,
      deposit,
      balanceDue,
      eta,
      estimatedMiles,
      validUntil: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
      quoteId: 'QT-' + Math.floor(10000 + Math.random() * 90000)
    }
  });
});

// Book order API
app.post('/api/book', (req, res) => {
  const { quote, customer, vehicle } = req.body;
  if (!customer?.name || !customer?.email) {
    return res.status(400).json({ success: false, error: 'Customer name and email required' });
  }

  const orderId = 'AH-' + uuidv4().split('-')[0].toUpperCase();
  const order = {
    orderId,
    createdAt: new Date().toISOString(),
    status: 'pending_review',
    customer,
    vehicle,
    quote,
    depositPaid: false,
    staffNotes: ''
  };

  orders.push(order);
  console.log(`New order: ${orderId} for ${customer.email}`);

  res.json({
    success: true,
    orderId,
    message: 'Booking received! Check your email for confirmation.',
    depositLink: `https://pay.stripe.com/demo/${orderId}`,
    nextSteps: [
      'Pay your 15% deposit to secure the booking',
      'Our team will review and confirm within 2 hours',
      'Driver assignment sent 24hrs before pickup'
    ]
  });
});

// Manual review request
app.post('/api/manual-quote', (req, res) => {
  const { name, email, phone, notes, vehicle, route } = req.body;
  const requestId = 'MQ-' + Math.floor(10000 + Math.random() * 90000);

  manualRequests.push({
    requestId,
    createdAt: new Date().toISOString(),
    name, email, phone, notes, vehicle, route
  });

  res.json({
    success: true,
    requestId,
    message: 'Manual quote request received. A specialist will contact you within 4 hours.'
  });
});

// Staff dashboard data (demo)
app.get('/api/admin/orders', (req, res) => {
  res.json({ orders, manualRequests, total: orders.length });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`AutoHaul Pro running on port ${PORT}`);
});
