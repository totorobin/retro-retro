import http from 'node:http';
import mongoose from 'mongoose';
import { env } from './config/env';
import { configurePassport } from './config/passport';
import { createApp } from './app';
import { attachSocket } from './socket';

async function main(): Promise<void> {
  await mongoose.connect(env.mongodbUri);
  configurePassport();
  const server = http.createServer(createApp());
  attachSocket(server);
  server.listen(env.port, () => {
    console.log(`API en écoute sur http://localhost:${env.port}`);
  });
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
