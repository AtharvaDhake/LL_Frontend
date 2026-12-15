import { createContext, useContext } from "react";
import kits from "./kits.json" with { type: "json" };
export const adventures = [...new Set(kits.map((k) => k.adventure))];
export const ages = ["Toddlers (2-4)", "Preschoolers (4-6)", "Early School-Age (6-8)"];
export const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(value);
export const shop = (key, value) => "/collections/all?" + new URLSearchParams({ [key]: value });
export const detail = (k) => "/product/" + encodeURIComponent(k._id || k.code);
export const email = "dlearninglounge@gmail.com";
export const Store = createContext(null);
export const useShop = () => useContext(Store);
export const normalize = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[\s&.-]/g, "");
export const matches = (k, term) =>
  [k.code, k.title, k.name, k.adventure, k.description, ...(k.learn || []), ...(k.tags || [])].some(
    (s) => s && normalize(s).includes(normalize(term)),
  );
export const codeFor = (p) =>
  String(p.productCode || "")
    .toUpperCase()
    .replace(/\s/g, "");
export function kitPhotos(product) {
  return (product?.images || []).map((i) => i.url).filter((url) => url && !url.includes("placehold.co"));
}
const entries = new Map(kits.map((kit) => [kit.code, kit]));
export function printedKit(product) {
  const code = codeFor(product);
  const name = product.name || "";
  // These legacy codes refer to different activities on the printed boards.
  if (
    (code === "LLE01D" && /hindi/i.test(name)) ||
    (code === "LLE01E" && /II\b|2\b/i.test(name)) ||
    (code === "LLG17" && name === "Capital Letters")
  )
    return null;
  return entries.get(code);
}
export function listingPhoto(product) {
  return kitPhotos(product)[0] || (printedKit(product) ? "/kits/" + codeFor(product) + ".webp" : "");
}
// Printed codes identify assets. Only use actual API records for inventory and cart IDs.
export function catalog(products) {
  const byCode = new Map(products.filter(printedKit).map((p) => [codeFor(p), p]));
  const mapped = new Set();
  const printed = kits.map((k) => {
    const live = byCode.get(k.code);
    if (live) mapped.add(live._id);
    return { ...live, ...k, photos: [...kitPhotos(live), "/kits/" + k.code + ".webp"] };
  });
  const other = products
    .filter((p) => !mapped.has(p._id))
    .map((p) => ({ ...p, title: p.name, code: codeFor(p), photos: kitPhotos(p) }));
  return [...printed, ...other];
}
