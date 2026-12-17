import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Free setup: no R2 bucket. Pages that must stay fresh use `dynamic = "force-dynamic"`.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
