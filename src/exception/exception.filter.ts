import { Catch, HttpStatus } from '@nestjs/common';
import { isObject } from '@nestjs/common/utils/shared.utils';
import { MESSAGES } from '@nestjs/core/constants';
import { BaseRpcExceptionFilter, RpcException } from '@nestjs/microservices';
import { Logger } from 'nestjs-pino';
import { throwError } from 'rxjs';

@Catch()
export class AllExceptionsFilter extends BaseRpcExceptionFilter {
  constructor(private readonly logger: Logger) {
    super();
  }

  catch(exception: any) {
    const error = {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: MESSAGES.UNKNOWN_EXCEPTION_MESSAGE,
    };

    if (exception instanceof RpcException) {
      const res = exception.getError();
      if (isObject(res) && res.hasOwnProperty('statusCode')) {
        if (res['statusCode'] !== HttpStatus.INTERNAL_SERVER_ERROR) {
          error.statusCode = res['statusCode'];
          error.message = res['message'];
          error['data'] = res['data'];
        }
      }
    }

    if (error.statusCode === HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(exception);
    }

    return throwError(() => error);
  }
}

/*
import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { Logger } from 'nestjs-pino';
import { throwError } from 'rxjs';
import { QueryFailedError } from 'typeorm';

interface ErrorResponse {
  message: string;
  status: number;
}

enum SqlErrorCode {
  UniqueViolation = '23505',
  CheckViolation = '23514',
  NotNullViolation = '23502',
  ForeignKeyViolation = '23503',
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: Logger) {}

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    const status = exception.getStatus() ?? '';

    let errorResponse: ErrorResponse;
    const message = exception?.response?.message || exception.message;

    if (exception instanceof QueryFailedError) {
      errorResponse = this.handleQueryExceptions(exception);
    }else {
      errorResponse = { message: message, status: HttpStatus.INTERNAL_SERVER_ERROR };
    }

    if (errorResponse.status === HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(exception);
    }

    //return throwError(() => exception);

    response.status(errorResponse.status).json({
      statusCode: errorResponse.status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: errorResponse.message,
    }); 
  }

  private handleQueryExceptions(exception: any): ErrorResponse {
    const status = HttpStatus.UNPROCESSABLE_ENTITY;
    const code = (exception as any).code;
    let message: string = (exception as QueryFailedError).message;
    this.logger.debug(code);  
    this.logger.debug(message);
    switch (code) {
      case SqlErrorCode.UniqueViolation:
        message = 'Already exists!';
        break;
      case SqlErrorCode.NotNullViolation: {
        const column = (exception as QueryFailedError).driverError.name;
        message = `${column.replace(/_/g, ' ')} is empty`;
        break;
      }
    }

    return {
      message,
      status,
    };
  }
}
*/