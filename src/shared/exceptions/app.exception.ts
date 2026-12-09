import { HttpException, HttpStatus } from '@nestjs/common'

interface AppExceptionOptions {
  message: string | string[];
  errorCode: string;
  statusCode?: HttpStatus;
}

export class AppException extends HttpException {
  public readonly errorCode: string;

  constructor({ message, errorCode, statusCode }: AppExceptionOptions) {
    super(
      {
        message,
        errorCode,
      },
      statusCode ?? HttpStatus.BAD_REQUEST
    )

    this.errorCode = errorCode
  }
}
