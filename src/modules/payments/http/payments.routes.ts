import type { FastifyInstance } from "fastify";
import { PaymentsController } from "./payments.controller.ts";
import { paymentsSchema } from "./payments.schema.ts";

export default function PaymentsRoutes(app: FastifyInstance) {
  app.post("/", {
    schema: paymentsSchema.initPayment,
    handler: PaymentsController.initPayment,
  });

  app.get("/:payment_id", {
    schema: paymentsSchema.checkStatus,
    handler: PaymentsController.checkStatus,
  });
}