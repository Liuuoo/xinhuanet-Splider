const axios = require('axios');

const SECTIONS = ['politics', 'world', 'fortune', 'tech', 'sports'];

async function checkRolling() {
    for (const section of SECTIONS) {
        const url = `http://www.news.cn/${section}/gd.htm`;
        try {
            await axios.head(url);
            console.log(`[EXISTS] ${url}`);
        } catch (e) {
            console.log(`[MISSING] ${url} (${e.response ? e.response.status : e.message})`);
        }
    }
}

checkRolling();
