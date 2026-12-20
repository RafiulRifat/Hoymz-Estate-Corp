import { useState, Suspense, lazy } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowRight,
  MapPin,
  Search,
  House,
  ChevronLeft,
  ChevronRight,
  Heart,
  Scale,
  BedDouble,
  Bath,
  Maximize,
  Map as MapIcon,
  Grid2X2,
  SlidersHorizontal,
  Bookmark,
  X,
  ChevronDown,
  Check,
} from "lucide-react";
import { useSite } from "./state";
import { slides, kinds, price, money, matches, query } from "./catalog";
const WorldMap = lazy(() => import("./WorldMap"));
export function Photo({ src, alt, ...rest }) {
  return (
    <img
      alt={alt}
      src={src}
      referrerPolicy="no-referrer"
      onError={(e) => {
        e.currentTarget.onerror = null;
        if (!e.currentTarget.src.endsWith("/homyz.svg")) {
          e.currentTarget.src = "/homyz.svg";
          e.currentTarget.classList.add("missing");
        }
      }}
      {...rest}
    />
  );
}
function SearchBox() {
  const { homes } = useSite(),
    [deal, setDeal] = useState("buy"),
    go = useNavigate();
  const values =
    deal === "buy"
      ? [100000, 250000, 500000, 1000000, 2000000]
      : [500, 1000, 2000, 3500, 5000, 8000];
  return (
    <form
      className="searchbar"
      onSubmit={(e) => {
        e.preventDefault();
        const fields = Object.fromEntries(new FormData(e.currentTarget));
        go("/properties" + query({ deal, ...fields }));
      }}
    >
      <div className="switch">
        {["buy", "rent"].map((x) => (
          <button
            type="button"
            aria-pressed={x === deal}
            onClick={() => setDeal(x)}
            key={x}
          >
            {x === "buy" ? "Buy" : "Rent"}
          </button>
        ))}
      </div>
      <div className="search-inner">
        <label className="location">
          <MapPin />
          <span>
            Location
            <input
              name="q"
              placeholder="City, area or country"
              maxLength="80"
              list="cities"
              autoComplete="off"
            />
          </span>
        </label>
        <datalist id="cities">
          {[...new Set(homes.flatMap((h) => [h.city, h.country]))]
            .sort()
            .map((x) => (
              <option key={x} value={x} />
            ))}
        </datalist>
        <label>
          <House />
          <span>
            Property type
            <select name="kind">
              <option value="">All types</option>
              {kinds.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </span>
          <ChevronDown />
        </label>
        <label>
          <span>
            {deal === "buy" ? "Max price" : "Monthly rent"}
            <select name="max" key={deal}>
              <option value="">Any price</option>
              {values.map((x) => (
                <option key={x} value={x}>
                  {money(x)}
                </option>
              ))}
            </select>
          </span>
          <ChevronDown />
        </label>
        <button className="btn">
          <Search />
          Search
        </button>
      </div>
    </form>
  );
}
export function Home() {
  const [index, set] = useState(0),
    hero = slides[index],
    { homes } = useSite();
  const [category, change] = useState("");
  const featured = homes
    .filter(
      (h) =>
        !slides.slice(0, 1).includes(h) && (!category || h.deal === category),
    )
    .slice(0, 6);
  return (
    <>
      <section className="hero">
        <Photo
          key={hero.id}
          className="cover"
          src={hero.images[0]}
          fetchPriority="high"
          alt={hero.title}
        />
        <div className="wrap herobody">
          <h1>
            Find your place
            <br />
            <em>in the world.</em>
          </h1>
          <p>Discover homes for sale and rent across borders.</p>
          <SearchBox />
          <div className="carousel">
            <Link to={"/properties/" + hero.id}>
              <MapPin />
              {hero.city},{" "}
              {hero.country === "United States" ? "USA" : hero.country}
              <ArrowUpRight />
            </Link>
            <button
              aria-label="Previous featured home"
              onClick={() => set((index + 2) % 3)}
            >
              <ChevronLeft />
            </button>
            <button
              aria-label="Next featured home"
              onClick={() => set((index + 1) % 3)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      </section>
      <section className="wrap feature">
        <div className="title-row">
          <h2>Featured homes</h2>
          <div className="tabs">
            {[
              ["", "All"],
              ["buy", "For sale"],
              ["rent", "For rent"],
            ].map(([v, t]) => (
              <button
                key={t}
                aria-pressed={v === category}
                onClick={() => change(v)}
              >
                {t}
              </button>
            ))}
          </div>
          <Link className="link" to={"/properties" + query({ deal: category })}>
            View all homes <ArrowRight />
          </Link>
        </div>
        <Grid homes={featured} />
        <div className="invite">
          <div>
            <h2>Have a home to list?</h2>
            <p>Publish a listing and review tour requests in one place.</p>
          </div>
          <ListHome />
        </div>
      </section>
    </>
  );
}
function ListHome() {
  const { members } = useSite();
  return (
    <button className="btn" onClick={() => members("/list")}>
      List a property <ArrowUpRight />
    </button>
  );
}
export function Save({ h }) {
  const { personal, toggle } = useSite(),
    on = personal.saved.includes(h.id);
  return (
    <button
      className={"save " + (on ? "liked" : "")}
      aria-pressed={on}
      title={on ? "Unsave home" : "Save home"}
      aria-label={(on ? "Unsave " : "Save ") + h.title}
      onClick={() => toggle("saved", h.id)}
    >
      <Heart fill={on ? "currentColor" : "none"} />
    </button>
  );
}
export function Specs({ h }) {
  return (
    <div className="specs">
      <span>
        <BedDouble />
        {h.beds ? h.beds + (h.beds === 1 ? " bed" : " beds") : "Studio"}
      </span>
      <span>
        <Bath />
        {h.baths} bath{h.baths === 1 ? "" : "s"}
      </span>
      <span>
        <Maximize />
        {h.area.toLocaleString("en-US")} ft²
      </span>
    </div>
  );
}
export function Card({ h }) {
  const { compare, pick } = useSite(),
    selected = compare.includes(h.id);
  return (
    <article className="card">
      <div className="picture">
        <Link to={"/properties/" + h.id} aria-label={"Open " + h.title}>
          <Photo loading="lazy" src={h.images[0]} alt={h.title} />
        </Link>
        <span className="tag">
          {h.deal === "rent" ? "For rent" : "For sale"}
        </span>
        <Save h={h} />
      </div>
      <div className="price">
        <strong>{price(h)}</strong>
        <button
          className={"mini " + (selected ? "selected" : "")}
          aria-pressed={selected}
          onClick={() => pick(h.id)}
        >
          {selected ? <Check /> : <Scale />}
          {selected ? "Added" : "Compare"}
        </button>
      </div>
      <Link className="cardtitle" to={"/properties/" + h.id}>
        {h.title}
      </Link>
      <p className="address">
        <MapPin />
        {h.city}, {h.country} {h.sample && <small>Sample</small>}
      </p>
      <Specs h={h} />
    </article>
  );
}
export function Grid({ homes }) {
  return (
    <div className="grid">
      {homes.map((h) => (
        <Card key={h.id} h={h} />
      ))}
    </div>
  );
}
export function Empty({ text, children }) {
  return (
    <div className="empty">
      <House />
      <h3>{text}</h3>
      {children || (
        <Link className="link" to="/properties">
          Browse all homes <ArrowRight />
        </Link>
      )}
    </div>
  );
}
function Choice({ label, name, options, p, change }) {
  return (
    <select
      aria-label={label}
      value={p.get(name) || ""}
      onChange={(e) => change(name, e.target.value)}
    >
      <option value="">{label}</option>
      {options.map((x) =>
        Array.isArray(x) ? (
          <option value={x[0]} key={x[0]}>
            {x[1]}
          </option>
        ) : (
          <option key={x}>{x}</option>
        ),
      )}
    </select>
  );
}
export function Results() {
  const { homes, personal, toggle, status } = useSite();
  const [p, set] = useSearchParams(),
    [filters, show] = useState(() =>
      ["min", "max", "beds", "baths"].some((x) => p.has(x)),
    );
  const map = p.get("view") === "map";
  const found = matches(homes, p);
  function change(k, v) {
    const next = new URLSearchParams(p);
    if (v) next.set(k, v);
    else next.delete(k);
    set(next, { replace: true });
  }
  const params = new URLSearchParams(p);
  params.delete("view");
  params.sort();
  const saved = "?" + params.toString();
  const active = personal.searches.includes(saved);
  const common = { p, change };
  return (
    <section className="wrap page">
      <div className="title-row">
        <h1>
          {{ buy: "Homes for sale", rent: "Homes for rent" }[p.get("deal")] ||
            "Explore homes"}
        </h1>
        <button
          className="outline"
          aria-pressed={active}
          onClick={() => toggle("searches", saved)}
        >
          <Bookmark fill={active ? "currentColor" : "none"} />
          {active ? "Search saved" : "Save search"}
        </button>
      </div>
      <div className="filters">
        <label className="query">
          <Search />
          <input
            maxLength="80"
            aria-label="Search location or property"
            value={p.get("q") || ""}
            placeholder="City, area or country"
            onChange={(e) => change("q", e.target.value)}
          />
        </label>
        <Choice
          {...common}
          name="deal"
          label="Buy or rent"
          options={[
            ["buy", "For sale"],
            ["rent", "For rent"],
          ]}
        />
        <Choice {...common} name="kind" label="All types" options={kinds} />
        <button
          className="outline"
          aria-expanded={filters}
          onClick={() => show(!filters)}
        >
          <SlidersHorizontal />
          Filters
        </button>
        <button
          className="outline"
          onClick={() => change("view", map ? "" : "map")}
        >
          {map ? (
            <>
              <Grid2X2 />
              List
            </>
          ) : (
            <>
              <MapIcon />
              Map
            </>
          )}
        </button>
      </div>
      {filters && (
        <div className="filters more">
          {["min", "max"].map((k) => (
            <label key={k}>
              {k === "min" ? "Min" : "Max"} price (USD)
              <input
                type="number"
                min="0"
                placeholder="Any"
                value={p.get(k) || ""}
                onChange={(e) => change(k, e.target.value)}
              />
            </label>
          ))}
          {["beds", "baths"].map((k) => (
            <Choice
              {...common}
              key={k}
              label={"Any " + k}
              name={k}
              options={[1, 2, 3, 4, 5].map((v) => [v, v + "+ " + k])}
            />
          ))}
          <button
            className="link"
            onClick={() => {
              set({});
              show(false);
            }}
          >
            Reset all
          </button>
        </div>
      )}
      <div className="subrow">
        <span>
          {found.length} {found.length === 1 ? "home" : "homes"} · USD
          {status === "offline" ? " · Samples only" : ""}
        </span>
        <Choice
          {...common}
          name="sort"
          label="Featured"
          options={[
            ["low", "Price: low to high"],
            ["high", "Price: high to low"],
            ["area", "Largest first"],
          ]}
        />
      </div>
      {!found.length ? (
        <Empty text="No homes match these filters.">
          <button className="link" onClick={() => set({})}>
            Clear filters
          </button>
        </Empty>
      ) : (
        <div className={map ? "withmap" : ""}>
          {map && (
            <Suspense fallback={<p>Loading map…</p>}>
              <WorldMap homes={found} />
            </Suspense>
          )}
          <Grid homes={found} />
        </div>
      )}
    </section>
  );
}
function queryLabel(string) {
  const p = new URLSearchParams(string);
  return (
    [
      p.get("q"),
      { buy: "For sale", rent: "For rent" }[p.get("deal")],
      p.get("kind"),
      p.get("min") && "From " + money(p.get("min")),
      p.get("max") && "Up to " + money(p.get("max")),
      p.get("beds") && p.get("beds") + "+ beds",
      p.get("baths") && p.get("baths") + "+ baths",
    ]
      .filter(Boolean)
      .join(" · ") || "All homes"
  );
}
export function Saved() {
  const { personal, homes, toggle, user } = useSite(),
    saved = homes.filter((h) => personal.saved.includes(h.id));
  return (
    <section className="wrap page">
      <h1>Saved homes</h1>
      {!user && (
        <p>
          Guest saves stay in this browser. Your account has a separate
          collection.
        </p>
      )}
      {personal.searches.length > 0 && (
        <>
          <h3>Saved searches</h3>
          <div className="links">
            {personal.searches.map((s) => (
              <div key={s} className="outline">
                <Link to={"/properties" + s}>
                  {queryLabel(s)} (
                  {matches(homes, new URLSearchParams(s)).length})
                </Link>
                <button
                  onClick={() => toggle("searches", s)}
                  aria-label="Remove search"
                >
                  <X />
                </button>
              </div>
            ))}
          </div>
        </>
      )}
      {saved.length ? (
        <Grid homes={saved} />
      ) : (
        <Empty text="Tap a heart to save a home here." />
      )}
    </section>
  );
}
export function Compare() {
  const { compare, pick, all } = useSite(),
    homes = compare.map((id) => all.find((h) => h.id === id)).filter(Boolean);
  return (
    <section className="wrap page">
      <h1>Compare homes</h1>
      <p>Choose up to three homes. Rental prices are monthly.</p>
      {homes.length ? (
        <div className="table">
          <table>
            <thead>
              <tr>
                <th>Home</th>
                {homes.map((h) => (
                  <th key={h.id}>
                    <Photo alt="" src={h.images[0]} />
                    <Link to={"/properties/" + h.id}>{h.title}</Link>{" "}
                    <button
                      aria-label={"Remove " + h.title}
                      onClick={() => pick(h.id)}
                    >
                      <X />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.entries({
                price: "Price",
                kind: "Type",
                city: "City",
                country: "Country",
                area: "Area (ft²)",
                beds: "Bedrooms",
                baths: "Bathrooms",
                parking: "Parking",
              }).map(([k, v]) => (
                <tr key={k}>
                  <th>{v}</th>
                  {homes.map((h) => (
                    <td key={h.id}>{k === "price" ? price(h) : h[k]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty text="Choose Compare on a home to start." />
      )}
      <Link className="link" to="/properties">
        Browse more homes <ArrowRight />
      </Link>
    </section>
  );
}
