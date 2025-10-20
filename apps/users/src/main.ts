import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { SwaggerTheme, SwaggerThemeNameEnum } from 'swagger-themes';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const options = new DocumentBuilder()
    .setTitle('Logging Microservice Swagger')
    .setDescription('User Service API')
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app, options);

  const theme = new SwaggerTheme();
  const theme_options = {
    explorer: true,
    customCss: theme.getBuffer(SwaggerThemeNameEnum.DARK),
  };

  SwaggerModule.setup('api/docs', app, document, theme_options);
  await app.listen(process.env.port ?? 3021);
}
bootstrap();
