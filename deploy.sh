#!/bin/bash
# ============================================
# Blog 一键部署脚本 (Ubuntu 20.04/22.04)
# 用法: chmod +x deploy.sh && ./deploy.sh
# ============================================

set -e

# ====== 配置区域（请修改为你的实际值）======
DOMAIN="your-domain.com"
DB_PASSWORD="your_db_password"          # MySQL blog 用户的密码
JWT_SECRET="your_jwt_secret_at_least_32_chars_long"
ADMIN_PASSWORD="admin123"              # 管理员初始密码
SERVER_IP=$(curl -s ifconfig.me)
# ===========================================

BLOG_DIR="/var/www/blog"
COLOR_GREEN="\033[0;32m"
COLOR_YELLOW="\033[1;33m"
COLOR_RED="\033[0;31m"
COLOR_RESET="\033[0m"

log_info()  { echo -e "${COLOR_GREEN}[INFO]${COLOR_RESET} $1"; }
log_warn()  { echo -e "${COLOR_YELLOW}[WARN]${COLOR_RESET} $1"; }
log_error() { echo -e "${COLOR_RED}[ERROR]${COLOR_RESET} $1"; }

# 检查是否为 root
if [ "$EUID" -ne 0 ]; then
    log_error "请用 root 权限运行此脚本"
    exit 1
fi

log_info "服务器 IP: $SERVER_IP"
log_info "域名: $DOMAIN"

# ============================================
# Step 1: 更新系统
# ============================================
log_info "====== Step 1/7: 更新系统 ======"
apt update && apt upgrade -y
apt install -y curl wget git vim unzip software-properties-common

# ============================================
# Step 2: 配置防火墙
# ============================================
log_info "====== Step 2/7: 配置防火墙 ======"
ufw --force enable
ufw allow 22
ufw allow 80
ufw allow 443
log_info "防火墙已开放: SSH(22), HTTP(80), HTTPS(443)"

# ============================================
# Step 3: 安装环境
# ============================================
log_info "====== Step 3/7: 安装 Java / MySQL / Nginx / Node.js ======"

# Java 8
if ! command -v java &> /dev/null; then
    log_info "安装 Java 8..."
    apt install -y openjdk-8-jdk
fi
java -version

# MySQL
if ! command -v mysql &> /dev/null; then
    log_info "安装 MySQL..."
    DEBIAN_FRONTEND=noninteractive apt install -y mysql-server
    systemctl enable mysql
    systemctl start mysql
fi

# Nginx
if ! command -v nginx &> /dev/null; then
    log_info "安装 Nginx..."
    apt install -y nginx
    systemctl enable nginx
fi

# Node.js 18
if ! command -v node &> /dev/null; then
    log_info "安装 Node.js 18..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
    apt install -y nodejs
fi
node -v && npm -v

# Maven
if ! command -v mvn &> /dev/null; then
    log_info "安装 Maven..."
    apt install -y maven
fi

# ============================================
# Step 4: 配置数据库
# ============================================
log_info "====== Step 4/7: 配置数据库 ======"

mysql -u root <<EOSQL
CREATE DATABASE IF NOT EXISTS blog_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
CREATE USER IF NOT EXISTS 'blog'@'localhost' IDENTIFIED BY '${DB_PASSWORD}';
GRANT ALL PRIVILEGES ON blog_db.* TO 'blog'@'localhost';
FLUSH PRIVILEGES;
EOSQL

# ============================================
# Step 5: 部署项目
# ============================================
log_info "====== Step 5/7: 部署项目 ======"

mkdir -p $BLOG_DIR

if [ -d "$BLOG_DIR/.git" ]; then
    log_info "项目已存在，执行 git pull..."
    cd $BLOG_DIR && git pull origin master
else
    log_info "克隆项目..."
    git clone https://github.com/sulghu/my-blog.git $BLOG_DIR
fi

# 创建生产环境配置
cat > $BLOG_DIR/server/src/main/resources/application-prod.yml << EOF
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/blog_db?useSSL=false&characterEncoding=UTF-8&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true
    username: blog
    password: ${DB_PASSWORD}
    driver-class-name: com.mysql.cj.jdbc.Driver

logging:
  file:
    name: ./logs/blog.log
  level:
    com.blog: info
    root: warn
EOF

# 导入数据库
log_info "导入数据库表结构和初始数据..."
mysql -u blog -p"${DB_PASSWORD}" blog_db < $BLOG_DIR/server/src/main/resources/db/blog_db.sql


# 构建后端
log_info "构建后端 JAR..."
cd $BLOG_DIR/server
mvn clean package -DskipTests -q
mkdir -p $BLOG_DIR/server/uploads

# 构建前端
log_info "构建前台..."
cd $BLOG_DIR/app
npm install --silent
npm run build

log_info "构建管理后台..."
cd $BLOG_DIR/admin
npm install --silent
npm run build

# ============================================
# Step 6: 配置 Systemd + Nginx
# ============================================
log_info "====== Step 6/7: 配置服务 ======"

# Systemd 服务
cat > /etc/systemd/system/blog.service << EOF
[Unit]
Description=Blog Spring Boot Application
After=network.target mysql.service

[Service]
Type=simple
User=root
WorkingDirectory=$BLOG_DIR/server
Environment="JWT_SECRET=${JWT_SECRET}"
ExecStart=/usr/bin/java -jar $BLOG_DIR/server/target/blog-server-1.0.0.jar --spring.profiles.active=prod
Restart=on-failure
RestartSec=10
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable blog
systemctl restart blog
log_info "后端服务已启动"

# Nginx 配置
rm -f /etc/nginx/sites-enabled/default
cat > /etc/nginx/sites-available/blog << EOF
server {
    listen 80;
    server_name ${DOMAIN};

    # 前台
    location / {
        root $BLOG_DIR/app/dist;
        try_files \$uri \$uri/ /index.html;
    }

    # 管理后台
    location /admin {
        alias $BLOG_DIR/admin/dist;
        try_files \$uri \$uri/ /admin/index.html;
    }

    # API 反向代理
    location /api {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # 上传文件
    location /uploads {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host \$host;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        root $BLOG_DIR/app/dist;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
EOF

ln -sf /etc/nginx/sites-available/blog /etc/nginx/sites-enabled/blog
nginx -t && systemctl reload nginx
log_info "Nginx 已配置"

# ============================================
# Step 7: 完成
# ============================================
log_info "====== Step 7/7: 部署完成! ======"
echo ""
echo "=========================================="
echo "  部署完成!"
echo "=========================================="
echo ""
echo "  前台地址:     http://${DOMAIN}"
echo "  管理后台:     http://${DOMAIN}/admin"
echo "  管理员账号:   admin / ${ADMIN_PASSWORD}"
echo "  API 文档:     http://${DOMAIN}/swagger-ui.html"
echo ""
echo "  后端日志:     journalctl -u blog -f"
echo "  后端重启:     systemctl restart blog"
echo ""
if [ "$DOMAIN" = "your-domain.com" ]; then
    log_warn "请先修改脚本中的 DOMAIN 为你的真实域名!"
    log_warn "修改后重新运行此脚本，或手动配置 Nginx"
fi
log_info "如需 HTTPS，运行: certbot --nginx -d ${DOMAIN}"
