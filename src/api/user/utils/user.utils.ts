import {
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';

export function handleError(
  error: any,
  logger?: Logger,
  notFoundMessage = 'Recurso no encontrado',
  internalMessage = 'Error consultando la base de datos',
): never {
  const debugError = {
    message: error?.message,
    detail: error?.detail,
    code: error?.code,
    constraint: error?.constraint,
    table: error?.table,
    query: error?.query,
    stack: error?.stack,
  };

  if (logger) {
    logger.error('Error REAL capturado:', debugError);
  } else {
    console.error('Error REAL capturado (sin logger):', debugError);
  }

  if (error instanceof NotFoundException)
    throw new NotFoundException(notFoundMessage);

  if (error instanceof BadRequestException) throw error;

  throw new InternalServerErrorException(
    `${internalMessage}: ${error?.message || 'Error desconocido'}`,
  );
}
