const axios = require('axios');
const cheerio = require('cheerio');
const iconv = require('iconv-lite');

const SECTIONS = {
    fortune: 'http://www.news.cn/fortune/',
    sports: 'http://www.news.cn/sports/',
    tech: 'http://www.news.cn/tech/',
    politics: 'http://www.news.cn/politics/'
};

async function fetchPage(url) {
    try {
        const response = await axios.get(url, {
            responseType: 'arraybuffer',
            headers: { 'User-Agent': 'Mozilla/5.0' }
        });
        return iconv.decode(response.data, 'utf-8');
    } catch (error) {
        console.error(`Error fetching ${url}:`, error.message);
        return null;
    }
}

async function analyzeSection(name, url) {
    console.log(`\n--- Analyzing Section: ${name} (${url}) ---`);
    const html = await fetchPage(url);
    if (!html) return;

    const $ = cheerio.load(html);

    // Xinhuanet list pages often use:
    // .params .titles a  (common in some sections)
    // .list li a
    // .news_list li a
    // .tpl_key_list li a
    // #showData0 li a  (JS rendered? dynamic?)

    // Let's print some found links to identify the pattern
    let links = [];

    // Generic search for links inside list-like containers
    $('li a, .titles a, h3 a').each((i, el) => {
        const title = $(el).text().trim();
        const href = $(el).attr('href');
        if (title.length > 5 && href && !href.includes('javascript') && href.includes('.htm')) {
            links.push({ title, href });
        }
    });

    // Deduplicate
    links = links.filter((v, i, a) => a.findIndex(t => (t.href === v.href)) === i);

    console.log(`Found ${links.length} potential articles.`);
    if (links.length > 0) {
        console.log('Top 3:', links.slice(0, 3));
    } else {
        console.log('No links found with standard selectors. May need analysis of specific DOM.');
    }
}

async function run() {
    for (const [name, url] of Object.entries(SECTIONS)) {
        await analyzeSection(name, url);
    }
}

run();
