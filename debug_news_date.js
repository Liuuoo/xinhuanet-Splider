const axios = require('axios');
const cheerio = require('cheerio');
const iconv = require('iconv-lite');

const URL = 'http://www.news.cn/politics/';

async function debug() {
    console.log(`Fetching ${URL}...`);
    const response = await axios.get(URL, { responseType: 'arraybuffer' });
    const html = iconv.decode(response.data, 'utf-8');
    const $ = cheerio.load(html);

    console.log('\n--- Checking Links ---');
    let count = 0;

    // Print first 30 links with titles to see patterns
    $('li a, h3 a, .tit a').each((i, el) => {
        if (count > 30) return;
        const title = $(el).text().trim();
        const href = $(el).attr('href');

        if (title.length > 5 && href && href.includes('.htm')) {
            console.log(`[${i}] ${title} -> ${href}`);
            count++;
        }
    });

    // Check for "Scroll News" or API indicators in scripts
    console.log('\n--- Checking Scripts for APIs ---');
    $('script').each((i, el) => {
        const src = $(el).attr('src');
        const content = $(el).html();
        if (src && (src.includes('json') || src.includes('data'))) {
            console.log(`Script src: ${src}`);
        }
        if (content && (content.includes('.json') || content.includes('dataList'))) {
            console.log(`Script content match: ${content.substring(0, 100)}...`);
        }
    });
}

debug();
