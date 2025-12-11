import app from "@/app";
import { env } from "@/core/config/env";

app.listen(env.APP_PORT, () => {
  console.log(`🚀 ${env.APP_NAME} running at http://${env.APP_HOST}:${env.APP_PORT}`);
});
