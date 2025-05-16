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

module.exports = {
  apps: [
    {
      name: 'TraxionPay v3 QUEUE Service',
      script: 'dist/main.js', // Entry point of your NestJS application
      instances: 'max', // Use 'max' for clustering, or a specific number,
      exec_mode: 'cluster', // Enables clustering
      watch: false, // Set to true if you want PM2 to watch for file changes (not recommended for production)
      env: {
        NODE_ENV: 'production', // Sets the environment variable
      },
    },
  ],
};