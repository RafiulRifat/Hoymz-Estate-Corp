import { lazy, Suspense, useEffect, useState } from "react";
import { Routes, Route, Link, NavLink, useLocation } from "react-router-dom";
import {
  ArrowUpRight,
  Heart,
  CalendarDays,
  Menu,
  X,
  Plus,
  LogOut,
  UserRound,
  Scale,
} from "lucide-react";
import { Site, useSite } from "./state";
import { Home, Results, Saved, Compare, Empty } from "./Browse";
import { Property, Bookings, Owner } from "./Visits";
import { Modal, Auth } from "./Forms";

const Publish = lazy(() => import("./Publish"));
function Brand() {
  return (
    <Link className="brand" to="/">
      <img alt="" width="36" height="36" src="/homyz.svg" />
      Homyz
    </Link>
  );
}
function Header() {
  const [open, setOpen] = useState(false),
    { user, members, logout, setDialog, personal } = useSite();
  const loc = useLocation();
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [loc.pathname, loc.search]);
  return (
    <header>
      <div className="wrap nav">
        <Brand />
        <nav className={open ? "open" : ""} aria-label="Main">
          <Link to="/properties?deal=buy">Buy</Link>
          <Link to="/properties?deal=rent">Rent</Link>
          <NavLink to="/favourites">
            <Heart />
            Saved
            {personal.saved.length > 0
              ? " (" + personal.saved.length + ")"
              : ""}
          </NavLink>
          <NavLink to="/bookings">
            <CalendarDays />
            My tours
          </NavLink>
          {user && <NavLink to="/manage">My listings</NavLink>}
          <button
            className="mobile-list"
            onClick={() => {
              setOpen(false);
              members("/list");
            }}
          >
            <Plus />
            List a property
          </button>
        </nav>
        <div className="actions">
          <button className="list-btn" onClick={() => members("/list")}>
            <Plus /> List a property
          </button>
          {user ? (
            <button className="outline" onClick={logout} title={user.username}>
              <LogOut />
              Sign out
            </button>
          ) : (
            <button className="btn" onClick={() => setDialog({ type: "auth" })}>
              <UserRound />
              Sign in
            </button>
          )}
          <button
            className="menu"
            aria-label="Toggle navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
function Shell() {
  const { dialog, setDialog, compare, all, status, refresh } = useSite();
  const loc = useLocation();
  const total = all.filter((h) => compare.includes(h.id)).length;
  return (
    <>
      <Header />
      <main>
        <Suspense fallback={<p className="wrap page">Loading…</p>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/properties" element={<Results />} />
            <Route
              path="/properties/:id"
              element={<Property key={loc.pathname} />}
            />
            <Route path="/favourites" element={<Saved />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/bookings" element={<Bookings />} />
            <Route path="/manage" element={<Owner />} />
            <Route path="/list/:id?" element={<Publish />} />
            <Route
              path="*"
              element={<Empty text="This page is unavailable." />}
            />
          </Routes>
        </Suspense>
      </main>
      {total > 0 &&
        ["/", "/properties", "/favourites"].includes(loc.pathname) && (
          <Link className="btn compare-pill" to="/compare">
            <Scale /> Compare ({total})
          </Link>
        )}
      <footer>
        <div className="wrap">
          <Brand />
          <div>
            International real estate portfolio · Prices in USD
            <br />
            Sample listings and their tours are illustrative.
          </div>
          <Link to="/properties">
            Explore homes <ArrowUpRight />
          </Link>
        </div>
        {status === "offline" && (
          <div className="wrap offline">
            Member services unavailable. Showing sample homes.{" "}
            <button onClick={refresh}>Reconnect</button>
          </div>
        )}
      </footer>
      {dialog?.type === "auth" && (
        <Modal close={() => setDialog(null)}>
          <Auth />
        </Modal>
      )}
    </>
  );
}
export default function App() {
  return (
    <Site>
      <Shell />
    </Site>
  );
}
