module.exports = {
  apps: [
    {
      name: 'fomoa-ai',
      script: 'npm',
      args: 'start',
      cwd: '/opt/fomoa-ai',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
        // Ollama/FOMOA4 API endpoints (via SSH tunnel to L4)
        OLLAMA_HOST: 'http://localhost:21434',
        OLLAMA_VISION_HOST: 'http://localhost:21434',
        FOMOA4_API: 'http://localhost:28100',
        FOMOA4_API_KEY: 'fomoa4_test_apkaoAmclZCxNpO72laHf6Cv_TNFBxRvQltb1CIdHmA',
      },
      error_file: '/opt/fomoa-ai/logs/error.log',
      out_file: '/opt/fomoa-ai/logs/output.log',
      log_file: '/opt/fomoa-ai/logs/combined.log',
      time: true,
    },
    {
      name: 'fomoa-ai-worker',
      script: '/opt/fomoa-ai/worker/ai-generator.js',
      cwd: '/opt/fomoa-ai',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        // Worker Ollama/FOMOA4 API endpoints (via SSH tunnel to L4)
        FOMOA4_API_URL: 'http://localhost:28100',
        FOMOA4_API_KEY: 'fomoa4_test_apkaoAmclZCxNpO72laHf6Cv_TNFBxRvQltb1CIdHmA',
        OLLAMA_URL: 'http://localhost:21434',
      },
      error_file: '/opt/fomoa-ai/logs/worker-error.log',
      out_file: '/opt/fomoa-ai/logs/worker-output.log',
      log_file: '/opt/fomoa-ai/logs/worker-combined.log',
      time: true,
    },
  ],
}
