import type { FastifyRequest, FastifyReply } from "fastify";
import makePaymentInitialization from "../services/factory/make-payment-initialization.ts";
import type { paymentsSchema } from "./payments.schema.ts";
import type z from "zod";
import makeCheckPaymentStatus from "../services/factory/make-check-payment-status.ts";
import { PaymentNotFoundError } from "../errors/index.ts";

type InitializationRequest = FastifyRequest<{ Body: z.infer<typeof paymentsSchema.initPayment.body> }>;
type CheckStatusRequest = FastifyRequest<{ Params: z.infer<typeof paymentsSchema.checkStatus.params> }>;

export class PaymentsController {
  static async initPayment(request: InitializationRequest, response: FastifyReply) {
    try {
      const { amount, currency, method, product_id } = request.body;

      const paymentInitialization = makePaymentInitialization(request.server.container);
      const payment = await paymentInitialization.execute({ amount, currency, method, product_id });

      return response.status(200).send(payment);
    } catch (error: unknown) {
      if (error instanceof Error) {
        return response.status(500)
          .send({ error: error.message });
      }

      return response.status(500)
        .send({ error  });
    }
  }

  static async checkStatus(request: CheckStatusRequest, response: FastifyReply) {
    try {
      const { payment_id } = request.params;
      const checkPaymentStatus = makeCheckPaymentStatus(request.server.container);

      const payment = await checkPaymentStatus.execute(payment_id);

      console.log(payment);
      return response.status(200).send(payment);
    } catch (error: unknown) {
      if (error instanceof PaymentNotFoundError) {
        return response.status(404)
          .send({ error: error.message });
      }

      return response.status(500)
        .send({ error: "Internal server error" });
    }
  }
}