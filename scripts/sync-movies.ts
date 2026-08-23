import "dotenv/config";
import { syncMovies } from "@/services/sync";

syncMovies(3)
  .then((r) => {
    console.log("Movie sync complete:", r);
    process.exit(0);
  })
  .catch((e) => {
    console.error("Movie sync failed:", e);
    process.exit(1);
  });
