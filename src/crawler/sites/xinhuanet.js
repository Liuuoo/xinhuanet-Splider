const cheerio = require('cheerio');
const { fetchPage } = require('../../utils/fetcher');
const urlParser = require('url');

const SITE_NAME = 'Xinhuanet';

const SECTIONS = {
    politics: 'http://www.news.cn/politics/',
    world: 'http://www.news.cn/world/',
    fortune: 'http://www.news.cn/fortune/',
    tech: 'http://www.news.cn/tech/',
    sports: 'http://www.news.cn/sports/',
    auto: 'http://www.news.cn/auto/'
};

const XinhuaCrawler = {
    name: SITE_NAME,

    canHandle(url) {
        return url.includes('xinhuanet.com') || url.includes('news.cn');
    },

    getSectionUrl(section) {
        return SECTIONS[section] || null;
    },

    async fetchList(sectionUrl) {
        console.log(`[XinhuaCrawler] Fetching list from ${sectionUrl}`);
        const html = await fetchPage(sectionUrl, 'utf-8');
        if (!html) return [];

        const $ = cheerio.load(html);
        const articles = [];
        const seenUrls = new Set();

        // Generic selector strategy for lists
        // Try standard list items with dates
        $('li, .item, .news-link, h3, .tit').each((i, el) => {
            const $el = $(el);
            const $a = $el.find('a').length ? $el.find('a').first() : ($el.is('a') ? $el : null);

            if (!$a) return;

            const href = $a.attr('href');
            const title = $a.text().trim();

            if (!href || !title || href.includes('javascript') || !href.includes('.htm')) return;

            // Resolve relative URLs
            const fullUrl = urlParser.resolve(sectionUrl, href);

            if (seenUrls.has(fullUrl)) return;

            // Try to find time in this item
            let timeStr = '';
            // Look in parent or siblings for time
            const textContext = $el.parent().text();
            const possibleTime = textContext.match(/\d{4}-\d{2}-\d{2}/);

            // Priority 1: Get date from URL (most reliable for sorting)
            // URL pattern: /20260128/
            const urlDateMatch = fullUrl.match(/\/(\d{4})(\d{2})(\d{2})\//);
            let urlDateVal = 0;

            if (urlDateMatch) {
                timeStr = `${urlDateMatch[1]}-${urlDateMatch[2]}-${urlDateMatch[3]}`;
                urlDateVal = parseInt(urlDateMatch[1] + urlDateMatch[2] + urlDateMatch[3]);
            } else if (possibleTime) {
                timeStr = possibleTime[0];
                urlDateVal = parseInt(timeStr.replace(/-/g, ''));
            }

            articles.push({
                title,
                url: fullUrl,
                publish_time: timeStr || null,
                _dateVal: urlDateVal // Internal for sorting
            });
            seenUrls.add(fullUrl);
        });

        // 2. Fallback: simple link scanning if list detection failed
        if (articles.length < 5) {
            $('a').each((i, el) => {
                const href = $(el).attr('href');
                const title = $(el).text().trim();

                if (title.length > 8 && href && href.includes('.htm') && !href.includes('index.htm')) {
                    const fullUrl = urlParser.resolve(sectionUrl, href);
                    if (!seenUrls.has(fullUrl)) {
                        const urlDateMatch = fullUrl.match(/\/(\d{4})(\d{2})(\d{2})\//);
                        let urlDateVal = 0;
                        let tStr = null;
                        if (urlDateMatch) {
                            tStr = `${urlDateMatch[1]}-${urlDateMatch[2]}-${urlDateMatch[3]}`;
                            urlDateVal = parseInt(urlDateMatch[1] + urlDateMatch[2] + urlDateMatch[3]);
                        }

                        articles.push({
                            title,
                            url: fullUrl,
                            publish_time: tStr,
                            _dateVal: urlDateVal
                        });
                        seenUrls.add(fullUrl);
                    }
                }
            });
        }

        // Sort by Date Descending
        articles.sort((a, b) => b._dateVal - a._dateVal);

        return articles.map(a => {
            const { _dateVal, ...rest } = a;
            return rest;
        });
    },

    async execute(url) {
        const html = await fetchPage(url, 'utf-8');
        if (!html) throw new Error('Failed to fetch page');

        const $ = cheerio.load(html);

        const data = {
            title: '',
            publish_time: '',
            source: '',
            content: '',
            summary: '',
            url: url,
            images: []
        };

        // 0. EXTRACT SUMMARY
        const metaDesc = $('meta[name="description"]').attr('content');
        if (metaDesc) {
            data.summary = metaDesc.trim();
        }

        // 1. EXTRACT TITLE
        const titleSelectors = ['.main-title', '.h-title', '#title', 'h1', '.title'];
        for (const sel of titleSelectors) {
            if ($(sel).length > 0) {
                data.title = $(sel).first().text().trim();
                break;
            }
        }

        // 2. EXTRACT TIME
        const timeSelectors = ['.h-time', '.year', '.time', '.info', '.header-time'];
        for (const sel of timeSelectors) {
            const text = $(sel).text().trim();
            const timeMatch = text.match(/[\d-]{10}\s[\d:]{8}/);
            if (timeMatch) {
                data.publish_time = timeMatch[0];
                break;
            }
            if (text && !data.publish_time) data.publish_time = text;
        }

        // 3. EXTRACT SOURCE
        const sourceSelectors = ['.h-info', '.source', '#source', '.header-src'];
        for (const sel of sourceSelectors) {
            const text = $(sel).text().trim();
            if (text.includes('来源')) {
                data.source = text.replace('来源：', '').trim();
                break;
            }
            if (text && !data.source) data.source = text;
        }

        // 4. EXTRACT CONTENT
        const contentSelectors = ['#detail', '#p-detail', '.main-aticle', '#content', '.article', '.domPC'];
        let contentEl = null;

        for (const sel of contentSelectors) {
            if ($(sel).length > 0) {
                contentEl = $(sel).first();
                break;
            }
        }

        if (contentEl) {
            contentEl.find('script, style').remove();
            data.content = contentEl.text().trim();

            // Generate Summary if missing
            if (!data.summary && data.content) {
                const firstPara = contentEl.find('p').first().text().trim();
                if (firstPara.length > 20) {
                    data.summary = firstPara.substring(0, 150) + '...';
                } else {
                    data.summary = data.content.substring(0, 150) + '...';
                }
            }

            contentEl.find('img').each((i, el) => {
                let src = $(el).attr('src');
                if (src) {
                    src = urlParser.resolve(url, src);
                    data.images.push(src);
                }
            });
        }

        return data;
    }
};

module.exports = XinhuaCrawler;
