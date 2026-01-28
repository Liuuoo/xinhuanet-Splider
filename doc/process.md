# Spilder Project Process

## Overview
This project is a modular crawler interface designed to be called by other services. It currently supports traversing **Xinhuanet** articles.

## Architecture

### 1. Request Flow
`Caller` -> `POST /api/crawl (url)` -> `Server (Express)` -> `Crawler Dispatcher` -> `Site Specific Handler` -> `Response`

### 2. Components
- **Server**: Receives API requests, validates input.
- **Dispatcher**: Checks domain patterns to select the correct handler.
- **Site Handlers**: Contains specific logic (selectors, cleaning) for each target site.
- **Fetcher**: Handles HTTP requests, charset decoding (GBK/UTF-8).

## Xinhuanet Implementation
### Analysis
Xinhuanet has multiple templates. We identified common DOM variants:
- **Title**: `.main-title`, `.h-title`, `#title`
- **Content**: `#p-detail`, `.main-aticle`
- **Time**: Parsed from `.h-time`, `.info` using Regex.

### Challenges & Solutions
- **Encoding**: Used `iconv-lite` to handle both UTF-8 and GBK responses (though mainly UTF-8 for main site).
- **Selector Variance**: Implemented a priority list of selectors to handle older/newer article templates.
