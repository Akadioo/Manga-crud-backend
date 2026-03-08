import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { Logger } from 'nestjs-pino';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { AppTokenGuard } from './security/app-token.guard';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger));

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.setGlobalPrefix('api');

  const helmetOptions =
    process.env.NODE_ENV === 'production'
      ? { contentSecurityPolicy: false }
      : undefined;
  app.use(helmet(helmetOptions));

  const corsEnv = process.env.CORS_ORIGIN || '*';
  const origins =
    corsEnv === '*'
      ? '*'
      : corsEnv
          .split(',')
          .map((o) => o.trim())
          .filter(Boolean);
  app.enableCors({ origin: origins });

  const isDev = process.env.NODE_ENV !== 'production';
  if (isDev) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('API CRUD - MANGA NO STORE')
      .setDescription('API principal del CRUD de MangaNoStore')
      .setVersion('1.0')
      .addBearerAuth(
        { type: 'http', scheme: 'bearer', bearerFormat: 'APPToken' },
        'app-token',
      )
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);

    console.log('Swagger habilitado -> /api/docs');
  } else {
    console.log('Swagger deshabilitado en producción');
  }

  const configService = app.get(ConfigService);
  const appTokenGuard = new AppTokenGuard(configService);
  app.useGlobalGuards(appTokenGuard);

  const port =
    (process.env.PORT && Number(process.env.PORT)) ||
    configService.get<number>('APP_PORT') ||
    3000;

  await app.listen(port, '0.0.0.0');

  console.log(`CRUD ejecutándose en puerto ${port}`);
  if (isDev)
    console.log(`Swagger disponible en http://localhost:${port}/api/docs`);
}

bootstrap();
