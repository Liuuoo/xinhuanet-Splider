# 部署文档 (Deployment)

本项目推荐使用 [PM2](https://pm2.keymetrics.io/) 进行进程管理，以实现后台运行和自动重启。

## 1. 安装 PM2
```bash
npm install -g pm2
```

## 2. 启动服务
```bash
pm2 start src/server.js --name spilder-api
```
启动后，服务将在后台运行 (默认端口 3333)。

## 3. 常用管理命令

**查看状态**:
```bash
pm2 list
```

**查看日志**:
```bash
pm2 logs spilder-api
```

**停止服务**:
```bash
pm2 stop spilder-api
```

**重启服务**:
```bash
pm2 restart spilder-api
```

**删除服务**:
```bash
pm2 delete spilder-api
```

## 4. 开机自启
如果需要在服务器重启后自动启动：
```bash
pm2 startup
pm2 save
```
