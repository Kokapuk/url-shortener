import { INestApplication, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import {
  ExpressAdapter,
  NestExpressApplication,
} from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import express, { Request, Response } from 'express';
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

const expressApp = express();
let appInitialized: Promise<NestExpressApplication> | null = null;

async function createApp() {
  const app = await NestFactory.create<NestExpressApplication>(
    AppModule,
    new ExpressAdapter(expressApp),
  );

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

  await app.init();
  return app;
}

if (!process.env.VERCEL) {
  void createApp().then((app) => app.listen(process.env.PORT ?? 3000));
}

export default async function handler(req: Request, res: Response) {
  if (!appInitialized) {
    appInitialized = createApp();
  }
  await appInitialized;
  expressApp(req, res);
}
