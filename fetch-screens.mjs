import { StitchToolClient } from "@google/stitch-sdk";
import { writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";

const API_KEY = process.env.STITCH_API_KEY;
const PROJECT_ID = "4550604081951294350";

if (!API_KEY) {
  throw new Error('Missing STITCH_API_KEY env var.');
}

const SCREENS = [
  { id: "83a0c4b473704c09b2a9693260786f0f", name: "Feel Free Logo" },
  { id: "5c1d22de8d3441b4bdadcfcb8d2da66c", name: "Movie Details" },
  { id: "3796eadc4ec543c98f0b149c2c8f1314", name: "Search & Explore" },
  { id: "306e6542932a43bba2844512c64bbc05", name: "Subscription & Payment" },
  { id: "94f1239c3de745c996b98edc3a97578d", name: "Home Feed" },
  { id: "ffb5666b12a34c51b0602c0193a547fe", name: "Who's Watching" },
  { id: "46902a38c1ae42a6be53b739fa431e69", name: "Account & Settings" },
  { id: "03a0af094be64c70b455a315f241d64e", name: "Edit Profile" },
  { id: "d0655df0e6df4867aaab82c6d479b4a0", name: "Video Player" },
  { id: "988181e4dc7f408daf8cdd660e658a5e", name: "My List" },
  // Note: "Design System" (asset-stub) is not a fetchable screen — skipped
];

async function downloadFile(url, outputPath) {
  console.log(`  Downloading: ${url.substring(0, 100)}...`);
  const response = await fetch(url, { redirect: "follow" });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText} for ${url}`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  await writeFile(outputPath, buffer);
  console.log(`  ✅ Saved: ${outputPath} (${(buffer.length / 1024).toFixed(1)} KB)`);
  return buffer.length;
}

async function main() {
  // Create output directories
  const outputDir = join(process.cwd(), "output");
  const imagesDir = join(outputDir, "images");
  const codeDir = join(outputDir, "code");

  for (const dir of [outputDir, imagesDir, codeDir]) {
    if (!existsSync(dir)) await mkdir(dir, { recursive: true });
  }

  console.log(`\n=== Feel Free Streaming Platform ===`);
  console.log(`Project ID: ${PROJECT_ID}`);
  console.log(`Screens to fetch: ${SCREENS.length}\n`);

  // Create authenticated client
  const client = new StitchToolClient({ apiKey: API_KEY });

  const summary = { success: 0, failed: 0, htmlDownloaded: 0, imagesDownloaded: 0 };

  for (const screenInfo of SCREENS) {
    console.log(`\n--- Screen: ${screenInfo.name} ---`);
    console.log(`    ID: ${screenInfo.id}`);

    try {
      // Fetch screen data via Stitch API
      const result = await client.callTool("get_screen", {
        projectId: PROJECT_ID,
        screenId: screenInfo.id,
      });

      const safeName = screenInfo.name.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase();

      if (result) {
        // Save full API response for reference
        await writeFile(
          join(outputDir, `${safeName}_response.json`),
          JSON.stringify(result, null, 2)
        );
        console.log(`  📄 Saved API response`);

        // Download HTML code
        const htmlUrl = result.htmlCode?.downloadUrl;
        if (htmlUrl) {
          await downloadFile(htmlUrl, join(codeDir, `${safeName}.html`));
          summary.htmlDownloaded++;
        } else {
          console.log(`  ⚠️  No HTML download URL found`);
        }

        // Download screenshot
        const screenshotUrl = result.screenshot?.downloadUrl;
        if (screenshotUrl) {
          await downloadFile(screenshotUrl, join(imagesDir, `${safeName}.png`));
          summary.imagesDownloaded++;
        } else {
          console.log(`  ⚠️  No screenshot download URL found`);
        }

        // Log screen metadata
        console.log(`  📐 Dimensions: ${result.width}x${result.height} (${result.deviceType})`);
      }

      summary.success++;
      console.log(`  ✅ Done`);
    } catch (err) {
      summary.failed++;
      console.error(`  ❌ Error: ${err.message}`);
      console.error(`  Stack: ${err.stack?.substring(0, 500)}\n`);
    }
  }

  await client.close();

  console.log(`\n${"=".repeat(50)}`);
  console.log(`=== All screens processed ===`);
  console.log(`  Screens: ${summary.success} succeeded, ${summary.failed} failed`);
  console.log(`  HTML files downloaded: ${summary.htmlDownloaded}`);
  console.log(`  Screenshots downloaded: ${summary.imagesDownloaded}`);
  console.log(`  Output directory: ${outputDir}`);
  console.log(`${"=".repeat(50)}\n`);
}

main().catch(console.error);
