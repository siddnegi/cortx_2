module.exports = {
  apps: [{
    name: 'cortx-dashboard',
    script: '/root/cortx/venv/bin/streamlit',
    args: 'run dashboard.py --server.port=9000 --server.address=0.0.0.0 --server.headless=true',
    cwd: '/root/cortx',
    env: {
      PYTHONUNBUFFERED: '1',
    },
    error_file: '/root/.pm2/logs/cortx-dashboard-error.log',
    out_file: '/root/.pm2/logs/cortx-dashboard-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    autorestart: true,
    max_restarts: 10,
    min_uptime: '10s',
  }]
};
