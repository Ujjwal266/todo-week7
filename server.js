require('dotenv').config();
const app = require('./src/app');
const { connectDB, mongoose } = require('./src/config/db');

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await connectDB();
    console.log(`✔ MongoDB connected (database: ${mongoose.connection.name})`);

    const server = app.listen(PORT, () =>
      console.log(`✔ Server listening on http://localhost:${PORT}`)
    );

    const shutdown = async (signal) => {
      console.log(`\n${signal} received, shutting down...`);
      server.close(async () => {
        await mongoose.connection.close();
        process.exit(0);
      });
    };
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('✖ Unable to start server:', err.message || err.name);
    console.error('  Is MongoDB running, and is MONGODB_URI in .env correct?');
    process.exit(1);
  }
}

start();
