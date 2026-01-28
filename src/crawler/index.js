const xinhuaCrawler = require('./sites/xinhuanet');

/**
 * Main Crawler Dispatcher
 * Determines which site-specific crawler to use based on URL
 */
class Crawler {
    constructor() {
        this.sites = [
            xinhuaCrawler
        ];
    }

    /**
     * Dispatch based on domain
     * @param {string} url 
     */
    getHandler(url) {
        for (const site of this.sites) {
            if (site.canHandle(url)) {
                return site;
            }
        }
        return null;
    }

    async crawl(url, options = {}) {
        const handler = this.getHandler(url);
        if (!handler) {
            throw new Error('No crawler found for this URL');
        }

        console.log(`[Crawler] Dispatching ${url} to ${handler.name}`);
        let data = await handler.execute(url);

        // --- Generic Filtering Logic ---
        if (options.filters) {
            const { minLength, mustContain, excludeMatches } = options.filters;

            // 1. Min Length Filter
            if (minLength && data.content.length < minLength) {
                return { code: 204, message: 'Content too short', data: null };
            }

            // 2. Keyword Filter
            if (mustContain && Array.isArray(mustContain)) {
                const hasKeyword = mustContain.some(k => data.content.includes(k) || data.title.includes(k));
                if (!hasKeyword) {
                    return { code: 204, message: 'Content does not contain required keywords', data: null };
                }
            }

            // 3. Exclude Patterns (Regex or String)
            if (excludeMatches && Array.isArray(excludeMatches)) {
                for (const pattern of excludeMatches) {
                    if (new RegExp(pattern).test(data.content)) {
                        return { code: 204, message: 'Content matches exclusion pattern', data: null };
                    }
                }
            }
        }

        return data;
    }

    /**
     * Fetch generic list of articles from a known section
     * @param {string} siteName 'xinhuanet' 
     * @param {string} section 'politics', 'sports' etc.
     */
    async fetchList(siteName, section) {
        // Simplified: assume only xinhuanet for now, or find by name in sites list
        // In future: registry by name
        const handler = this.sites.find(s => s.name.toLowerCase().includes('xinhua'));

        if (!handler) throw new Error('Site handler not found');

        const sectionUrl = handler.getSectionUrl(section);
        if (!sectionUrl) {
            throw new Error(`Section '${section}' not supported for this site.`);
        }

        console.log(`[Crawler] Fetching list for section ${section} from ${sectionUrl}`);
        return await handler.fetchList(sectionUrl);
    }
}

module.exports = new Crawler();
