# Blog 部署指南（Ubuntu 服务器）

本文档介绍如何将博客项目部署到 Ubuntu 服务器（20.04/22.04）。

## 目录

- [服务器要求](#服务器要求)
- [购买服务器](#购买服务器)
- [一、服务器初始化](#一服务器初始化)
- [二、安装环境](#二安装环境)
- [三、部署后端](#三部署后端)
- [四、部署前端](#四部署前端)
- [五、配置 Nginx](#五配置-nginx)
- [六、配置 HTTPS](#六配置-https)
- [七、常用运维命令](#七常用运维命令)
- [八、更新部署](#八更新部署)

---

## 服务器要求

| 项目 | 最低配置 | 推荐配置 |
|------|---------|---------|
| CPU | 1 核 | 2 核 |
| 内存 | 1 GB | 2 GB |
| 硬盘 | 20 GB | 40 GB SSD |
| 系统 | Ubuntu 20.04 LTS | Ubuntu 22.04 LTS |
| 带宽 | 1 Mbps | 3-5 Mbps |

推荐选择：**阿里云轻量应用服务器** 或 **腾讯云轻量服务器**，入门款约 ¥50-100/月。

---

## 购买服务器

1. 注册 [阿里云](https://www.aliyun.com/) 或 [腾讯云](https://cloud.tencent.com/)
2. 选择 **轻量应用服务器**
3. 地域选离你最近的（如上海、广州）
4. 系统镜像选 **Ubuntu 22.04 LTS**
5. 购买后在控制台设置 **root 密码**，记录下 **公网 IP**

## 一、服务器初始化

通过 SSH 连接服务器：

```bash
ssh root@你的服务器IP
```

更新系统并安装基础工具：

```bash
apt update && apt upgrade -y
apt install -y curl wget git vim unzip ufw
```

配置防火墙，只开放必要端口：

```bash
ufw allow 22     # SSH
ufw allow 80     # HTTP
ufw allow 443    # HTTPS
ufw enable
```

> ⚠️ 开启防火墙前确保 SSH 端口 22 已放行，否则会断开连接！

---

## 二、安装环境

### 2.1 安装 Java 8

```bash
apt install -y openjdk-8-jdk
java -version    # 确认输出 1.8.x
```

### 2.2 安装 MySQL 8.0

```bash
apt install -y mysql-server
mysql_secure_installation   # 设置 root 密码（记住这个密码）
```

### 2.3 安装 Nginx

```bash
apt install -y nginx
systemctl enable nginx
systemctl start nginx
```

### 2.4 安装 Node.js（仅构建时需要）

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs
node -v   # v18.x
npm -v
```

---

## 三、部署后端

### 3.1 创建数据库

```bash
mysql -u root -p
```

```sql
CREATE DATABASE blog_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
CREATE USER 'blog'@'localhost' IDENTIFIED BY '你的数据库密码';
GRANT ALL PRIVILEGES ON blog_db.* TO 'blog'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 3.2 上传项目到服务器

在本地电脑上执行（用 scp 或 Git）：

```bash
# 方法一：scp 上传
scp -r ./server root@你的服务器IP:/var/www/blog/server

# 方法二：服务器上 git clone（推荐）
ssh root@你的服务器IP
cd /var/www
git clone https://github.com/sulghu/my-blog.git blog
```

### 3.3 配置后端环境

在服务器上执行：

```bash
cd /var/www/blog/server

# 创建生产环境配置
cat > src/main/resources/application-prod.yml << 'EOF'
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/blog_db?useSSL=false&characterEncoding=UTF-8&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true
    username: blog
    password: 你的数据库密码
    driver-class-name: com.mysql.cj.jdbc.Driver

logging:
  file:
    name: ./logs/blog.log
  level:
    com.blog: info
    root: warn
EOF

# 导入数据库表结构
mysql -u blog -p blog_db < src/main/resources/db/schema.sql
mysql -u blog -p blog_db < src/main/resources/db/seed.sql

# 设置 JWT_SECRET 环境变量
echo 'export JWT_SECRET=你的JWT密钥至少32位字符' >> ~/.bashrc
source ~/.bashrc
```

### 3.4 打包并启动

```bash
cd /var/www/blog/server

# Maven 打包（服务器上需要安装 Maven）
apt install -y maven
mvn clean package -DskipTests

# 创建上传目录
mkdir -p uploads
```

### 3.5 配置 Systemd 服务（后台常驻运行）

```bash
cat > /etc/systemd/system/blog.service << 'EOF'
[Unit]
Description=Blog Spring Boot Application
After=network.target mysql.service

[Service]
Type=simple
User=root
WorkingDirectory=/var/www/blog/server
Environment="JWT_SECRET=你的JWT密钥至少32位字符"
ExecStart=/usr/bin/java -jar target/blog-server-1.0.0.jar --spring.profiles.active=prod
Restart=on-failure
RestartSec=10
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable blog
systemctl start blog

# 查看运行状态
systemctl status blog
```

---

## 四、部署前端

在服务器上构建前端：

```bash
cd /var/www/blog/app
npm install
npm run build          # 输出到 app/dist/

cd /var/www/blog/admin
npm install
npm run build          # 输出到 admin/dist/
```

---

## 五、配置 Nginx

### 5.1 创建站点配置

```bash
cat > /etc/nginx/sites-available/blog << 'EOF'
server {
    listen 80;
    server_name your-domain.com;    # 替换为你的域名

    # 前台
    location / {
        root /var/www/blog/app/dist;
        try_files $uri $uri/ /index.html;
    }

    # 管理后台
    location /admin {
        alias /var/www/blog/admin/dist;
        try_files $uri $uri/ /admin/index.html;
    }

    # API 反向代理
    location /api {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 上传文件代理
    location /uploads {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        root /var/www/blog/app/dist;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
EOF
```

### 5.2 启用站点

```bash
# 删除默认站点
rm -f /etc/nginx/sites-enabled/default

# 启用博客站点
ln -s /etc/nginx/sites-available/blog /etc/nginx/sites-enabled/blog

# 检查配置语法
nginx -t

# 重载 Nginx
systemctl reload nginx
```

---

## 六、配置 HTTPS

你有已备案域名，可以用 Let's Encrypt 免费证书：

```bash
# 安装 Certbot
apt install -y certbot python3-certbot-nginx

# 申请证书（自动配置 Nginx）
certbot --nginx -d your-domain.com

# 证书自动续期（Certbot 已自动设置定时任务）
certbot renew --dry-run
```

> 前提：域名已解析到服务器 IP（A 记录）。

---

## 七、常用运维命令

```bash
# 后端服务
systemctl start blog       # 启动
systemctl stop blog        # 停止
systemctl restart blog     # 重启
systemctl status blog      # 状态
journalctl -u blog -f      # 实时查看日志

# Nginx
nginx -t                   # 检查配置
systemctl reload nginx     # 重载配置

# MySQL
systemctl status mysql     # 查看状态
mysql -u blog -p blog_db   # 连接数据库

# 防火墙
ufw status                 # 查看规则
```

---

## 八、更新部署

当有代码更新时，在服务器上执行：

```bash
cd /var/www/blog
git pull origin master

# 重新构建后端
cd server
mvn clean package -DskipTests
systemctl restart blog

# 重新构建前端
cd ../app && npm install && npm run build
cd ../admin && npm install && npm run build
```

也可以使用项目根目录的 `deploy.sh` 一键部署脚本。

---

## 域名解析配置

在你的域名服务商（阿里云/腾讯云）添加 DNS 解析：

| 记录类型 | 主机记录 | 记录值 |
|---------|---------|--------|
| A | @ | 服务器公网 IP |
| A | www | 服务器公网 IP |

解析生效后（通常 10 分钟内），通过 `http://your-domain.com` 访问。
