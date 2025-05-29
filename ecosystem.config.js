/*
 * Copyright 2024.
 * Company: Traxion Tech Inc.
 * Author: Patrick Doldolea
 * Created: 12/18/24, 7:44 PM
 * Modified: 12/18/24, 7:44 PM
 * Last User: pdoldolea
 */

/*
NOTE: clustering is disabled
*/

const os = require('os');

const cpuCount = os.cpus().length;
const instances = Math.floor(cpuCount / 2) || 1;
const singleNodeInstance = process.env.FORCED_SINGLE_INSTANCE === 'true';

module.exports = {
  apps: [
    {
      name: 'TraxionPay v3 Queue Service',
      namespace: 'traxionpay-v3-queue-service',
      script: 'dist/main.js', // Entry point of your NestJS application
      instances: singleNodeInstance ? 1 : 'max',
      exec_mode: singleNodeInstance ? 'fork' : 'cluster', // cluster only on multiple instance requirements
      watch: false, // Set to true if you want PM2 to watch for file changes (not recommended for production)
      env: {
        NODE_ENV: 'production', // Sets the environment variable
      },
    },
  ],
};