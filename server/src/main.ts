import { INestApplication, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { PrismaExceptionFilter } from './utils/exception.filters';

const setupSwagger = (app: INestApplication) => {
  const config = new DocumentBuilder()
    .setTitle('Url shortener')
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'access-token',
    )
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('swagger', app, documentFactory, {
    swaggerOptions: { persistAuthorization: true },
  });
};

const applyBigintJsonSerializationPatch = () => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  (BigInt.prototype as any).toJSON = function () {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    return this.toString();
  };
};

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.use(helmet());
  app.enableCors({
    origin: process.env.APP_URL,
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Telegram-Bot-Api-Secret-Token',
    ],
  });
  app.set('trust proxy', true);
  app.useGlobalPipes(new ValidationPipe({ transform: true }));
  app.useGlobalFilters(new PrismaExceptionFilter());
  app.enableShutdownHooks();

  if (process.env.NODE_ENV === 'development') {
    setupSwagger(app);
  }

  applyBigintJsonSerializationPatch();

  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
