import "fastify";

declare module "fastify" {
  interface FastifyInstance {
    container: any;
  }
}