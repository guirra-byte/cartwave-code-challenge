import { AppError } from "../../../core/errors/app-errors.ts";

export class PaymentNotFoundError extends AppError {
  constructor(message: string) {
    super(message, 404);
  }
}
