import { PaymentsRepository } from "../../modules/payments/repository/payments-repository.ts";
import { CheckPaymentStatus } from "../../modules/payments/services/use-case/check-payment-status.ts";
import { PaymentInitialization } from "../../modules/payments/services/use-case/payment-initialization.ts";
import { PaymentProcessorProvider } from "../providers/payments/payment-provider.ts";

export function createContainer() {
  const paymentRepository = new PaymentsRepository();
  const paymentProcessor = new PaymentProcessorProvider();

  const paymentInitializationService = new PaymentInitialization(paymentRepository, paymentProcessor);
  const checkPaymentStatusService = new CheckPaymentStatus(paymentRepository, paymentProcessor);

  return {
    paymentRepository,
    paymentProcessor,
    paymentInitializationService,
    checkPaymentStatusService,
  };
}