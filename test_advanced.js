const axios = require('axios');

const API_BASE = 'http://localhost:3333/api';

async function testList() {
    console.log('--- Testing List API ---');

    // Test Sports
    console.log('\nFetching Sports List...');
    try {
        const res = await axios.post(`${API_BASE}/list`, {
            section: 'sports',
            limit: 5
        });
        console.log(`Code: ${res.data.code}`);
        console.log('Top 3 Articles:', res.data.data.slice(0, 3));
    } catch (e) {
        console.error('Sports Error:', e.message);
    }

    // Test Tech
    console.log('\nFetching Tech List...');
    try {
        const res = await axios.post(`${API_BASE}/list`, {
            section: 'tech',
            limit: 3
        });
        console.log(`Code: ${res.data.code}`);
        console.log('Articles:', res.data.data);
    } catch (e) {
        console.error('Tech Error:', e.message);
    }
}

async function testSummary() {
    console.log('\n--- Testing Summary Feature ---');
    // Using a known article to check summary field
    const url = 'https://www.news.cn/politics/leaders/20260128/f868ecb420c34eebbcc90f48981b5941/c.html';
    try {
        const res = await axios.post(`${API_BASE}/crawl`, { url });
        console.log('Summary:', res.data.data.summary);
    } catch (e) {
        console.error('Crawl Error:', e.message);
    }
}

async function run() {
    await testList();
    await testSummary();
}

run();
