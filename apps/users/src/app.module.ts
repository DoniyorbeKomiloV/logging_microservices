import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './user/user.module';
import * as dotenv from 'dotenv';
import { ClientsModule, Transport } from '@nestjs/microservices';
dotenv.config();

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'postgres',
      database: 'logging',
      autoLoadEntities: true,
      synchronize: true,
    }),
    UserModule,
    ClientsModule.register([
      {
        name: 'LOG_SERVICE',
        transport: Transport.TCP,
        options: {
          host: 'localhost',
          port: 4000, // same as logging microservice
        },
      },
    ]),
  ],
})
export class AppModule {}
