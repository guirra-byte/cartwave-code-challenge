import { PaymentInitialization } from "../use-case/payment-initialization.ts";
import type { createContainer } from "../../../../core/containers/index.ts";

export default function makePaymentInitialization(container: ReturnType<typeof createContainer>) {
  return new PaymentInitialization(container.paymentRepository, container.paymentProcessor);
}