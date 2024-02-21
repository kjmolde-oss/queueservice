export default () => ({
  queue: {
    host: process.env.SERVICE_QUEUE_HOST || 'localhost',
    port: process.env.SERVICE_QUEUE_PORT || 5020,
  },
  redis: {
    host: process.env.REDIS_HOST || '127.0.0.1', // 172.22.109.71
    port: process.env.REDIS_PORT || 6379,
  }
});