import { createApp } from "./app.js";
import { connect } from "./config/prismaConfig.js";
const app = createApp(connect());
if (!process.env.VERCEL)
  app.listen(Number(process.env.PORT) || 3000, "127.0.0.1");
export default app;
