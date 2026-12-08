require('dotenv').config();
const app = require('./rest');
const { startGrpcServer } = require('./grpcServer');
const { connectDB } = require('./db');

const portRest = process.env.PORT_REST || 3000;

async function start() {
  await connectDB();

  app.listen(portRest, () => {
    console.log(`Serveur REST lancé sur http://localhost:${portRest}`);
  });

  startGrpcServer();
}

start();