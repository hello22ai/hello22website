// Sanity connection checker — `npm run sanity:check`
//
// Batata hai: env set hai ya nahi, project/dataset reachable hai ya nahi, kitne posts published
// hain, aur pehle post ke fields sahi shape mein aa rahe hain ya nahi.
import { createClient } from "@sanity/client";
import { readFileSync, existsSync } from "node:fs";

// .env.local khud padh lete hain — ye script Next ke bahar chalti hai.
for (const file of [".env.local", ".env"]) {
  if (!existsSync(file)) continue;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2026-07-03";
const token = process.env.SANITY_API_READ_TOKEN || undefined;

const ok = (m) => console.log(`  ✓ ${m}`);
const bad = (m) => console.log(`  ✗ ${m}`);

console.log("\nSanity connection check\n" + "-".repeat(46));

if (!projectId) {
  bad("NEXT_PUBLIC_SANITY_PROJECT_ID set nahi hai");
  console.log(`
  Blog abhi seed content (components/site22/blogData.ts) par chal raha hai.
  Sanity se chalane ke liye project root mein .env.local banao:

    NEXT_PUBLIC_SANITY_PROJECT_ID=your-project-id
    NEXT_PUBLIC_SANITY_DATASET=production
    # private dataset ho to hi:
    # SANITY_API_READ_TOKEN=sk...

  Project ID sanity.io/manage par project ke URL/settings mein milti hai.
`);
  process.exit(1);
}

ok(`projectId : ${projectId}`);
ok(`dataset   : ${dataset}`);
ok(`apiVersion: ${apiVersion}`);
ok(`token     : ${token ? "set (private dataset mode)" : "none (public dataset expected)"}`);

const client = createClient({ projectId, dataset, apiVersion, useCdn: false, perspective: "published", token });

try {
  const types = await client.fetch(`array::unique(*[]._type)`);
  ok(`connected — dataset mein document types: ${types.length ? types.join(", ") : "(khaali dataset)"}`);

  if (!types.includes("post")) {
    bad(`koi "post" document type nahi mila — galat dataset lag raha hai`);
    process.exit(1);
  }

  const count = await client.fetch(`count(*[_type == "post" && defined(slug.current)])`);
  ok(`published posts (slug ke saath): ${count}`);

  if (count === 0) {
    console.log(`
  Connection theek hai, bas abhi koi post publish nahi hui.
  Studio mein ek post banao + Publish karo, phir /blog par 60s ke andar aa jayegi.
`);
    process.exit(0);
  }

  // Fields wahi jo lib/blog.ts query karti hai — mismatch turant pakda jaye.
  const rows = await client.fetch(
    `*[_type == "post" && defined(slug.current)] | order(coalesce(publishedAt, _createdAt) desc){
      "slug": slug.current, title,
      "content": select(defined(contentHtml) => "contentHtml", defined(body) => "body (portable text)", "MISSING"),
      "description": defined(description),
      "featureImage": defined(featureImage),
      "date": defined(coalesce(publishedAt, _createdAt)),
      "tags": count(tags),
      "seoTitle": defined(seoTitle), "seoDescription": defined(seoDescription),
      "canonicalUrl": defined(canonicalUrl), "schemaMarkup": defined(schemaMarkup)
    }`
  );

  const flag = (v) => (v === true ? "✓" : v === false || v === null ? "—" : v);
  console.log("\n  Per-post field coverage (— = field khaali hai):\n");
  console.log(`    ${"slug".padEnd(42)} ${"content".padEnd(22)} desc img date tags seoT seoD canon schema`);
  for (const r of rows) {
    console.log(
      `    ${String(r.slug).slice(0, 40).padEnd(42)} ${String(r.content).padEnd(22)} ` +
      `${flag(r.description).toString().padEnd(4)} ${flag(r.featureImage).toString().padEnd(3)} ` +
      `${flag(r.date).toString().padEnd(4)} ${flag(r.tags || null).toString().padEnd(4)} ` +
      `${flag(r.seoTitle).toString().padEnd(4)} ${flag(r.seoDescription).toString().padEnd(4)} ` +
      `${flag(r.canonicalUrl).toString().padEnd(5)} ${flag(r.schemaMarkup)}`
    );
  }

  const noContent = rows.filter((r) => r.content === "MISSING");
  if (noContent.length) {
    bad(`${noContent.length} post(s) mein na contentHtml hai na body — wo khaali render honge:`);
    noContent.forEach((r) => console.log(`      - ${r.slug}`));
  }
  console.log(`
  /blog aur /blog/<slug> Sanity content dikha rahe hain.
  "—" wale optional fields hain — site unke bina bhi sahi render karti hai (fallbacks lage hain).
`);
} catch (err) {
  bad(`connection fail: ${err?.message ?? err}`);
  console.log(`
  Aam wajahat:
   - projectId ya dataset ka naam galat
   - dataset private hai aur SANITY_API_READ_TOKEN nahi diya / expire ho gaya
   - CORS: sanity.io/manage > API > CORS origins mein site ka origin add karo
`);
  process.exit(1);
}
