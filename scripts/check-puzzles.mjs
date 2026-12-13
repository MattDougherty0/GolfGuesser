import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import sharp from "sharp";

const load = name => JSON.parse(readFileSync(new URL(`../src/data/${name}.json`, import.meta.url)));
const courses = load("courses");
const days = load("schedule");
const byId = new Map(courses.map(c => [c.id, c]));
assert.equal(byId.size, courses.length, "Duplicate course ID");
assert.ok(days.length);
const pool = new Set();
let images = 0;
for (const c of courses) {
  assert.ok(c.name && Number.isFinite(c.location.latitude) && Number.isFinite(c.location.longitude), c.id);
  for (const key of ["aerialMedium", "aerialWide", "aerialTight"]) {
    await sharp(readFileSync(new URL("../public/" + c.images[key], import.meta.url))).stats();
    images++;
  }
}
for (const [i, day] of days.entries()) {
  assert.equal(Date.parse(day.date), Date.parse(days[0].date) + i * 86400000, day.date);
  assert.equal(day.rounds.length, 3);
  assert.equal(new Set(day.rounds.map(r => r.courseId)).size, 3, day.date);
  for (const r of day.rounds) {
    assert.ok(byId.get(r.courseId)?.images[r.imageKey], day.date + " " + r.courseId);
    pool.add(r.courseId);
  }
}
console.log({ courses: courses.length, images, days: days.length, dailyPool: pool.size, lastDate: days.at(-1).date });
