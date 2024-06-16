import { Catch, HttpStatus } from '@nestjs/common';
import { isObject } from '@nestjs/common/utils/shared.utils';
import { MESSAGES } from '@nestjs/core/constants';
import { BaseRpcExceptionFilter, RpcException } from '@nestjs/microservices';
import { Logger } from 'nestjs-pino';
import { throwError } from 'rxjs';
import { QueryFailedError } from 'typeorm';

interface ErrorResponse {
  code: number | any,
  message: string;
  statusCode: number;
  data: any
}

@Catch()
export class AllExceptionsFilter extends BaseRpcExceptionFilter {
  constructor(private readonly logger: Logger) {
    super();
  }

  catch(exception: any) {
    let errorResponse: ErrorResponse;
    errorResponse = { 
      code: exception.code, 
      message: MESSAGES.UNKNOWN_EXCEPTION_MESSAGE, 
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR, 
      data: exception.data 
    };
    if (exception instanceof RpcException) {
      const res = exception.getError();
      if (isObject(res) && res.hasOwnProperty('statusCode')) {
        if (res['statusCode'] !== HttpStatus.INTERNAL_SERVER_ERROR) {
          errorResponse.statusCode = res['statusCode'];
          errorResponse.message = res['message'];
          errorResponse.data = res['data'];
          errorResponse.code = res['code'];
        }
      }
    }
    if (exception instanceof QueryFailedError) {
      errorResponse = this.handleQueryExceptions(exception);
    } 
    if (errorResponse.statusCode === HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(exception);
    }
    return throwError(() => errorResponse);
  }

  private handleQueryExceptions(exception: any): ErrorResponse {
    let message: string = (exception as QueryFailedError).message;
    let errorResponse: ErrorResponse;
    errorResponse = { 
      message: message, 
      statusCode: HttpStatus.UNPROCESSABLE_ENTITY, 
      data: exception, 
      code: 4022 
    };
    this.logger.debug(
      { errorResponse }, 
      'Unprocessable query exception encountered.', 
      'Exceptions Filter'
    );  
    return errorResponse;
  }
}