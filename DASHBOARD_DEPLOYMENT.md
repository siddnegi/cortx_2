# Cortx AI Dashboard - Production Deployment

## Prerequisites

Ensure you have PM2 installed on your server:
```bash
npm install -g pm2
```

## Deployment Steps

### 1. Install Dependencies
On your production server, navigate to the project directory and install Streamlit:

```bash
cd /root/cortx
source venv/bin/activate
pip install streamlit==1.40.2 plotly==5.24.1
```

### 2. Start Dashboard with PM2

The dashboard has its own separate PM2 config file for safe independent management:

```bash
# Start dashboard
pm2 start dashboard.config.js

# Or restart if already running
pm2 restart dashboard.config.js
```

**Note**: Backend runs separately with `ecosystem.config.js` to avoid accidental restarts:
```bash
# Backend is managed independently
pm2 start ecosystem.config.js  # or pm2 restart ecosystem.config.js
```

This separation ensures:
- **cortx-backend** (port 8000) - managed by `ecosystem.config.js`
- **cortx-dashboard** (port 9000) - managed by `dashboard.config.js`

### 3. Configure Firewall

Ensure port 9000 is open in your firewall:

```bash
# For UFW (Ubuntu)
sudo ufw allow 9000/tcp

# For firewalld (CentOS/RHEL)
sudo firewall-cmd --permanent --add-port=9000/tcp
sudo firewall-cmd --reload
```

### 4. Access the Dashboard

The dashboard will be accessible at:
```
http://<your-server-ip>:9000
```

For example:
- `http://192.168.1.100:9000`
- `http://your-domain.com:9000`

## PM2 Management Commands

```bash
# View all processes
pm2 list

# View logs
pm2 logs cortx-dashboard

# View real-time logs
pm2 logs cortx-dashboard --lines 100

# Restart dashboard only
pm2 restart cortx-dashboard

# Stop dashboard
pm2 stop cortx-dashboard

# Delete dashboard from PM2
pm2 delete cortx-dashboard

# Save PM2 configuration (auto-restart on reboot)
pm2 save
pm2 startup
```

## Important Configuration

The dashboard is configured with:
- **Port**: 9000
- **Address**: 0.0.0.0 (accessible from any IP)
- **Headless mode**: true (no browser auto-open)
- **Logs**: `/root/.pm2/logs/cortx-dashboard-*.log`

## Troubleshooting

### Dashboard not accessible externally
1. Check if Streamlit is running: `pm2 list`
2. Check logs: `pm2 logs cortx-dashboard`
3. Verify firewall: `sudo ufw status` or `sudo firewall-cmd --list-all`
4. Test locally: `curl http://localhost:9000`

### Database connection errors
- Ensure `cortx_ai.db` exists in `/root/cortx/`
- Check file permissions: `ls -l cortx_ai.db`

### High memory usage
Streamlit can use significant memory. Monitor with:
```bash
pm2 monit
```

Consider adding memory limits in ecosystem.config.js:
```javascript
max_memory_restart: '500M',
```

## Security Recommendations

For production, consider:

1. **Use a reverse proxy (nginx)**:
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location /dashboard/ {
        proxy_pass http://localhost:9000/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
}
```

2. **Add authentication** (Streamlit Community Cloud or nginx basic auth)

3. **Use HTTPS** with Let's Encrypt/Certbot

4. **Restrict access by IP** in nginx or firewall
