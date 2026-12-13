import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import { Response } from "express";

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const payload = exception.getResponse();
      const raw =
        typeof payload === "string"
          ? payload
          : (payload as { message?: string | string[]; error?: string }).message ||
            (payload as { error?: string }).error ||
            exception.message;
      const error = Array.isArray(raw) ? raw[0] : raw;
      return res.status(status).json({ error });
    }
    console.error(exception);
    return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      error: "Something went aatrangi on the server"
    });
  }
}
