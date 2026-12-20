import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSite } from "./state";
import { useTask } from "./Forms";
import { Empty, Photo } from "./Browse";
import { kinds } from "./catalog";
import { api } from "./utils/api";
import { X } from "lucide-react";
async function upload(file) {
  if (
    !file ||
    file.size > 12 * 1024 * 1024 ||
    !["image/png", "image/jpeg", "image/webp"].includes(file.type)
  )
    throw Error("Choose a JPG, PNG or WebP file up to 12 MB.");
  const photo = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 1280 / Math.max(photo.width, photo.height));
  canvas.width = Math.floor(photo.width * scale);
  canvas.height = Math.floor(photo.height * scale);
  canvas.getContext("2d").drawImage(photo, 0, 0, canvas.width, canvas.height);
  photo.close();
  const image = canvas.toDataURL("image/webp", 0.76);
  return (await api("photos", "POST", { image })).url;
}
export default function Publish() {
  const { owned, user, members, status } = useSite(),
    { id } = useParams();
  const h = owned.find((o) => o.id === id);
  if (!user)
    return (
      <Empty
        text={status === "loading" ? "Loading…" : "Sign in to list a property."}
      >
        <button className="btn" onClick={() => members("/list")}>
          Sign in
        </button>
      </Empty>
    );
  if (id && !h) return <Empty text="Listing not found." />;
  return <Editor key={id || "new"} h={h} />;
}
function Editor({ h }) {
  const { refresh, flash } = useSite(),
    go = useNavigate(),
    task = useTask();
  const [images, set] = useState(h?.images || []),
    [src, url] = useState(""),
    [deal, type] = useState(h?.deal || "buy");
  const zones = Intl.supportedValuesOf("timeZone");
  const zone = h?.zone || Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (!zones.includes(zone)) zones.unshift(zone);
  function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    for (const k of ["price", "beds", "baths", "parking", "area", "lat", "lng"])
      data[k] = data[k] === "" ? null : Number(data[k]);
    task.run(async () => {
      if (!images.length) throw Error("Please add at least one photo.");
      await api("residency/" + (h ? h.id : "create"), h ? "PATCH" : "POST", {
        ...data,
        zone: h?.zone || data.zone,
        images,
      });
      await refresh();
      go("/manage");
      flash(h ? "Changes saved." : "Listing published.");
    });
  }
  return (
    <form className="wrap narrow page stack" onSubmit={submit}>
      <h1>{h ? "Edit listing" : "List a property"}</h1>
      <p>
        Provide accurate details and only use photos you have the right to
        publish. Use the neighborhood instead of a private street address.
      </p>
      <label>
        Title
        <input
          required
          name="title"
          minLength="3"
          maxLength="75"
          defaultValue={h?.title}
        />
      </label>
      <div className="pair">
        <label>
          Listing type
          <select
            name="deal"
            value={deal}
            onChange={(e) => type(e.target.value)}
          >
            <option value="buy">For sale</option>
            <option value="rent">For rent</option>
          </select>
        </label>
        <label>
          Property type
          <select name="kind" defaultValue={h?.kind}>
            {kinds.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        {Object.entries({
          country: "Country",
          city: "City",
          address: "Neighborhood",
        }).map(([key, label]) => (
          <label key={key}>
            {label}
            <input name={key} required maxLength={60} defaultValue={h?.[key]} />
          </label>
        ))}
        <label>
          Property time zone
          <select name="zone" defaultValue={zone} disabled={!!h}>
            {zones.map((z) => (
              <option key={z}>{z}</option>
            ))}
          </select>
        </label>
        {Object.entries({
          price: deal === "buy" ? "Price (USD)" : "Monthly rent (USD)",
          area: "Area (ft²)",
          beds: "Bedrooms",
          baths: "Bathrooms",
          parking: "Parking spaces",
          lat: "Area latitude (optional)",
          lng: "Area longitude (optional)",
        }).map(([key, label]) => {
          const coord = ["lat", "lng"].includes(key);
          return (
            <label key={key}>
              {label}
              <input
                name={key}
                required={!coord}
                type="number"
                step={coord ? "any" : 1}
                min={
                  coord ? undefined : ["beds", "parking"].includes(key) ? 0 : 1
                }
                defaultValue={h?.[key] ?? ""}
              />
            </label>
          );
        })}
      </div>
      <label>
        Description
        <textarea
          required
          name="description"
          minLength={15}
          maxLength={1200}
          rows={4}
          defaultValue={h?.description}
        />
      </label>
      <strong>Photos · {images.length}/5</strong>
      <div className="thumbs">
        {images.map((im, i) => (
          <button
            type="button"
            key={i}
            aria-label="Remove photo"
            onClick={() => set(images.filter((_, j) => i !== j))}
          >
            <Photo alt="" src={im} />
            <X />
          </button>
        ))}
      </div>
      {images.length < 5 && (
        <>
          <label>
            Upload a photo
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={task.busy}
              onChange={(e) => {
                const f = e.target.files[0];
                e.target.value = "";
                if (f)
                  task.run(async () => {
                    const result = await upload(f);
                    set((items) => [...items, result]);
                  });
              }}
            />
          </label>
          <div className="links">
            <input
              value={src}
              aria-label="Photo URL"
              placeholder="Or paste a Cloudinary, Unsplash or Pexels photo URL"
              onChange={(e) => url(e.target.value)}
            />
            <button
              type="button"
              className="outline"
              disabled={!src || task.busy}
              onClick={() =>
                task.run(async () => {
                  if (
                    !/^https:\/\/(images\.unsplash\.com|images\.pexels\.com|res\.cloudinary\.com)\//.test(
                      src,
                    )
                  )
                    throw Error(
                      "Use an HTTPS photo URL from a supported site.",
                    );
                  set([...images, src]);
                  url("");
                })
              }
            >
              Add photo
            </button>
          </div>
        </>
      )}
      {task.error}
      <button className="btn" disabled={task.busy}>
        {task.busy ? "Saving…" : h ? "Save changes" : "Publish listing"}
      </button>
    </form>
  );
}
