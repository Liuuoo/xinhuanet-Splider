const axios = require('axios');

const API_URL = 'http://localhost:3333/api/crawl';

// Example URLs found during analysis:
// https://www.news.cn/politics/leaders/20260128/f868ecb420c34eebbcc90f48981b5941/c.html (习近平复信津巴布韦老战士 - from analysis step)

const TEST_URL = 'https://www.news.cn/politics/leaders/20260128/f868ecb420c34eebbcc90f48981b5941/c.html';

async function testCrawl() {
    console.log(`Sending request to ${API_URL}`);
    console.log(`Payload: { url: '${TEST_URL}' }`);

    try {
        const response = await axios.post(API_URL, {
            url: TEST_URL
        }, { timeout: 15000 });

        console.log('\n--- API Response ---');
        console.log(JSON.stringify(response.data, null, 2));

        if (response.data.code === 200 && response.data.data.title) {
            console.log('\n[PASS] Basic crawling test passed.');
        } else {
            console.log('\n[FAIL] Response invalid.');
        }

    } catch (error) {
        console.error('\n[FAIL] Request failed:', error.message);
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        }
    }
}

testCrawl();
