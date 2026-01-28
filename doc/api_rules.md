# Spilder API 文档

## 基础 URL
`http://localhost:3333/api`

## 接口列表

### 1. 爬取页面 (Crawl Page)
**POST** `/crawl`

获取并解析指定页面的内容。支持通过参数进行内容筛选。

**请求体 (JSON):**
```json
{
  "url": "https://www.xinhuanet.com/politics/...",  // 必填: 目标 URL
  "options": {
      "filters": {
          "minLength": 100,            // 可选：内容最小长度。低于此长度将不返回数据。
          "mustContain": ["关键词"],    // 可选：必须包含的关键词列表 (任一匹配即可)。
          "excludeMatches": ["广告"]    // 可选：排除匹配列表 (正则/字符串)。若内容包含这些模式，则不返回。
      }
  }
}
```

**响应 (成功):**
```json
{
  "code": 200,
  "message": "Success",
  "data": {
    "title": "文章标题",
    "publish_time": "2024-01-01 12:00:00",
    "source": "来源媒体",
    "summary": "文章摘要...", // NEW: 自动生成的摘要
    "content": "文章正文内容...",
    "url": "https://www.xinhuanet.com/politics/...",
    "images": [
      "https://www.xinhuanet.com/image1.jpg"
    ]
  }
}
```

**响应 (被筛选/过滤):**
```json
{
  "code": 204,
  "message": "Content too short / Content does not contain required keywords",
  "data": null
}
```

**响应 (错误):**
```json
{
  "code": 500,
  "message": "Internal Server Error"
}
```

### 2. 获取板块文章列表 (Get Section List)
**POST** `/list`
获取指定板块的最新文章列表。

**请求体:**
```json
{
  "section": "sports", // 必填: politics, world, fortune, tech, sports, auto
  "limit": 10          // 可选: 返回数量，默认 10
}
```

**响应:**
```json
{
  "code": 200,
  "data": [
    {
      "title": "文章标题",
      "url": "http://...",
      "publish_time": "2024-01-01" // 可能为空
    },
    ...
  ]
}
```

## 支持的网站
1. **新华网 (Xinhuanet)** (`xinhuanet.com`, `news.cn`)

## 错误码
- `400`: 请求参数错误 (如缺少 URL)
- `204`: 请求成功，但内容被筛选条件过滤
- `500`: 服务器内部错误
