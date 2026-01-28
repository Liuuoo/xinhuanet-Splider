const axios = require('axios');
const iconv = require('iconv-lite');

/**
 * Fetch page content from URL
 * Auto-detect charset or use provided encoding
 * @param {string} url 
 * @param {string} encoding 'utf-8' or 'gbk' etc.
 * @returns {Promise<string>} HTML content
 */
async function fetchPage(url, encoding = 'utf-8') {
    try {
        const response = await axios.get(url, {
            responseType: 'arraybuffer',
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            },
            timeout: 10000
        });

        // Decode buffer
        const html = iconv.decode(response.data, encoding);
        return html;
    } catch (error) {
        console.error(`[Fetcher] Error fetching ${url}:`, error.message);
        throw error;
    }
}

module.exports = { fetchPage };
