import fastify, { type FastifyReply, type FastifyRequest } from "fastify";
import PaymentsRoutes from "./modules/payments/http/payments.routes.ts";
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider
} from "fastify-type-provider-zod";
import { AppError } from "./core/errors/app-errors.ts";
import { createContainer } from "./core/containers/index.ts";

export function buildAppWithContainer(container: ReturnType<typeof createContainer>) {
  const appPrefix = "/api/v1";
  const app = fastify({ logger: true }).withTypeProvider<ZodTypeProvider>();

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.setErrorHandler((error: Error, _request: FastifyRequest, reply: FastifyReply) => {
    if (error instanceof AppError) {
      return reply
        .status(error.statusCode)
        .send({ message: error.message, statusCode: error.statusCode });
    }

    return reply
      .status(500)
      .send({ message: "Internal server error", statusCode: 500 });
  });

  app.register(PaymentsRoutes, { prefix: `${appPrefix}/payments` });
  app.decorate("container", container);
  
  return app;
}