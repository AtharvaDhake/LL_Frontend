import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../api";
import { listingPhoto } from "../../catalog";
import { Photo } from "../../components/UI";

export default function ProductForm({ item = {} }) {
  const photo = listingPhoto(item);
  const [images, setImages] = useState(item.images || []);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const form = new FormData();
    form.append("image", file);
    setBusy(true);
    setError("");
    try {
      const data = await api("upload", { method: "POST", auth: true, body: form });
      setImages([...images, { url: data.imageUrl, altText: item.name || file.name }]);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function submit(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    body.images = images;
    for (const field of ["price", "countInStock"]) body[field] = Number(body[field]);
    for (const field of ["skills", "ages", "activities"])
      body[field] = body[field]
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
    setBusy(true);
    setError("");
    try {
      await api("admin/products" + (item._id ? "/" + item._id : ""), {
        method: item._id ? "PUT" : "POST",
        body,
        auth: true,
      });
      navigate("/admin/products");
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  return (
    <>
      <Link to="/admin/products" className="text-link">
        Back to products
      </Link>
      <h1>{item._id ? "Edit product" : "Add product"}</h1>
      <form onSubmit={submit} className="surface form">
        <div className="pair">
          {Object.entries({
            name: "Name",
            productCode: "Product code",
            brand: "Brand",
            category: "Category",
            price: "Price (₹)",
            countInStock: "Stock",
          }).map(([name, label]) => {
            const numeric = ["countInStock", "price"].includes(name);
            return (
              <label key={name}>
                {label}
                <input
                  required
                  name={name}
                  type={numeric ? "number" : "text"}
                  min={numeric ? 0 : undefined}
                  step={name === "price" ? "0.01" : undefined}
                  defaultValue={item[name] ?? (name === "brand" ? "Learning Lounge" : "")}
                />
              </label>
            );
          })}
        </div>
        <label>
          Description
          <textarea required name="description" rows={4} defaultValue={item.description} />
        </label>
        <p>Separate multiple values with commas.</p>
        {["skills", "ages", "activities"].map((key) => (
          <label key={key}>
            {key[0].toUpperCase() + key.slice(1)}
            <input name={key} defaultValue={item[key]?.join(", ")} />
          </label>
        ))}
        <div className="thumbs">
          {images.map((img, i) => (
            <div key={i}>
              <Photo
                src={img.url.includes("placehold.co") ? photo : img.url}
                alt={img.altText || item.name}
              />
              <button
                type="button"
                className="text-link"
                onClick={() => setImages(images.filter((_, j) => j !== i))}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <label>
          Product photo
          <input type="file" accept="image/*" disabled={busy} onChange={upload} />
        </label>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button className="btn" disabled={busy}>
          {busy ? "Please wait…" : "Save product"}
        </button>
      </form>
    </>
  );
}
