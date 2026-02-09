process.env.NODE_ENV = "test";
process.env.PORT = "3000";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test_secret_change_me";

// mettre une base spécifique au test pour ne pas écraser ma base actuelle nommée test
process.env.MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb://root:rootpassword@localhost:27017/rtc_tests?authSource=admin";

process.env.CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";