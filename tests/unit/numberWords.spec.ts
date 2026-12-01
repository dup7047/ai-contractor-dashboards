import { test, expect } from "@playwright/test";
import { parseNumberWord } from "../../src/lib/numberWords";

test("parseNumberWord", () => {
  expect(parseNumberWord("three")).toBe(3);
  expect(parseNumberWord("Twelve")).toBe(12);
  expect(parseNumberWord("twenty-five")).toBe(25);
  expect(parseNumberWord("eighty percent")).toBe(80);
  expect(parseNumberWord("80%")).toBe(80);
  expect(parseNumberWord("12")).toBe(12);
  expect(parseNumberWord("banana")).toBeNull();
  expect(parseNumberWord("")).toBeNull();
});
