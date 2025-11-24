import { z } from "zod";

const errorSchema = z.object({
  error: z.string(),
});

const paymentSchema = z.object({
  id: z.string(),
  status: z.string(),
});

const paymentStatusSchema = z.object({
  id: z.string(),
  status: z.string(),
});

export const paymentsSchema = {
  initPayment: {
    summary: "Initialize a payment",
    description: "Initialize a payment",
    body: z.object({
      amount: z.number(),
      currency: z.string(),
      method: z.string(),
      product_id: z.string(),
    }),
    response: {
      200: paymentSchema,
      500: errorSchema,
    }
  },
  checkStatus: {
    summary: "Check the status of a payment",
    description: "Check the status of a payment",
    params: z.object({
      payment_id: z.string(),
    }),
    response: {
      200: paymentStatusSchema,
      404: errorSchema,
      500: errorSchema,
    }
  },
}