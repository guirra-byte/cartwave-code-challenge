import { beforeEach, afterEach, describe, expect, it } from "vitest";
import { config } from "dotenv";
import nock from "nock";
import type { FastifyInstance } from "fastify";
import { buildAppWithContainer } from "../../../app.ts";
import { PaymentsRepository } from "../repository/payments-repository.ts";
import { PaymentInitialization } from "../services/use-case/payment-initialization.ts";
import { PaymentProcessorProvider } from "../../../core/providers/payments/payment-provider.ts";
import { CheckPaymentStatus } from "../services/use-case/check-payment-status.ts";

config();

describe("[INTEGRATION] Payments HTTP Endpoints Tests", () => {
  const paymentProcessorUrl =
    process.env.PAYMENT_PROCESSOR_URL || "http://external.provider.com";

  let server: FastifyInstance;
  let paymentRepository: PaymentsRepository;

  beforeEach(async () => {
    nock.cleanAll();
    if (!nock.isActive()) nock.activate();
    nock.disableNetConnect();

    paymentRepository = new PaymentsRepository();
    const paymentProcessor = new PaymentProcessorProvider();
    const checkPaymentStatusService = new CheckPaymentStatus(
      paymentRepository,
      paymentProcessor
    );
    
    const paymentInitializationService = new PaymentInitialization(
      paymentRepository,
      paymentProcessor
    );

    const containerMock = {
      paymentRepository,
      paymentProcessor,
      paymentInitializationService,
      checkPaymentStatusService,
    };

    server = buildAppWithContainer(containerMock);
    await server.ready();
  });

  afterEach(async () => {
    nock.cleanAll();
    nock.enableNetConnect();
  });

  describe("POST /api/v1/payments/ - Initialize Payment Endpoint", () => {
    it("[SUCCESS]:[200] - should return 200 with payment data when initialization succeeds", async () => {
      const mockPaymentId = crypto.randomUUID();
      const mockResponse = { id: mockPaymentId, status: "pending" };

      nock(paymentProcessorUrl)
        .post("/init-payment")
        .reply(200, mockResponse);

      const response = await server.inject({
        method: "POST",
        url: "/api/v1/payments/",
        payload: {
          amount: 100,
          currency: "USD",
          method: "credit_card",
          product_id: "123",
        },
      });

      expect(response.statusCode).toBe(200);

      const body = JSON.parse(response.body);
      expect(body.id).toBe(mockPaymentId);
      expect(body.status).toBe("pending");
    });

    it("[ERROR]:[500] - should return 500 with error message when payment processor fails", async () => {
      nock(paymentProcessorUrl)
        .post("/init-payment")
        .reply(500, { error: "Request failed with status code 500" });

      const response = await server.inject({
        method: "POST",
        url: "/api/v1/payments/",
        payload: {
          amount: 100,
          currency: "USD",
          method: "credit_card",
          product_id: "123",
        },
      });

      expect(response.statusCode).toBe(500);
      const body = JSON.parse(response.body);
      expect(body.error).toBe("Request failed with status code 500");
    });

    it("[ERROR]:[500] - should return 500 when request body validation fails", async () => {
      const response = await server.inject({
        method: "POST",
        url: "/api/v1/payments/",
        payload: {
          amount: "invalid",
          currency: "USD",
          method: "credit_card",
          product_id: "123",
        },
      });

      expect(response.statusCode).toBe(500);
    });
  });

  describe("GET /api/v1/payments/:payment_id - Check Payment Status Endpoint", () => {
    it("[SUCCESS]:[200] - should return 200 with payment status when payment exists", async () => {
      const paymentId = "123";

      await paymentRepository.create({
        tx_id: paymentId,
        amount: 100,
        currency: "USD",
        method: "credit_card",
        product_id: "123",
      });

      const mockResponse = { id: paymentId, status: "completed" };

      nock(paymentProcessorUrl)
        .get(`/list-payment/${paymentId}`)
        .reply(200, mockResponse);

      const response = await server.inject({
        method: "GET",
        url: `/api/v1/payments/${paymentId}`,
      });

      expect(response.statusCode).toBe(200);

      const body = JSON.parse(response.body);
      expect(body.status).toBe("completed");

      const updated = await paymentRepository.findById(paymentId);
      expect(updated.status).toBe("completed");
    });

    it("[ERROR]:[500] - should return 500 with error message when payment processor fails", async () => {
      const paymentId = "123";

      await paymentRepository.create({
        tx_id: paymentId,
        amount: 100,
        currency: "USD",
        method: "credit_card",
        product_id: "123",
      });

      nock(paymentProcessorUrl)
        .get(`/list-payment/${paymentId}`)
        .reply(500, { error: "Internal server error" });

      const response = await server.inject({
        method: "GET",
        url: `/api/v1/payments/${paymentId}`,
      });

      expect(response.statusCode).toBe(500);
    });

    it("[ERROR]:[500] - should return 500 when payment processor returns 404 (payment not found)", async () => {
      const paymentId = "999";

      await paymentRepository.create({
        tx_id: paymentId,
        amount: 100,
        currency: "USD",
        method: "credit_card",
        product_id: "123",
      } as any);

      nock(paymentProcessorUrl)
        .get(`/list-payment/${paymentId}`)
        .reply(404, { error: "Payment not found" });

      const response = await server.inject({
        method: "GET",
        url: `/api/v1/payments/${paymentId}`,
      });

      expect(response.statusCode).toBe(500);
    });

    it("[ERROR]:[404] - should return 404 when route is not found (missing payment_id)", async () => {
      const response = await server.inject({
        method: "GET",
        url: "/api/v1/payments/",
      });

      expect(response.statusCode).toBe(404);
    });
  });
});
