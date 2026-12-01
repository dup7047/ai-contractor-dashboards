import { test, expect } from "@playwright/test";
import { sampleScope } from "../../src/data/sampleScope";
import { extractScope } from "../../src/lib/scopeExtract";

test("extracts sample", () => {
  expect(extractScope(sampleScope)).toEqual({ sqft: 5000, projectType: "Commercial office renovation", finish: "standard" });
  expect(extractScope("nothing here")).toEqual({ sqft: null, projectType: null, finish: null });
});
