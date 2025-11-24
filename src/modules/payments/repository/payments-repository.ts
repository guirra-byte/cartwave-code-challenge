import type { InitPaymentRequest } from "../../../core/providers/payments/payment-provider.ts";

export interface IPaymentsRepository {
  create(payment: { tx_id: string } & InitPaymentRequest): Promise<any>;
  findById(id: string): Promise<any | null>;
  updateStatus(tx_id: string, status: string): Promise<any | null>;
}

export class PaymentsRepository implements IPaymentsRepository {
  private static paymentsStore: Map<string, any> = new Map();
  async create(payment: { tx_id: string } & InitPaymentRequest): Promise<any> {
    PaymentsRepository.paymentsStore.set(payment.tx_id, payment);
    if ('id' in payment && typeof payment.id === 'string' && payment.id) {
      PaymentsRepository.paymentsStore.set(payment.id, payment);
    }
    
    return payment;
  }

  async findById(id: string): Promise<any | null> {
    const getPayment = PaymentsRepository.paymentsStore.get(id);
    return getPayment || null;
  }

  async updateStatus(tx_id: string, status: string): Promise<any | null> {
    const getPayment = PaymentsRepository.paymentsStore.get(tx_id);
    if (!getPayment) {
      return null;
    }

    const updatedPayment = { ...getPayment, status };
    PaymentsRepository.paymentsStore.set(tx_id, updatedPayment);
    if ('id' in updatedPayment && typeof updatedPayment.id === 'string' && updatedPayment.id) {
      PaymentsRepository.paymentsStore.set(updatedPayment.id, updatedPayment);
    }
    return updatedPayment;
  }
}

export const paymentsRepository = new PaymentsRepository();