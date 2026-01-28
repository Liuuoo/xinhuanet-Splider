const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const crawler = require('./crawler');

const app = express();
const PORT = process.env.PORT || 3333;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// API Routes
app.post('/api/crawl', async (req, res) => {
    const { url, options } = req.body;

    if (!url) {
        return res.status(400).json({ code: 400, message: 'URL is required' });
    }

    try {
        const result = await crawler.crawl(url, options);

        // Handle filtered out result (using code 204 for logic)
        if (result && result.code === 204) {
            return res.json({
                code: 204,
                message: result.message,
                data: null
            });
        }

        res.json({
            code: 200,
            message: 'Success',
            data: result
        });
    } catch (error) {
        console.error('Crawl Error:', error);
        res.status(500).json({
            code: 500,
            message: error.message || 'Internal Server Error'
        });
    }
});

// List API
app.post('/api/list', async (req, res) => {
    const { section, limit = 10 } = req.body;

    if (!section) {
        return res.status(400).json({ code: 400, message: 'Section is required (e.g. politics, sports)' });
    }

    try {
        // Default to Xinhuanet for now
        const items = await crawler.fetchList('xinhuanet', section);

        // Return top N items
        const result = items.slice(0, limit);

        res.json({
            code: 200,
            message: 'Success',
            total: items.length,
            data: result
        });
    } catch (error) {
        console.error('List Error:', error);
        res.status(500).json({
            code: 500,
            message: error.message || 'Internal Server Error'
        });
    }
});

// Health Check
app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Test API with: POST http://localhost:${PORT}/api/crawl { "url": "..." }`);
});
