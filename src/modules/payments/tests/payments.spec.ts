import { beforeEach, afterEach, describe, expect, it } from "vitest";
import makePaymentInitialization from "../services/factory/make-payment-initialization.ts";
import { config } from "dotenv";
import { PaymentProcessorProvider } from "../../../core/providers/payments/payment-provider.ts";
import { PaymentInitialization } from "../services/use-case/payment-initialization.ts";
import nock from "nock";
import { CheckPaymentStatus } from "../services/use-case/check-payment-status.ts";
import { PaymentsRepository } from "../repository/payments-repository.ts";
import { createContainer } from "../../../core/containers/index.ts";

config();

describe("[UNIT] Payment Services Tests", () => {
  const paymentProcessorUrl = process.env.PAYMENT_PROCESSOR_URL || "http://external.provider.com";

  describe("PaymentInitialization Service", () => {
    it("should initialize a payment using factory", async () => {
      nock(paymentProcessorUrl)
        .post("/init-payment")
        .reply(200, { id: crypto.randomUUID(), status: "pending" });

      const container = createContainer();
      const paymentInitialization = makePaymentInitialization(container);
      const payment = await paymentInitialization
        .execute({ amount: 100, currency: "USD", method: "credit_card", product_id: "123" });

      expect(payment).toBeDefined();
      expect(payment).toHaveProperty("id");
      expect(payment).toHaveProperty("status");
    });

    describe("Payment Processor Provider Integration", () => {
      let paymentProcessorProvider: PaymentProcessorProvider;
      let paymentsRepository: PaymentsRepository;

      beforeEach(() => {
        nock.cleanAll();
        if (!nock.isActive()) {
          nock.activate();
        }

        nock.disableNetConnect();
        paymentProcessorProvider = new PaymentProcessorProvider();
        paymentsRepository = new PaymentsRepository();
      });

      afterEach(() => {
        nock.cleanAll();
        nock.enableNetConnect();
      });

      it("[SUCCESS]:[200] - should initialize a payment successfully", async () => {
        nock(paymentProcessorUrl)
          .post("/init-payment")
          .reply(200, { id: crypto.randomUUID(), status: "pending" });

        const initPaymentService = new PaymentInitialization(paymentsRepository, paymentProcessorProvider);
        const payment = await initPaymentService.execute({ amount: 100, currency: "USD", method: "credit_card", product_id: "123" });

        expect(payment).toHaveProperty("id");
        expect(payment).toHaveProperty("status");
      });

      it("[ERROR]:[500] - should throw error when payment processor returns 500", async () => {
        nock(paymentProcessorUrl)
          .post("/init-payment")
          .reply(500, { error: "Request failed with status code 500" });

        const initPaymentService = new PaymentInitialization(paymentsRepository, paymentProcessorProvider);

        await expect(
          initPaymentService.execute({ amount: 100, currency: "USD", method: "credit_card", product_id: "123" })
        ).rejects.toThrow("Request failed with status code 500");
      });
    });
  });

  describe("CheckPaymentStatus Service", () => {
    const paymentProcessorUrl = process.env.PAYMENT_PROCESSOR_URL || "http://external.provider.com";
    let paymentProcessorProvider: PaymentProcessorProvider;
    let paymentsRepository: PaymentsRepository;

    beforeEach(() => {
      nock.cleanAll();
      if (!nock.isActive()) {
        nock.activate();
      }

      nock.disableNetConnect();
      paymentProcessorProvider = new PaymentProcessorProvider();
      paymentsRepository = new PaymentsRepository();
    });

    afterEach(() => {
      nock.cleanAll();
      nock.enableNetConnect();
    });

    it("[SUCCESS]:[200] - should check the status of a payment", async () => {
      const paymentId = "123";

      await paymentsRepository.create({
        tx_id: paymentId,
        status: "pending",
        amount: 100,
        currency: "USD",
        method: "credit_card",
        product_id: "123"
      } as any);

      nock(paymentProcessorUrl)
        .get(`/list-payment/${paymentId}`)
        .reply(200, { id: paymentId, status: "completed" });

      const checkPaymentStatusService = new CheckPaymentStatus(paymentsRepository, paymentProcessorProvider);
      const payment = await checkPaymentStatusService.execute(paymentId);

      expect(payment).toHaveProperty("id");
      expect(payment).toHaveProperty("status");
      expect(payment.id).toBe(paymentId);
      expect(payment.status).toBe("completed");
    });

    it("[ERROR]:[500] - should throw error when payment processor returns 500", async () => {
      const txId = "tx-123";
      
      await paymentsRepository.create({
        tx_id: txId,
        status: "pending",
        amount: 100,
        currency: "USD",
        method: "credit_card",
        product_id: "123"
      } as any);

      nock(paymentProcessorUrl)
        .get(`/list-payment/${txId}`)
        .reply(500, { error: "Internal server error" });

      const checkPaymentStatusService = new CheckPaymentStatus(paymentsRepository, paymentProcessorProvider);
      await expect(checkPaymentStatusService.execute(txId))
        .rejects
        .toThrow("Request failed with status code 500");
    });

    it("[ERROR]:[404] - should throw error when payment processor returns 404", async () => {
      const txId = "tx-123";
      
      await paymentsRepository.create({
        tx_id: txId,
        status: "pending",
        amount: 100,
        currency: "USD",
        method: "credit_card",
        product_id: "123"
      } as any);

      nock(paymentProcessorUrl)
        .get(`/list-payment/${txId}`)
        .reply(404, { error: "Payment not found" });

      const checkPaymentStatusService = new CheckPaymentStatus(paymentsRepository, paymentProcessorProvider);
      await expect(checkPaymentStatusService.execute(txId))
        .rejects
        .toThrow("Request failed with status code 404");
    });
  });
});