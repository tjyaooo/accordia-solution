process.env.NODE_ENV = 'test';
process.env.MONGO_URI = 'mongodb://unused-for-tests';
process.env.JWT_SECRET = 'test-secret-that-is-long-enough';
process.env.JWT_EXPIRES_IN = '1d';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';

