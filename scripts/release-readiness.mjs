import { readFileSync } from "node:fs";
import { READINGS } from "../src/data/readings.js";
import { UNITS as RAW_UNITS } from "../src/data/curriculum.js";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const UNITS = RAW_UNITS.map((unit) => ({
  ...unit,
  level: unit.level || "A1",
  status: unit.status || (unit.level === "A1" ? "reviewed" : "coming_soon"),
}));

const vocabulary = JSON.parse(readFileSync("src/data/generated/vocabulary.json", "utf8"));

console.log("SteppeStep release readiness");
console.log("Level | Lessons | Reading pilot | Vocabulary QA | Path state");
console.log("------|---------|---------------|---------------|-----------");

for (const level of LEVELS) {
  const units = UNITS.filter((unit) => unit.level === level);
  const reviewedUnits = units.filter((unit) => unit.status === "reviewed").length;
  const readings = READINGS.filter((reading) => reading.level === level);
  const reviewedReadings = readings.filter((reading) => reading.status === "reviewed").length;
  const words = vocabulary.filter((entry) => entry.level === level);
  const reviewedWords = words.filter((entry) => entry.status === "reviewed").length;
  const lessons = `${reviewedUnits}/${units.length}`;
  const pilot = `${reviewedReadings}/${readings.length}`;
  const qa = words.length ? `${reviewedWords}/${words.length}` : "n/a";
  const state = reviewedUnits === units.length && reviewedReadings > 0 ? "student path" : "roadmap / locked";
  console.log(`${level} | ${lessons} | ${pilot} | ${qa} | ${state}`);
}

console.log("\nA level is shown as a student path only when its lessons are marked reviewed and it has a reviewed reading pilot.");
console.log("Vocabulary QA is reported separately; draft rows are never auto-promoted.");
