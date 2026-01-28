const axios = require('axios');
const cheerio = require('cheerio');
const iconv = require('iconv-lite');

async function checkContent(url) {
    console.log(`\n--- Checking ${url} ---`);
    try {
        const response = await axios.get(url, { responseType: 'arraybuffer' });
        const html = iconv.decode(response.data, 'utf-8');
        const $ = cheerio.load(html);

        // Print first 5 links
        let count = 0;
        $('li a, h3 a').each((i, el) => {
            if (count >= 5) return;
            const title = $(el).text().trim();
            const href = $(el).attr('href');
            if (title && href) {
                console.log(`${title} -> ${href}`);
                count++;
            }
        });
    } catch (e) {
        console.log('Error:', e.message);
    }
}

async function run() {
    await checkContent('http://www.news.cn/politics/gd.htm');
    await checkContent('http://www.news.cn/tech/gd.htm');
    await checkContent('http://www.news.cn/sports/gd.htm');
}

run();
