module.exports = {
  apps: [{
    name: 'cortx-backend',
    script: 'backend_complete.py',
    interpreter: '/root/cortx/venv/bin/python3',
    cwd: '/root/cortx',
    env: {
      PYTHONUNBUFFERED: '1',
    },
    env_file: '/root/cortx/.env',
    error_file: '/root/.pm2/logs/cortx-backend-error.log',
    out_file: '/root/.pm2/logs/cortx-backend-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
  }]
};
