import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { Response } from 'express';
import { Prisma } from '../prisma/generated/client';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();

    const statusCodeMap: Record<string, number> = { P2025: 404, P2002: 409 };
    const messageMap: Record<number, string> = {
      404: 'Not found',
      409: 'Conflict',
      500: 'Internal server error',
    };

    const statusCode = statusCodeMap[exception.code] ?? 500;
    const message = messageMap[statusCode];

    response.status(statusCode).json({ statusCode, message });
  }
}
