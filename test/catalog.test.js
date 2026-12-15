import test from "node:test";
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import {
  catalog,
  adventures,
  detail,
  matches,
  listingPhoto,
} from "../src/catalog.js";

test("every printed kit has a photograph and the corrected pair of activity previews", () => {
  const kits = catalog([]);
  assert.equal(adventures.length, 7);
  assert.equal(kits.length, 42);
  assert.equal(new Set(kits.map((k) => k.code)).size, 42);
  for (const kit of kits) {
    assert.equal(kit.worksheets.length, 2);
    for (const path of [
      kit.photos[0],
      ...kit.worksheets.map(
        (_, i) => "/worksheets/" + kit.code + "-" + i + ".webp",
      ),
    ]) {
      assert.ok(
        statSync(new URL("../public" + path, import.meta.url)).size > 500,
        path,
      );
    }
  }
  assert.deepEqual(kits.find((k) => k.code === "LLE01A").worksheets, [
    "Pip’s flight school",
    "Pip’s rainy window",
  ]);
});
test("use live price and product ID and support printed codes with spaces", () => {
  const kits = catalog([{ _id: "item1", productCode: "LLE10 A", price: 800 }]);
  const kit = kits.find((k) => matches(k, "lle 10a"));
  assert.equal(kit.price, 800);
  assert.equal(detail(kit), "/product/item1");
  assert.equal(detail(kits.find((k) => k.code === "LLG13")), "/product/LLG13");
});
test("never assign a legacy Hindi product to a lowercase tracing worksheet", () => {
  const row = {
    _id: "other",
    productCode: "LLE01D",
    name: "Trace Me (Hindi) - I",
  };
  const kits = catalog([row]);
  assert.equal(listingPhoto(row), "");
  assert.equal(kits.find((k) => k._id === "other").worksheets, undefined);
  assert.equal(
    kits.find((k) => k.title === "Trace Me Small Letters")._id,
    undefined,
  );
});
