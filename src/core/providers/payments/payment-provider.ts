import axios from "axios";
import { config } from "dotenv";

config();

export interface InitPaymentRequest {
  amount: number;
  currency: string;
  method: string;
  product_id: string;
}

export interface IPaymentProcessorProvider {
  initPayment(data: { tx_id: string } & InitPaymentRequest): Promise<any>;
  checkStatus(paymentId: string): Promise<any>;
}

class PaymentProcessorProvider implements IPaymentProcessorProvider {
  private baseUrl: string;
  constructor() {
    this.baseUrl = process.env.PAYMENT_PROCESSOR_URL || "http://external.provider.com";
  }

  async initPayment(data: { tx_id: string } & InitPaymentRequest): Promise<any> {
    const request = await axios.post(`${this.baseUrl}/init-payment`, data);
    return request.data;
  }

  async checkStatus(_paymentId: string): Promise<any> {
    const request = await axios.get(`${this.baseUrl}/list-payment/${_paymentId}`);
    return request.data;
  }
}

export { PaymentProcessorProvider };