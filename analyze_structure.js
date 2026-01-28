const axios = require('axios');
const cheerio = require('cheerio');
const iconv = require('iconv-lite');

const HOMEPAGE_URL = 'https://www.xinhuanet.com/';

async function fetchPage(url) {
    try {
        const response = await axios.get(url, {
            responseType: 'arraybuffer',
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });
        const html = iconv.decode(response.data, 'utf-8'); // Xinhuanet is usually UTF-8
        return html;
    } catch (error) {
        console.error(`Error fetching ${url}:`, error.message);
        return null;
    }
}

async function analyze() {
    console.log(`Fetching homepage: ${HOMEPAGE_URL}`);
    const homeHtml = await fetchPage(HOMEPAGE_URL);
    if (!homeHtml) return;

    const $home = cheerio.load(homeHtml);
    
    // Analyze Homepage for Article Links
    console.log('\n--- Homepage Analysis ---');
    const articleLinks = [];
    
    // Try to find links in main news sections
    // Common Xinhuanet patterns: .tupian_list li a, .news_list li a, or just general a tags with hrefs ending in .htm/.html
    $home('a').each((i, el) => {
        const title = $home(el).text().trim();
        const href = $home(el).attr('href');
        
        if (title && href && href.startsWith('http') && (href.includes('/politics/') || href.includes('/world/')) && !articleLinks.some(l => l.href === href)) {
             articleLinks.push({ title, href });
        }
    });

    console.log(`Found ${articleLinks.length} potential article links.`);
    if (articleLinks.length > 0) {
        console.log('Sample links:', articleLinks.slice(0, 3));
    }

    // Pick one article to analyze
    if (articleLinks.length > 0) {
        const targetArticle = articleLinks[0];
        console.log(`\n--- Article Analysis: ${targetArticle.title} ---`);
        console.log(`URL: ${targetArticle.href}`);
        
        const articleHtml = await fetchPage(targetArticle.href);
        if (articleHtml) {
            const $article = cheerio.load(articleHtml);
            
            // Try common selectors for Title
            const titleSelectors = ['.main-title', '.h-title', '#title', 'h1'];
            let title = '';
            for (const sel of titleSelectors) {
                if ($article(sel).length) {
                    title = $article(sel).text().trim();
                    console.log(`Found Title with selector '${sel}': ${title}`);
                    break;
                }
            }

            // Try common selectors for Content
            const contentSelectors = ['#p-detail', '.main-aticle', '#content', '.article'];
            let content = '';
            for (const sel of contentSelectors) {
                if ($article(sel).length) {
                    content = $article(sel).text().trim().substring(0, 100) + '...';
                    console.log(`Found Content with selector '${sel}': ${content}`);
                    break;
                }
            }

            // Try common selectors for Time
            const timeSelectors = ['.h-time', '.year', '.time', '.info'];
            for (const sel of timeSelectors) {
                 if ($article(sel).length) {
                    console.log(`Found Time with selector '${sel}': ${$article(sel).text().trim()}`);
                 }
            }
             
            // Try common selectors for Source
            const sourceSelectors = ['.h-info', '.source', '#source'];
            for (const sel of sourceSelectors) {
                 if ($article(sel).length) {
                    console.log(`Found Source with selector '${sel}': ${$article(sel).text().trim()}`);
                 }
            }
        }
    }
}

analyze();
