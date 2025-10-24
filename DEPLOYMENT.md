# Deployment Guide

This guide provides detailed instructions for deploying the Career Guidance Web Application to various platforms.

## 🚀 Quick Start Deployment

### Prerequisites
- Node.js (v16 or higher)
- MongoDB database
- Twilio account (for OTP)
- OpenAI API key (for AI chatbot)

## 📋 Pre-Deployment Checklist

### 1. Environment Variables
Ensure all required environment variables are set:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/career-guidance

# JWT Secret (generate a strong secret)
JWT_SECRET=your-super-secret-jwt-key-here

# Twilio Configuration
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=your-twilio-phone-number

# OpenAI API
OPENAI_API_KEY=your-openai-api-key

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Server Configuration
PORT=5000
NODE_ENV=production

# Admin Configuration
ADMIN_EMAIL=admin@careerguidance.com
ADMIN_PASSWORD=admin123
```

### 2. Database Setup
- Set up MongoDB (local or cloud)
- Ensure database is accessible from deployment environment
- Test database connection

### 3. Third-Party Services
- Configure Twilio account and get credentials
- Set up OpenAI API account
- Configure email service (Gmail, SendGrid, etc.)

## 🌐 Platform-Specific Deployment

### Heroku Deployment

#### Step 1: Prepare Application
```bash
# Install Heroku CLI
npm install -g heroku

# Login to Heroku
heroku login
```

#### Step 2: Create Heroku App
```bash
# Create new Heroku app
heroku create your-career-guidance-app

# Add MongoDB addon (if using Heroku's MongoDB)
heroku addons:create mongolab:sandbox
```

#### Step 3: Configure Environment Variables
```bash
# Set all environment variables
heroku config:set JWT_SECRET=your-jwt-secret
heroku config:set TWILIO_ACCOUNT_SID=your-twilio-sid
heroku config:set TWILIO_AUTH_TOKEN=your-twilio-token
heroku config:set TWILIO_PHONE_NUMBER=your-twilio-number
heroku config:set OPENAI_API_KEY=your-openai-key
heroku config:set EMAIL_HOST=smtp.gmail.com
heroku config:set EMAIL_PORT=587
heroku config:set EMAIL_USER=your-email@gmail.com
heroku config:set EMAIL_PASS=your-app-password
heroku config:set NODE_ENV=production
```

#### Step 4: Deploy
```bash
# Add and commit changes
git add .
git commit -m "Deploy to Heroku"

# Deploy to Heroku
git push heroku main

# Open the app
heroku open
```

### DigitalOcean Deployment

#### Step 1: Create Droplet
1. Create a new DigitalOcean droplet
2. Choose Ubuntu 20.04 LTS
3. Select appropriate size (2GB RAM minimum)
4. Add SSH key for secure access

#### Step 2: Server Setup
```bash
# Connect to your droplet
ssh root@your-droplet-ip

# Update system
apt update && apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt-get install -y nodejs

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
apt-get update
apt-get install -y mongodb-org

# Start MongoDB
systemctl start mongod
systemctl enable mongod

# Install PM2 for process management
npm install -g pm2
```

#### Step 3: Deploy Application
```bash
# Clone repository
git clone <your-repo-url>
cd career-guidance-app

# Install dependencies
npm install
cd client && npm install && npm run build && cd ..

# Create environment file
nano .env
# Add all environment variables

# Start application with PM2
pm2 start server.js --name career-guidance
pm2 startup
pm2 save
```

#### Step 4: Configure Nginx (Optional)
```bash
# Install Nginx
apt install nginx

# Configure Nginx
nano /etc/nginx/sites-available/career-guidance

# Add configuration:
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Enable site
ln -s /etc/nginx/sites-available/career-guidance /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

### AWS EC2 Deployment

#### Step 1: Launch EC2 Instance
1. Launch EC2 instance (t2.medium or larger)
2. Configure security groups:
   - SSH (22)
   - HTTP (80)
   - HTTPS (443)
   - Custom TCP (5000)

#### Step 2: Connect and Setup
```bash
# Connect to EC2 instance
ssh -i your-key.pem ec2-user@your-ec2-ip

# Update system
sudo yum update -y

# Install Node.js
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 18
nvm use 18

# Install MongoDB
sudo yum install -y mongodb-server
sudo service mongod start
sudo chkconfig mongod on
```

#### Step 3: Deploy Application
```bash
# Clone and setup
git clone <your-repo-url>
cd career-guidance-app
npm install
cd client && npm install && npm run build && cd ..

# Install PM2
sudo npm install -g pm2

# Create environment file
nano .env
# Add all environment variables

# Start application
pm2 start server.js --name career-guidance
pm2 startup
pm2 save
```

### Docker Deployment

#### Step 1: Create Dockerfile
```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY client/package*.json ./client/

# Install dependencies
RUN npm install
RUN cd client && npm install

# Copy source code
COPY . .

# Build client
RUN cd client && npm run build

# Expose port
EXPOSE 5000

# Start application
CMD ["npm", "start"]
```

#### Step 2: Create Docker Compose
```yaml
# docker-compose.yml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - MONGODB_URI=mongodb://mongo:27017/career-guidance
      - JWT_SECRET=your-jwt-secret
      - TWILIO_ACCOUNT_SID=your-twilio-sid
      - TWILIO_AUTH_TOKEN=your-twilio-token
      - TWILIO_PHONE_NUMBER=your-twilio-number
      - OPENAI_API_KEY=your-openai-key
      - NODE_ENV=production
    depends_on:
      - mongo

  mongo:
    image: mongo:6.0
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:
```

#### Step 3: Deploy with Docker
```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 🔧 Production Optimizations

### Performance Optimizations
```bash
# Enable gzip compression
npm install compression

# Use Redis for session storage
npm install redis connect-redis

# Implement caching
npm install node-cache
```

### Security Enhancements
```bash
# Install security packages
npm install helmet cors express-rate-limit

# Configure HTTPS
# Use Let's Encrypt for SSL certificates
```

### Monitoring Setup
```bash
# Install monitoring tools
npm install pm2-logrotate
npm install express-status-monitor

# Configure logging
npm install winston
```

## 📊 Health Checks

### Application Health
```bash
# Check if application is running
curl http://localhost:5000/api/health

# Check database connection
curl http://localhost:5000/api/health/db

# Check external services
curl http://localhost:5000/api/health/services
```

### Monitoring Commands
```bash
# PM2 monitoring
pm2 monit

# View logs
pm2 logs career-guidance

# Restart application
pm2 restart career-guidance

# Stop application
pm2 stop career-guidance
```

## 🔄 Backup Procedures

### Database Backup
```bash
# MongoDB backup
mongodump --db career-guidance --out /backup/$(date +%Y%m%d)

# Restore from backup
mongorestore --db career-guidance /backup/20240101/career-guidance
```

### Application Backup
```bash
# Backup application files
tar -czf app-backup-$(date +%Y%m%d).tar.gz /path/to/app

# Backup environment variables
cp .env .env.backup
```

## 🚨 Troubleshooting

### Common Issues

#### 1. Application Won't Start
```bash
# Check logs
pm2 logs career-guidance

# Check environment variables
pm2 env 0

# Restart application
pm2 restart career-guidance
```

#### 2. Database Connection Issues
```bash
# Check MongoDB status
systemctl status mongod

# Check database connection
mongo --eval "db.adminCommand('ismaster')"
```

#### 3. Memory Issues
```bash
# Check memory usage
pm2 monit

# Restart if needed
pm2 restart career-guidance
```

### Log Analysis
```bash
# View application logs
tail -f /var/log/career-guidance/app.log

# View error logs
grep "ERROR" /var/log/career-guidance/app.log

# View access logs
tail -f /var/log/nginx/access.log
```

## 📈 Scaling Considerations

### Horizontal Scaling
- Use load balancers (Nginx, HAProxy)
- Implement session sharing (Redis)
- Database clustering (MongoDB replica sets)

### Vertical Scaling
- Increase server resources
- Optimize database queries
- Implement caching strategies

### CDN Integration
- Use CloudFlare or AWS CloudFront
- Serve static assets from CDN
- Implement caching headers

## 🔐 SSL/HTTPS Setup

### Let's Encrypt (Free SSL)
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### Custom SSL Certificate
```bash
# Install SSL certificate
sudo cp your-cert.crt /etc/ssl/certs/
sudo cp your-key.key /etc/ssl/private/

# Configure Nginx
server {
    listen 443 ssl;
    ssl_certificate /etc/ssl/certs/your-cert.crt;
    ssl_certificate_key /etc/ssl/private/your-key.key;
    # ... rest of configuration
}
```

## 📞 Support

For deployment issues:
1. Check application logs
2. Verify environment variables
3. Test database connectivity
4. Check third-party service status
5. Review security group/firewall settings

---

**Happy Deploying! 🚀**
