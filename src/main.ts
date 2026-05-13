import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common'; // <-- Importa esto
import { AppModule } from './app.module';
import * as admin from 'firebase-admin';
import * as path from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Activa las validaciones globales
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  app.enableCors();

  const serviceAccountPath = path.resolve(__dirname, '..', 'config', 'firebase-adminsdk.json');

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccountPath),
  });
  
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
