import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { HttpStatus, ValidationPipe } from '@nestjs/common';
import { AppException } from './shared/exceptions/app.exception.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,

      exceptionFactory: (errors) => {
      const messages = errors.flatMap((error) =>
        Object.values(error.constraints ?? {}),
      );

      return new AppException({
        message: messages,
        errorCode: 'VALIDATION_ERROR',
        statusCode: HttpStatus.BAD_REQUEST,
      });
    },
    })
  );

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
