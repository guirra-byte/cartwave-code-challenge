import { randomUUID } from "node:crypto";
import type { IPaymentProcessorProvider, InitPaymentRequest } from "../../../../core/providers/payments/payment-provider.ts";
import type { IPaymentsRepository } from "../../repository/payments-repository.ts";

export class PaymentInitialization {
  constructor(
    private readonly paymentsRepository: IPaymentsRepository,
    private readonly paymentProcessor: IPaymentProcessorProvider
  ) { }

  async execute(data: InitPaymentRequest): Promise<any> {
    const initPayment = new Promise(async (resolve, reject) => {
      try {
        const tx_id = randomUUID();
        const response = await this.paymentProcessor.initPayment({ tx_id: tx_id, ...data });
        resolve({ tx_id: tx_id, ...response });
      }
      catch (error: unknown) {
        reject(error);
      }
    });

    const payment = await initPayment as { tx_id: string } & InitPaymentRequest;
    await this.paymentsRepository.create({ tx_id: payment.tx_id, ...data });
    return payment;
  }
}