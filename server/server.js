require('dotenv').config();

const app = require('./src/app');
const connectDB = require('./src/config/db');

const port = Number(process.env.PORT) || 5000;

async function start() {
  await connectDB();
  app.listen(port, () => {
    console.log(`Placement Portal API listening on port ${port}`);
  });
}

start().catch((error) => {
  console.error('Unable to start server:', error.message);
  process.exit(1);
});
