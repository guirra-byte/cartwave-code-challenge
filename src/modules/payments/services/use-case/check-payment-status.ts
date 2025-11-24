import type { IPaymentProcessorProvider } from "../../../../core/providers/payments/payment-provider.ts";
import { PaymentNotFoundError } from "../../errors/index.ts";
import type { IPaymentsRepository } from "../../repository/payments-repository.ts";

export class CheckPaymentStatus {
  constructor(
    private readonly paymentsRepository: IPaymentsRepository,
    private readonly paymentProcessor: IPaymentProcessorProvider
  ) { }

  async execute(paymentId: string): Promise<any> {
    let payment = await this.paymentsRepository.findById(paymentId);
    if (!payment) {
      throw new PaymentNotFoundError("Payment not found");
    }

    const statusSynchronized = await this.paymentProcessor.checkStatus(payment.tx_id);
    if (statusSynchronized.status !== payment.status) {
      payment = await this.paymentsRepository
        .updateStatus(payment.tx_id, statusSynchronized.status);
    }

    return {
      id: payment.tx_id,
      status: payment.status,
    };
  }
}