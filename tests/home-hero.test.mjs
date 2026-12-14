import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const aboutSource = readFileSync("components/about-section.tsx", "utf8");
const pageSource = readFileSync("app/page.tsx", "utf8");
const siteSource = readFileSync("config/site.ts", "utf8");
const stylesSource = readFileSync("styles/gallery.css", "utf8");

test("the profile leads with the name, engineering role, employer and location", () => {
  assert.match(aboutSource, /<h1[^>]*>\{siteConfig\.name\}<\/h1>/);
  assert.match(siteSource, /role: "Computer Vision & MLOps Engineer"/);
  assert.match(aboutSource, /siteConfig\.role[\s\S]*siteConfig\.affiliation[\s\S]*siteConfig\.location/);
  assert.doesNotMatch(aboutSource, /g-about-greeting|heroSummary|👋/);
  const contact = aboutSource.match(/<nav aria-label="Profile links"[\s\S]*?<\/nav>/)?.[0] ?? "";
  assert.match(contact, /siteConfig\.links\.github[\s\S]*siteConfig\.links\.email/);
  assert.doesNotMatch(contact, /onExplore|Devices|Projects|Moments/);
  assert.ok(aboutSource.indexOf("g-about-bio-copy") < aboutSource.indexOf("g-about-photo"));
});

test("the CV link requires a configured public URL", () => {
  assert.match(aboutSource, /siteConfig\.links\.resume\s*&&\s*\(\s*<a\b[^>]*href=\{siteConfig\.links\.resume\}/);
  assert.doesNotMatch(siteSource, /\/assets\/resume\/resume\.pdf/);
});

test("private resumes and the old placeholder stay out of public assets", () => {
  for (const path of [
    "public/resume.pdf",
    "public/resume-kami.pdf",
    "public/resume-kami.html",
    "public/assets/resume/resume.pdf",
  ]) {
    assert.equal(existsSync(path), false, `${path} would be publicly accessible`);
  }
});

test("profile avatar has no card easter egg interaction", () => {
  const avatar = aboutSource.match(/<div className="g-about-photo[\s\S]*?<\/div>/)?.[0];
  assert.ok(avatar);
  assert.doesNotMatch(avatar, /onClick/);
  assert.doesNotMatch(aboutSource, /open-card|BadgeCanvas|cardOpen/);
  assert.doesNotMatch(pageSource, /BadgeCanvas|cardOpen|open-card/);
});

test("the avatar greeting is decorative, without looping motion", () => {
  assert.match(aboutSource, /g-about-photo[\s\S]*<svg[^>]*aria-hidden="true"/);
  assert.doesNotMatch(stylesSource, /g-name-wave|g-about-name-emoji/);
});
