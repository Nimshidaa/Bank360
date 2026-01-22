require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const jwt = require('jsonwebtoken');
const { validateToken, MOCK_SECRET_KEY } = require('./middleware/auth');
const dummyData = require('./data/dummyData');

const app = express();
const PORT = process.env.PORT || 3001;

// --- Middleware ---
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Rate Limiting Middleware
const rateLimit = new Map();
const RATE_LIMIT_WINDOW = 60000;
const MAX_REQUESTS = 1000;

app.use((req, res, next) => {
    const ip = req.ip;
    const now = Date.now();

    if (!rateLimit.has(ip)) {
        rateLimit.set(ip, { count: 1, firstRequest: now });
    } else {
        const data = rateLimit.get(ip);
        if (now - data.firstRequest > RATE_LIMIT_WINDOW) {
            rateLimit.set(ip, { count: 1, firstRequest: now });
        } else {
            data.count++;
            if (data.count > MAX_REQUESTS) {
                return res.status(429).json({ message: 'Too many requests' });
            }
        }
    }
    next();
});

app.post('/api/auth/login', (req, res) => {
    const user = {
        name: 'Mock User',
        roles: ['admin', 'analyst', 'viewer'],
    };

    const { AZURE_AD_CONFIG, MOCK_SECRET_KEY } = require('./middleware/auth');

    const token = jwt.sign(user, MOCK_SECRET_KEY, {
        expiresIn: process.env.JWT_EXPIRY || '1h',
        audience: AZURE_AD_CONFIG.audience,
        issuer: AZURE_AD_CONFIG.issuer,
        subject: 'user-123'
    });
    res.json({ token, user });
});

app.post('/api/auth/logout', (req, res) => {
    console.log('Mock Logout requested');
    res.json({ message: 'Logged out successfully' });
});

const chatSessions = new Map();

app.get('/api/chat/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');

    const prompt = (req.query.prompt || "Hello").toLowerCase();
    const sessionId = req.query.token || 'default-session';

    const sessionData = chatSessions.get(sessionId) || { count: 0, history: [] };
    sessionData.count++;
    sessionData.history.push(prompt);
    chatSessions.set(sessionId, sessionData);

    let responseText = "";
    if (prompt.includes("spending") || prompt.includes("balance")) {
        responseText = `Based on your history (message #${sessionData.count}), your current balance is AED 45,200. You spent AED 1,200 in Food this week.`;
    } else if (prompt.includes("fraud") || prompt.includes("security")) {
        responseText = "I'm monitoring your account for suspicious activity. No anomalies detected in the last 24 hours.";
    } else if (sessionData.count === 1) {
        responseText = "Hello! I am your Bank360 assistant. I can help you with spending analysis, balance checks, or security alerts.";
    } else {
        responseText = "That's an interesting question. How else can I assist you with your banking needs today?";
    }

    const chunks = responseText.split(' ');
    let step = 0;
    const interval = setInterval(() => {
        if (step >= chunks.length) {
            res.write(`data: [DONE]\n\n`);
            clearInterval(interval);
            return res.end();
        }
        res.write(`data: ${JSON.stringify({ content: chunks[step] + " " })}\n\n`);
        step++;
    }, 150);

    req.on('close', () => clearInterval(interval));
});

// Health check to verify data loading
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        transactionCount: dummyData?.transactions?.length || 0,
        customerCount: dummyData?.customers?.length || 0
    });
});

// --- Protected Routes ---
app.use('/api', validateToken);

// 1. Transactions (Pagination, Sorting, Filtering)
app.get('/api/transactions', (req, res) => {
    let { page = 1, limit = 10, sort = 'date', order = 'desc', search, category, transactionType, riskLevel, startDate, endDate, minAmount, maxAmount } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);

    let results = [...(dummyData?.transactions || [])];

    // Filter
    if (search) {
        const s = search.toLowerCase();
        results = results.filter(t =>
            (t.description?.toLowerCase().includes(s)) ||
            (t.merchant?.toLowerCase().includes(s)) ||
            (t.customerName?.toLowerCase().includes(s))
        );
    }
    if (category) {
        results = results.filter(t => t.category?.toLowerCase() === category.toLowerCase());
    }
    if (transactionType) {
        results = results.filter(t => t.type?.toLowerCase() === transactionType.toLowerCase());
    }
    if (riskLevel) {
        results = results.filter(t => t.riskLevel?.toLowerCase() === riskLevel.toLowerCase());
    }
    if (startDate) {
        results = results.filter(t => new Date(t.date) >= new Date(startDate));
    }
    if (endDate) {
        results = results.filter(t => new Date(t.date) <= new Date(endDate));
    }
    if (minAmount) {
        results = results.filter(t => t.amount >= parseFloat(minAmount));
    }
    if (maxAmount) {
        results = results.filter(t => t.amount <= parseFloat(maxAmount));
    }

    // Sort
    results.sort((a, b) => {
        if (a[sort] < b[sort]) return order === 'asc' ? -1 : 1;
        if (a[sort] > b[sort]) return order === 'asc' ? 1 : -1;
        return 0;
    });

    // Pagination
    const total = results.length;
    const start = (page - 1) * limit;
    const paginated = results.slice(start, start + limit);

    res.json({
        data: paginated,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    });
});

// 2. Customers
app.get('/api/customers', (req, res) => {
    res.json(dummyData.customers);
});

// 3. Analytics
app.get('/api/analytics/spending', (req, res) => {
    res.json(dummyData.analytics.spending);
});

app.get('/api/analytics/risk', (req, res) => {
    // Generate a simple heatmap matrix (simulated) (e.g., 7 days x 24 hours risk)
    const riskMatrix = [];
    for (let day = 0; day < 7; day++) {
        const dayData = [];
        for (let hour = 0; hour < 24; hour++) {
            dayData.push(Math.floor(Math.random() * 100));
        }
        riskMatrix.push(dayData);
    }
    res.json({ matrix: riskMatrix });
});


// 4. AI Insights (Simulated)
app.get('/api/ai/insights', (req, res) => {
    // Artificial delay to show loading state
    setTimeout(() => {
        const insights = [
            { id: 1, type: 'warning', text: 'Unusual high spending detected in "Electronics".', confidence: 0.89 },
            { id: 2, type: 'info', text: 'You are on track to save 20% more this month.', confidence: 0.95 },
            { id: 3, type: 'alert', text: 'Recurring subscription "Gym" price increased by 10%.', confidence: 0.78 }
        ];
        res.json({ insights });
    }, 1500);
});

// 5. Fraud App Launch Token
app.post('/api/auth/launch-fraud', (req, res) => {
    // Issue a short-lived token for the secondary app
    const payload = {
        sub: req.user.sub || 'user-123',
        email: req.user.email || 'user@example.com',
        roles: req.user.roles || ['viewer'],
        sessionId: 'sess-' + Date.now(),
        issuedAt: Date.now()
    };

    // Use configurable expiry from env
    const token = jwt.sign(payload, MOCK_SECRET_KEY, { expiresIn: process.env.LAUNCH_TOKEN_EXPIRY || '60s' });

    res.json({ token, url: `http://localhost:5174/analyze?token=${token}` }); // Assuming fraud app on 5174
});

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!', error: err.message });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
