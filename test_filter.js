const axios = require('axios');

const API_URL = 'http://localhost:3333/api/crawl';
const TEST_URL = 'https://www.news.cn/politics/leaders/20260128/f868ecb420c34eebbcc90f48981b5941/c.html';

async function testFilter() {
    console.log('--- Testing Filters ---');

    console.log('1. Testing minLength (Should Pass)');
    await sendRequest({
        url: TEST_URL,
        options: { filters: { minLength: 10 } }
    });

    console.log('\n2. Testing minLength (Should Fail/Filter)');
    await sendRequest({
        url: TEST_URL,
        options: { filters: { minLength: 100000 } }
    });

    console.log('\n3. Testing mustContain (Should Pass)');
    await sendRequest({
        url: TEST_URL,
        options: { filters: { mustContain: ['习近平', '津巴布韦'] } }
    });

    console.log('\n4. Testing mustContain (Should Fail)');
    await sendRequest({
        url: TEST_URL,
        options: { filters: { mustContain: ['不存在的关键词XYZ'] } }
    });
}

async function sendRequest(payload) {
    try {
        const response = await axios.post(API_URL, payload);
        console.log(`Payload: ${JSON.stringify(payload.options)}`);
        console.log(`Response Code: ${response.data.code}, Message: ${response.data.message}`);
    } catch (error) {
        console.error('Request Error:', error.message);
    }
}

testFilter();
