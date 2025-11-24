import type { createContainer } from "../../../../core/containers/index.ts";
import { CheckPaymentStatus } from "../use-case/check-payment-status.ts";

export default function makeCheckPaymentStatus(container: ReturnType<typeof createContainer>) {
  return new CheckPaymentStatus(container.paymentRepository, container.paymentProcessor);
}