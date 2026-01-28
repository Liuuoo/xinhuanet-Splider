# Spilder - 内容爬虫服务 (Content Crawler Service)

这是一个基于 Node.js 的模块化爬虫服务，旨在为其他项目提供标准化的内容抓取接口。目前主要支持 **新华网 (Xinhuanet)** 的内容抓取。

## 核心功能
- **REST API**: 提供标准 HTTP 接口，易于集成。
- **板块支持**: 支持抓取特定板块（如科技、体育、财经等）的最新列表。
- **智能处理**: 自动处理字符编码 (GBK/UTF-8) 和多套 DOM 模板。
- **内容增强**: 自动生成内容摘要，支持关键词和长度筛选。
- **后台运行**: 使用 PM2 进行进程管理，稳定可靠。

## 快速开始

### 1. 安装依赖
```bash
npm install
npm install -g pm2
```

### 2. 启动服务 (后台模式)
```bash
pm2 start src/server.js --name spilder-api
```
服务默认运行在 `http://localhost:3333`。

## API 使用说明

详细接口文档请参考: [API 规则文档 (中文)](doc/api_rules.md)

### 1. 爬取单篇文章
**接口**: `POST /api/crawl`
**参数**: `{ "url": "..." }`

### 2. 获取板块列表
**接口**: `POST /api/list`
**参数**: `{ "section": "tech", "limit": 10 }`

## 如何在你的项目中调用

由于本服务暴露的是标准 HTTP 接口，你可以使用任何编程语言调用。

### Python 示例
```python
import requests

# 1. 获取科技新闻列表
list_res = requests.post("http://localhost:3333/api/list", json={
    "section": "tech",
    "limit": 5
})
articles = list_res.json()['data']

for article in articles:
    print(f"Found: {article['title']}")
    # 2. 进一步爬取详情
    detail_res = requests.post("http://localhost:3333/api/crawl", json={
        "url": article['url']
    })
    content = detail_res.json()['data']
    print(f"Summary: {content['summary']}")
```

### Java (Spring Boot / RestTemplate) 示例
```java
String url = "http://localhost:3333/api/crawl";
HttpHeaders headers = new HttpHeaders();
headers.setContentType(MediaType.APPLICATION_JSON);

JSONObject request = new JSONObject();
request.put("url", "http://www.news.cn/...");

HttpEntity<String> entity = new HttpEntity<>(request.toString(), headers);
ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);
```

### Node.js (Axios) 示例
```javascript
const axios = require('axios');

async function getNews() {
    const res = await axios.post('http://localhost:3000/api/list', {
        section: 'sports'
    });
    console.log(res.data);
}
```

## 测试

项目内置了以下测试脚本，可直接运行验证：
- **基础功能**: `node test_crawl.js`
- **筛选功能**: `node test_filter.js`
- **列表与摘要**: `node test_advanced.js`

## 部署与维护
查看 [部署文档](doc/deployment.md) 了解如何管理后台进程。
