# Deploy Contact Management App on EC2 with MySQL

Complete guide to deploy the full-stack Contact Management application on AWS EC2.

## 📋 Table of Contents
- [Prerequisites](#prerequisites)
- [Step 1: Launch EC2 Instance](#step-1-launch-ec2-instance)
- [Step 2: Connect to EC2](#step-2-connect-to-ec2)
- [Step 3: Install Node.js](#step-3-install-nodejs)
- [Step 4: Install MySQL](#step-4-install-mysql)
- [Step 5: Setup Database](#step-5-setup-database)
- [Step 6: Deploy Backend](#step-6-deploy-backend)
- [Step 7: Deploy Frontend](#step-7-deploy-frontend)
- [Step 8: Configure Nginx](#step-8-configure-nginx)
- [Step 9: SSL Certificate (Optional)](#step-9-ssl-certificate-optional)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

- AWS Account
- Basic knowledge of Linux commands
- Your local machine has the project files

---

## Step 1: Launch EC2 Instance

### 1.1 Create EC2 Instance

1. Go to AWS Console → EC2 Dashboard
2. Click **"Launch Instance"**

**Instance Configuration:**
- **Name**: `contact-app-server`
- **AMI**: Ubuntu Server 22.04 LTS (or Amazon Linux 2023)
- **Instance Type**: `t2.small` (minimum for MySQL) or `t2.micro` for testing
- **Key Pair**: Create/select key pair (save the `.pem` file)

### 1.2 Configure Security Group

Create security group with these inbound rules:

| Type | Port | Source | Description |
|------|------|--------|-------------|
| SSH | 22 | Your IP | SSH access |
| HTTP | 80 | 0.0.0.0/0 | Web traffic |
| HTTPS | 443 | 0.0.0.0/0 | Secure web traffic |
| Custom TCP | 3000 | 0.0.0.0/0 | React dev server |
| Custom TCP | 5000 | 0.0.0.0/0 | Backend API |
| MySQL | 3306 | Your IP | MySQL (if remote access needed) |

**Note**: For production, restrict ports 3000 and 5000 access.

### 1.3 Storage
- Increase storage to **20 GB** (MySQL needs space)

### 1.4 Launch Instance
- Review and launch
- Wait for instance to be in "Running" state

---

## Step 2: Connect to EC2

### 2.1 Get Instance Details
- Copy **Public IPv4 Address** from EC2 dashboard

### 2.2 Connect via SSH

**Windows (Git Bash/WSL):**
```bash
chmod 400 your-key.pem
ssh -i "your-key.pem" ubuntu@your-ec2-public-ip
```

**For Amazon Linux:**
```bash
ssh -i "your-key.pem" ec2-user@your-ec2-public-ip
```

---

## Step 3: Install Node.js

### For Ubuntu:

```bash
# Update system
sudo apt update
sudo apt upgrade -y

# Install Node.js (v18 LTS)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verify installation
node --version
npm --version

# Install PM2 globally (process manager)
sudo npm install -g pm2
```

### For Amazon Linux:

```bash
# Update system
sudo yum update -y

# Install Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# Verify installation
node --version
npm --version

# Install PM2
sudo npm install -g pm2
```

---

## Step 4: Install MySQL

### For Ubuntu:

```bash
# Install MySQL Server
sudo apt install mysql-server -y

# Check MySQL status
sudo systemctl status mysql

# Start MySQL if not running
sudo systemctl start mysql
sudo systemctl enable mysql

# Secure MySQL installation
sudo mysql_secure_installation
```

**During mysql_secure_installation:**
- Set root password: `YourStrongPassword123!`
- Remove anonymous users: **Yes**
- Disallow root login remotely: **Yes** (for security)
- Remove test database: **Yes**
- Reload privilege tables: **Yes**

### For Amazon Linux:

```bash
# Install MySQL
sudo yum install mysql-server -y

# Start MySQL
sudo systemctl start mysqld
sudo systemctl enable mysqld

# Get temporary root password
sudo grep 'temporary password' /var/log/mysqld.log

# Secure installation
sudo mysql_secure_installation
```

### Verify MySQL Installation

```bash
# Check MySQL version
mysql --version

# Test MySQL login
mysql -u root -p
# Enter your password

# If successful, you'll see MySQL prompt:
mysql> exit;
```

---

## Step 5: Setup Database

### 5.1 Login to MySQL

```bash
mysql -u root -p
# Enter your password
```

### 5.2 Create Database and User

```sql
-- Create database
CREATE DATABASE contact_db;

-- Create user for application (IMPORTANT for security)
CREATE USER 'contactapp'@'localhost' IDENTIFIED BY 'YourAppPassword123!';

-- Grant privileges
GRANT ALL PRIVILEGES ON contact_db.* TO 'contactapp'@'localhost';

-- Flush privileges
FLUSH PRIVILEGES;

-- Verify database
SHOW DATABASES;

-- Exit MySQL
EXIT;
```

### 5.3 Test New User

```bash
mysql -u contactapp -p contact_db
# Enter: YourAppPassword123!
```

If successful, exit:
```sql
EXIT;
```

---

## Step 6: Deploy Backend

### 6.1 Create Application Directory

```bash
# Create directory
mkdir -p ~/apps/contact-app
cd ~/apps/contact-app
```

### 6.2 Upload Backend Files

**Option 1: Using SCP (from your local machine)**

```bash
# From your local machine terminal
scp -i "your-key.pem" -r backend/* ubuntu@your-ec2-ip:~/apps/contact-app/
```

**Option 2: Using Git (Recommended)**

```bash
# On EC2 instance
sudo apt install git -y  # Ubuntu
# OR
sudo yum install git -y  # Amazon Linux

# Clone repository
git clone https://github.com/your-username/your-repo.git
cd your-repo/contact-management-app/backend
cp * ~/apps/contact-app/
cd ~/apps/contact-app
```

**Option 3: Manual Creation**

```bash
cd ~/apps/contact-app

# Create server.js
nano server.js
# Paste the backend code and save (Ctrl+X, Y, Enter)

# Create package.json
nano package.json
# Paste the package.json content and save
```

### 6.3 Configure Database Credentials

```bash
nano server.js
```

Update MySQL connection (around line 14):

```javascript
const db = mysql.createConnection({
  host: 'localhost',
  user: 'contactapp',           // Changed from 'root'
  password: 'YourAppPassword123!',  // Your app password
  database: 'contact_db'
});
```

Save and exit (Ctrl+X, Y, Enter)

### 6.4 Install Dependencies

```bash
npm install
```

### 6.5 Test Backend

```bash
# Test run
node server.js
```

If successful, you'll see:
```
Connected to MySQL database
Contacts table ready
Server is running on http://localhost:5000
```

Press Ctrl+C to stop

### 6.6 Run Backend with PM2

```bash
# Start with PM2
pm2 start server.js --name contact-backend

# Check status
pm2 status

# View logs
pm2 logs contact-backend

# Setup auto-restart on reboot
pm2 startup
pm2 save
```

### 6.7 Test Backend API

```bash
# Test from EC2
curl http://localhost:5000/health

# Test from your browser
http://your-ec2-ip:5000/health
```

---

## Step 7: Deploy Frontend

### 7.1 Build Frontend Locally

On your **local machine**:

```bash
cd frontend

# Update API URL in src/App.jsx
# Change: const API_URL = 'http://localhost:5000/api/contacts';
# To: const API_URL = 'http://your-ec2-ip:5000/api/contacts';

# Build
npm install
npm run build
```

This creates a `dist/` folder with production files.

### 7.2 Upload Frontend to EC2

**From local machine:**

```bash
scp -i "your-key.pem" -r dist/* ubuntu@your-ec2-ip:~/apps/contact-app/frontend/
```

**Or create directory and upload manually:**

```bash
# On EC2
mkdir -p ~/apps/contact-app/frontend
```

Then upload `dist` folder contents to this directory.

---

## Step 8: Configure Nginx

### 8.1 Install Nginx

**Ubuntu:**
```bash
sudo apt install nginx -y
```

**Amazon Linux:**
```bash
sudo yum install nginx -y
```

### 8.2 Start Nginx

```bash
sudo systemctl start nginx
sudo systemctl enable nginx
sudo systemctl status nginx
```

### 8.3 Configure Nginx for App

```bash
sudo nano /etc/nginx/sites-available/contact-app
```

**For Ubuntu (sites-available):**

Add this configuration:

```nginx
server {
    listen 80;
    server_name your-ec2-ip;  # Replace with your IP or domain

    # Frontend - Serve React build
    location / {
        root /home/ubuntu/apps/contact-app/frontend;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # Backend API - Proxy to Node.js
    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Health check endpoint
    location /health {
        proxy_pass http://localhost:5000/health;
    }
}
```

### 8.4 Enable Site (Ubuntu)

```bash
# Create symbolic link
sudo ln -s /etc/nginx/sites-available/contact-app /etc/nginx/sites-enabled/

# Remove default site
sudo rm /etc/nginx/sites-enabled/default

# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

### 8.5 For Amazon Linux

```bash
# Edit main nginx.conf
sudo nano /etc/nginx/nginx.conf

# Add the server block inside http { } section
# Then restart
sudo systemctl restart nginx
```

### 8.6 Update Frontend API URL

Since we're using Nginx proxy, update `App.jsx`:

```javascript
// Change to relative URL (Nginx will proxy it)
const API_URL = '/api/contacts';
```

Rebuild and re-upload:

```bash
# On local machine
npm run build
scp -i "your-key.pem" -r dist/* ubuntu@your-ec2-ip:~/apps/contact-app/frontend/
```

### 8.7 Test Application

Open browser: `http://your-ec2-ip`

You should see the Contact Management app!

---

## Step 9: SSL Certificate (Optional)

### 9.1 Get Domain Name
- Register domain or use Route 53
- Point domain to EC2 public IP

### 9.2 Install Certbot

**Ubuntu:**
```bash
sudo apt install certbot python3-certbot-nginx -y
```

**Amazon Linux:**
```bash
sudo yum install certbot python3-certbot-nginx -y
```

### 9.3 Get SSL Certificate

```bash
# Update nginx config with domain name first
sudo nano /etc/nginx/sites-available/contact-app
# Change: server_name your-ec2-ip;
# To: server_name yourdomain.com www.yourdomain.com;

# Get certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Test auto-renewal
sudo certbot renew --dry-run
```

Now access: `https://yourdomain.com`

---

## Troubleshooting

### MySQL Issues

**Can't connect to MySQL:**
```bash
# Check if running
sudo systemctl status mysql

# Start MySQL
sudo systemctl start mysql

# Check error logs
sudo tail -f /var/log/mysql/error.log
```

**Forgot MySQL password:**
```bash
# Reset root password
sudo mysql
ALTER USER 'root'@'localhost' IDENTIFIED BY 'NewPassword123!';
FLUSH PRIVILEGES;
EXIT;
```

**Permission denied:**
```bash
# Grant permissions again
mysql -u root -p
GRANT ALL PRIVILEGES ON contact_db.* TO 'contactapp'@'localhost';
FLUSH PRIVILEGES;
```

### Backend Issues

**Backend not starting:**
```bash
# Check PM2 logs
pm2 logs contact-backend

# Check if port 5000 is in use
sudo lsof -i :5000

# Restart backend
pm2 restart contact-backend
```

**Database connection error:**
- Verify MySQL credentials in `server.js`
- Check MySQL is running
- Test MySQL login manually

### Frontend Issues

**Page not loading:**
```bash
# Check Nginx status
sudo systemctl status nginx

# Check Nginx error logs
sudo tail -f /var/log/nginx/error.log

# Test Nginx config
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

**API calls failing:**
- Check API_URL in `App.jsx`
- Verify backend is running: `pm2 status`
- Check browser console for CORS errors
- Test API directly: `curl http://localhost:5000/api/contacts`

### Security Group Issues

**Can't access from browser:**
- Verify Security Group allows HTTP (80) and custom ports
- Check inbound rules include 0.0.0.0/0 for web traffic

### PM2 Issues

```bash
# View all processes
pm2 list

# Delete process
pm2 delete contact-backend

# Restart all
pm2 restart all

# View detailed logs
pm2 logs --lines 100
```

---

## Useful MySQL Commands

```sql
-- Show all databases
SHOW DATABASES;

-- Use database
USE contact_db;

-- Show tables
SHOW TABLES;

-- View contacts
SELECT * FROM contacts;

-- Count contacts
SELECT COUNT(*) FROM contacts;

-- Delete all contacts
DELETE FROM contacts;

-- Drop table
DROP TABLE contacts;

-- Show users
SELECT user, host FROM mysql.user;
```

---

## Backup and Restore

### Backup Database

```bash
# Backup
mysqldump -u contactapp -p contact_db > contact_backup.sql

# Backup with timestamp
mysqldump -u contactapp -p contact_db > contact_backup_$(date +%Y%m%d).sql
```

### Restore Database

```bash
mysql -u contactapp -p contact_db < contact_backup.sql
```

---

## Performance Optimization

### MySQL Optimization

```bash
sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf
```

Add:
```ini
[mysqld]
max_connections = 100
innodb_buffer_pool_size = 256M
```

Restart MySQL:
```bash
sudo systemctl restart mysql
```

### Nginx Optimization

Enable gzip compression:
```bash
sudo nano /etc/nginx/nginx.conf
```

Add inside `http` block:
```nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript;
```

---

## Monitoring

### Setup CloudWatch

```bash
# Install CloudWatch agent
wget https://s3.amazonaws.com/amazoncloudwatch-agent/ubuntu/amd64/latest/amazon-cloudwatch-agent.deb
sudo dpkg -i -E ./amazon-cloudwatch-agent.deb
```

### Monitor with PM2

```bash
# Monitor in real-time
pm2 monit

# Web dashboard
pm2 install pm2-server-monit
```

---

## Cost Optimization

1. **Stop instance when not in use**
2. **Use t2.micro for testing** (free tier)
3. **Use t2.small for production** (MySQL needs memory)
4. **Set up billing alerts** in AWS
5. **Use Elastic IP** only if needed (charged when not attached)

---

## Security Best Practices

1. ✅ **Never expose MySQL port 3306** publicly
2. ✅ **Use separate database user** (not root)
3. ✅ **Use strong passwords**
4. ✅ **Keep system updated**: `sudo apt update && sudo apt upgrade`
5. ✅ **Use HTTPS** with SSL certificate
6. ✅ **Restrict SSH** to your IP only
7. ✅ **Use environment variables** for secrets
8. ✅ **Regular backups** of database
9. ✅ **Enable firewall**: `sudo ufw enable`
10. ✅ **Monitor logs** regularly

---

## Next Steps

- [ ] Add authentication (JWT)
- [ ] Implement input validation
- [ ] Add pagination for contacts
- [ ] Setup automated backups
- [ ] Configure CI/CD pipeline
- [ ] Add monitoring and alerting
- [ ] Setup load balancing for scalability
- [ ] Implement rate limiting
- [ ] Add search functionality
- [ ] Create API documentation

---

## Summary

You've successfully deployed a full-stack Contact Management application on EC2 with:
- ✅ MySQL database
- ✅ Node.js/Express backend with PM2
- ✅ React frontend served by Nginx
- ✅ Reverse proxy configuration
- ✅ Production-ready setup

**Access your app**: `http://your-ec2-public-ip`

**Application Architecture:**
```
User Browser
    ↓
Nginx (Port 80)
    ↓
├── Static Files → React App
└── /api/* → Backend (Port 5000)
              ↓
           MySQL (Port 3306)
```

Congratulations! 🎉
