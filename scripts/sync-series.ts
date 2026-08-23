import "dotenv/config";
import { syncSeries } from "@/services/sync";

syncSeries(3)
  .then((r) => {
    console.log("Series sync complete:", r);
    process.exit(0);
  })
  .catch((e) => {
    console.error("Series sync failed:", e);
    process.exit(1);
  });
