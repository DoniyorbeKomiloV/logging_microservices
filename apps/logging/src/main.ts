import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  // Create regular HTTP app (for /logs endpoints)
  const app = await NestFactory.create(AppModule);

  // Attach microservice listener (for other services)
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.TCP,
    options: {
      host: '0.0.0.0',
      port: 4000,
    },
  });

  await app.startAllMicroservices();
  await app.listen(4001);

  console.log('🚀 Log service HTTP running on port 4001');
  console.log('📡 Log service microservice running on port 4000');
}
bootstrap();
