import * as pkg from '../package.json';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { AppConfigService } from './configs/config.service';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { ExceptionInterceptor } from './common/interceptors/exception.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const appConfigService = app.get(AppConfigService);

  const { BASE_URL, PORT, GLOBAL_PREFIX } = appConfigService?.ENV_CONFIG;

  app.setGlobalPrefix(GLOBAL_PREFIX);

  // Global interceptors
  app.useGlobalInterceptors(
    new ResponseInterceptor(),
    new ExceptionInterceptor(),
  );

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      forbidNonWhitelisted: true,
    }),
  );

  // CORS configuration
  app.enableCors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Swagger configuration
  const config = new DocumentBuilder()
    .setTitle(`${pkg.name} APIs`)
    .setDescription(`${pkg.name} Backend APIs - Local AI Knowledge Assistant`)
    .setVersion(`${pkg.version}`)
    .addTag('Documents', 'Document management endpoints')
    .addTag('Ingestion', 'Document ingestion and embedding generation')
    .addTag('RAG', 'Retrieval Augmented Generation query endpoints')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(appConfigService.ENV_CONFIG.PORT, () => {
    Logger.log(`Listening at ${BASE_URL}:${PORT}/${GLOBAL_PREFIX}`);
    Logger.log(`Swagger docs available at ${BASE_URL}:${PORT}/api`);
  });
}
bootstrap();
