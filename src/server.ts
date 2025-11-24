import { buildAppWithContainer } from "./app.ts";
import { createContainer } from "./core/containers/index.ts";

const container = createContainer();
const app = buildAppWithContainer(container);
app.listen({ port: 3000, host: '0.0.0.0' }, (err, address) => {
  if (err) {
    app.log.error(err);
    process.exit(1);
  }

  app.log.info(`Server is running on ${address}`);
});