export default () => ({
  queue: {
    host: process.env.SERVICE_QUEUE_HOST || 'localhost',
    port: process.env.SERVICE_QUEUE_PORT || 5020,
  },
  redis: {
    host: process.env.REDIS_HOST || '127.0.0.1', // 172.22.109.71
    port: process.env.REDIS_PORT || 6379,
  },
  rabbit: {
    host: process.env.RABBIT_HOST || 'localhost',
    port: parseInt(process.env.RABBIT_HOST || "5008", 10)
  },
  twilio: {
    accountsid: process.env.TWILIO_ACCOUNT_SID,
    authtoken: process.env.TWILIO_AUTH_TOKEN,
  },
  app: {
    accessToken: {
      secret: process.env.JWT_ACCESS_TOKEN_SECRET || 'jwtaccesstokensecretkey',
      expiry: process.env.JWT_ACCESS_TOKEN_EXPIRATION_TIME || 3600, /* default to 1 hour */
    },
    refreshToken: {
      secret: process.env.JWT_REFRESH_TOKEN_SECRET || 'jwtrefreshtokensecretkey',
      expiry: process.env.JWT_REFRESH_TOKEN_EXPIRATION_TIME || 1209600, /* default to 14 days */
    },
    corsOrigins: process.env.CORS_ALLOWED_ORIGINS || 'http://traxionpay.local',
  }
});