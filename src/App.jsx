
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ShieldCheck,
  UserRound,
  Shield,
  ArrowRight,
  CarFront,
  MapPin,
  FileText,
  ClipboardList,
  LogOut,
  Search,
  Activity,
  CircleAlert
} from "lucide-react";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./style.css";

const parkingData = [
  { id: "P1", name: "Old Sub Jail Parking", area: "Jawaharlal Nehru Street (Nehru St)", lat: 11.9348, lng: 79.8318, distance: "0.3 km", price: 20, free: 218, total: 368, status: "Available" },
  { id: "P2", name: "Old Port Parking Area", area: "Uppalam", lat: 11.9238, lng: 79.8337, distance: "0.8 km", price: 30, free: 12, total: 140, status: "Limited" },
  { id: "P3", name: "Puducherry Railway Station Parking", area: "South Boulevard", lat: 11.9315, lng: 79.8308, distance: "0.9 km", price: 20, free: 0, total: 96, status: "Full" },
  { id: "P4", name: "New Bus Stand Parking", area: "Maraimalai Adigal Salai", lat: 11.9245, lng: 79.8300, distance: "1.1 km", price: 25, free: 44, total: 120, status: "Available" },
  { id: "P5", name: "Bharathi Park Parking", area: "White Town", lat: 11.9340, lng: 79.8350, distance: "1.2 km", price: 20, free: 28, total: 70, status: "Available" },
  { id: "P6", name: "Beach Road Parking", area: "Goubert Avenue", lat: 11.9362, lng: 79.8400, distance: "1.4 km", price: 30, free: 18, total: 80, status: "Limited" },
  { id: "P7", name: "Botanical Garden Parking", area: "Maraimalai Adigal Salai", lat: 11.9250, lng: 79.8320, distance: "1.5 km", price: 20, free: 35, total: 90, status: "Available" },
  { id: "P8", name: "Aayi Mandapam Area Parking", area: "White Town", lat: 11.9345, lng: 79.8358, distance: "1.6 km", price: 25, free: 16, total: 55, status: "Limited" },
  { id: "P9", name: "Rajiv Gandhi Children Hospital Area Parking", area: "Gorimedu Road", lat: 11.9560, lng: 79.8100, distance: "2.2 km", price: 15, free: 22, total: 60, status: "Available" },
  { id: "P10", name: "Lawspet Main Road Parking Area", area: "Lawspet", lat: 11.9550, lng: 79.8100, distance: "3.4 km", price: 20, free: 40, total: 100, status: "Available" }
];

const seedReports = [
  { id: "PS-2026-004117", category: "Illegal Parking", location: "Old Sub Jail Parking Area", date: "08 Oct", status: "Submitted", description: "Vehicle parked in a restricted zone." },
  { id: "PS-2026-004102", category: "Signal Violation", location: "New Bus Stand Parking", date: "06 Oct", status: "Police Review", description: "Signal violation reported by a citizen." },
  { id: "PS-2026-003988", category: "Road Obstruction", location: "Old Port Parking Area", date: "04 Oct", status: "Resolved", description: "Road obstruction was reported." }
];

function Status({ value }) {
  return (
    <span className={"status " + value.toLowerCase().replaceAll(" ", "-")}>
      {value}
    </span>
  );
}

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function Button({ children, kind = "primary", ...props }) {
  return (
    <button className={"btn " + kind} {...props}>
      {children}
    </button>
  );
}

function App() {
  const [screen, setScreen] = useState("login");
  const [user, setUser] = useState(null);
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState("parking");
  const [search, setSearch] = useState("");
  const [mapSearch, setMapSearch] = useState("");
  const [mapTarget, setMapTarget] = useState(null);
  const [mapMessage, setMapMessage] = useState("");
  const [filter, setFilter] = useState("All zones");
  const [reports, setReports] = useState(seedReports);
  const [selected, setSelected] = useState(seedReports[0].id);
  const [issue, setIssue] = useState({
    category: "Illegal Parking",
    location: "",
    description: ""
  });

  const flash = (s) => {
    setNotice(s);
    window.setTimeout(() => setNotice(""), 3000);
  };

  const go = (s) => {
    setScreen(s);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const enter = (role, name) => {
    setUser({ role, name });
    setScreen("portal");
    setTab("parking");
    flash("Demo registration completed. No account was saved to a server.");
  };

  const logout = () => {
    setUser(null);
    go("login");
    flash("Logged out of the demo.");
  };

  const parking = useMemo(
    () =>
      parkingData.filter(
        (p) =>
          (filter === "All zones" || p.status === filter) &&
          (!search ||
            `${p.name} ${p.area}`.toLowerCase().includes(search.toLowerCase()))
      ),
    [search, filter]
  );

  const chosen = reports.find((r) => r.id === selected) || reports[0];

  const updateStatus = (id, status) => {
    setReports((old) =>
      old.map((r) => (r.id === id ? { ...r, status } : r))
    );
    flash("Report status updated in demo mode.");
  };

  const submitIssue = (e) => {
    e.preventDefault();

    const id = "PS-" + Date.now().toString().slice(-8);
    const date = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short"
    });

    setReports((old) => [
      { ...issue, id, date, status: "Submitted" },
      ...old
    ]);

    setSelected(id);
    setIssue({
      category: "Illegal Parking",
      location: "",
      description: ""
    });
    setTab("reports");
    flash("Report saved in this session: " + id);
  };

  return (
    <div className="app">
      <header className="topbar">
        <button
          className="brand"
          onClick={() => go(user ? "portal" : "login")}
        >
          <span className="logo"><ShieldCheck /></span>
          <span>
            <b>PARK-SHIELD</b>
            <small>Smart Parking · Traffic Safety</small>
          </span>
        </button>
        <span className="top-note">
          SECURE ACCESS · SAFER COMMUNITIES
        </span>
      </header>

      {screen === "login" && (
        <main className="auth page-width">
          <section className="hero">
            <p className="eyebrow">SMART CITY OPERATIONS PLATFORM</p>
            <h1>
              Parking smarter.<br />
              <span>Roads safer.</span>
            </h1>
            <p className="hero-copy">
              A unified platform for citizens and authorized police teams
              to manage parking, report road issues, and monitor traffic operations.
            </p>
            <ul>
              {[
                "Authorized parking discovery",
                "Citizen issue reporting",
                "Role-specific police dashboards",
                "Case and status tracking"
              ].map((x) => (
                <li key={x}>✓ <span>{x}</span></li>
              ))}
            </ul>
            <div className="hero-bottom">
              <div><b>01</b><small>Connected platform</small></div>
              <div><b>03</b><small>Role-specific views</small></div>
              <div><b>24/7</b><small>Demo interface</small></div>
            </div>
          </section>

          <section className="card login-card">
            <div className="iconbox"><ShieldCheck /></div>
            <p className="eyebrow">WELCOME BACK</p>
            <h2>Sign in to PARK-SHIELD</h2>
            <p className="muted">
              Use your email ID and password to continue.
            </p>

            <form onSubmit={(e) => {
              e.preventDefault();
              go("choose");
            }}>
              <Field label="Email ID">
                <input type="email" placeholder="name@example.com" required />
              </Field>
              <Field label="Password">
                <input type="password" placeholder="Enter your password" required />
              </Field>
              <Button type="submit">
                Continue <ArrowRight size={17} />
              </Button>
            </form>

            <p className="fineprint">
              Welcome to Smart Parking
              <br />
              Find parking spaces easily and save time with our smart parking system.
            </p>
          </section>
        </main>
      )}

      {screen === "choose" && (
        <main className="page-width section">
          <div className="section-title">
            <p className="eyebrow">ACCOUNT SETUP</p>
            <h1>Choose your registration type</h1>
            <p>Select the account that matches how you will use PARK-SHIELD.</p>
          </div>

          <div className="choices">
            <article className="card choice">
              <div className="iconbox blue"><UserRound /></div>
              <h2>Citizen Registration</h2>
              <p>Create a citizen profile to search parking, submit reports, and track progress.</p>
              <Button onClick={() => go("citizen")}>
                Register as Citizen <ArrowRight size={16} />
              </Button>
            </article>

            <article className="card choice">
              <div className="iconbox teal"><Shield /></div>
              <h2>Police Registration</h2>
              <p>Register for an officer account and choose Traffic Officer or Senior Command access.</p>
              <Button kind="teal" onClick={() => go("police")}>
                Register as Police <ArrowRight size={16} />
              </Button>
            </article>
          </div>

          <div className="center">
            <Button kind="light" onClick={() => go("login")}>
              ← Back to Login
            </Button>
          </div>
        </main>
      )}

      {screen === "citizen" && (
        <main className="page-width section narrow">
          <section className="card form-card">
            <div className="form-head">
              <div>
                <p className="eyebrow">CITIZEN ACCOUNT</p>
                <h1>Citizen Registration</h1>
                <p>Enter your details to create a citizen profile.</p>
              </div>
              <span className="role-pill">CITIZEN</span>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const f = e.currentTarget;
              const dob = new Date(f.dob.value);

              if ((Date.now() - dob.getTime()) / (365.2425 * 86400000) < 18) {
                flash("Citizen must be at least 18 years old.");
                return;
              }

              enter("citizen", f.fullName.value.trim());
            }}>
              <div className="form-grid">
                <Field label="Full Name">
                  <input name="fullName" required placeholder="Enter full name" />
                </Field>
                <Field label="Phone Number">
                  <input name="phone" type="tel" required placeholder="+91 98765 43210" />
                </Field>
                <Field label="Driving Licence ID">
                  <input name="licence" required placeholder="Enter driving licence ID" />
                </Field>
                <Field label="Date of Birth">
                  <input name="dob" type="date" max={new Date().toISOString().slice(0, 10)} required />
                </Field>
                <Field label="Email ID">
                  <input name="email" type="email" required placeholder="name@example.com" />
                </Field>
                <Field label="Password">
                  <input name="password" type="password" minLength="8" required placeholder="At least 8 characters" />
                </Field>
              </div>

              <div className="notice">
                <CircleAlert size={16} />
                Demo only: driving-licence verification and secure storage are not connected.
              </div>

              <div className="form-actions">
                <Button kind="light" type="button" onClick={() => go("choose")}>Back</Button>
                <Button type="submit">
                  Complete Registration <ArrowRight size={16} />
                </Button>
              </div>
            </form>
          </section>
        </main>
      )}

      {screen === "police" && (
        <main className="page-width section narrow">
          <section className="card form-card">
            <div className="form-head">
              <div>
                <p className="eyebrow">POLICE ACCOUNT</p>
                <h1>Police Registration</h1>
                <p>Enter officer details and select the required dashboard role.</p>
              </div>
              <span className="role-pill teal-pill">AUTHORIZED ROLE</span>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const f = e.currentTarget;
              enter(f.role.value, f.fullName.value.trim());
            }}>
              <div className="form-grid">
                <Field label="Full Name">
                  <input name="fullName" required placeholder="Enter officer name" />
                </Field>
                <Field label="PC-ID">
                  <input name="pcId" required placeholder="Enter police PC-ID" />
                </Field>
                <Field label="Official Email ID">
                  <input name="email" type="email" required placeholder="officer@example.gov" />
                </Field>
                <Field label="Password">
                  <input name="password" type="password" minLength="8" required placeholder="At least 8 characters" />
                </Field>
                <Field label="Police Role">
                  <select name="role">
                    <option value="traffic">Traffic Officer</option>
                    <option value="command">Senior Command</option>
                  </select>
                </Field>
              </div>

              <div className="notice">
                <CircleAlert size={16} />
                PC-ID is not verified in this prototype. Real deployment requires official authorization.
              </div>

              <div className="form-actions">
                <Button kind="light" type="button" onClick={() => go("choose")}>Back</Button>
                <Button kind="teal" type="submit">
                  Complete Registration <ArrowRight size={16} />
                </Button>
              </div>
            </form>
          </section>
        </main>
      )}

      {screen === "portal" && user && (
        <main className="page-width dashboard">
          <div className="dash-head">
            <div>
              <p className="eyebrow">
                {user.role === "citizen" ? "CITIZEN WORKSPACE" : "POLICE WORKSPACE"}
              </p>
              <h1>Welcome, {user.name}</h1>
              <p>
                {user.role === "citizen"
                  ? "Find authorized parking, submit traffic reports, and track submissions."
                  : user.role === "traffic"
                    ? "Review citizen reports and update demo status."
                    : "High-level performance and jurisdiction overview."}
              </p>
            </div>

            <div className="head-actions">
              <span className="role-pill">
                {user.role === "citizen"
                  ? "CITIZEN"
                  : user.role === "traffic"
                    ? "TRAFFIC OFFICER"
                    : "SENIOR COMMAND"}
              </span>
              <Button kind="light" onClick={logout}>
                <LogOut size={15} /> Log out
              </Button>
            </div>
          </div>

          {user.role === "citizen" && (
            <>
              <nav className="tabs">
                <button className={tab === "parking" ? "active" : ""} onClick={() => setTab("parking")}>
                  <CarFront size={16} /> Find Parking
                </button>
                <button className={tab === "report" ? "active" : ""} onClick={() => setTab("report")}>
                  <FileText size={16} /> Report an Issue
                </button>
                <button className={tab === "reports" ? "active" : ""} onClick={() => setTab("reports")}>
                  <ClipboardList size={16} /> My Reports
                </button>
              </nav>

              {tab === "parking" && (
                <div className="dashboard-grid">
                  <section className="card panel">
                    <div className="panel-head">
                      <div>
                        <h2>Find Authorized Parking</h2>
                        <p>Search sample parking zones by area or landmark.</p>
                      </div>
                      <Search />
                    </div>

                    <div className="search-row">
                      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search parking or area..." />
                      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                        <option>All zones</option>
                        <option>Available</option>
                        <option>Limited</option>
                        <option>Full</option>
                      </select>
                    </div>

                    {parking.map((p) => (
                      <div className="parking-row" key={p.id}>
                        <div className="parking-icon"><CarFront /></div>
                        <div className="parking-info">
                          <b>{p.name}</b>
                          <p><MapPin size={13} /> {p.area} · {p.distance}</p>
                          <small>{p.free} free spaces of {p.total} · ₹{p.price}/hour</small>
                        </div>
                        <div className="parking-side">
                          <Status value={p.status} />
                          <button className="link-btn" disabled={!p.free} onClick={() => flash("Live navigation is not connected.")}>
                            Navigate →
                          </button>
                        </div>
                      </div>
                    ))}

                    {!parking.length && <p className="muted">No parking locations match your search.</p>}
                  </section>

                  <section className="card panel">
                    <div className="panel-head">
                      <div>
                        <h2>Live Map — Puducherry</h2>
                        <p>Search a street or landmark to locate it on the map.</p>
                      </div>
                      <MapPin />
                    </div>

                    <form className="map-search" onSubmit={async (e) => {
                      e.preventDefault();
                      const q = mapSearch.trim();
                      if (!q) return;

                      setMapMessage("Searching map…");

                      try {
                        const query = /pondicherry|puducherry/i.test(q)
                          ? q
                          : `${q}, Puducherry, India`;

                        const response = await fetch(
                          "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=" +
                          encodeURIComponent(query)
                        );

                        if (!response.ok) throw new Error("Map search failed");

                        const results = await response.json();

                        if (!results.length) {
                          setMapMessage("No result found. Try a nearby street or landmark.");
                          return;
                        }

                        const r = results[0];
                        setMapTarget({
                          lat: Number(r.lat),
                          lng: Number(r.lon),
                          label: r.display_name
                        });
                        setMapMessage("Showing: " + r.display_name);
                      } catch (err) {
                        setMapMessage("Could not search right now. Check your internet and try again.");
                      }
                    }}>
                      <input
                        value={mapSearch}
                        onChange={(e) => setMapSearch(e.target.value)}
                        placeholder="Try Nehru St or White Town…"
                        aria-label="Search street or landmark"
                      />
                      <button className="btn" type="submit">Search map</button>
                    </form>

                    {mapMessage && <p className="map-message">{mapMessage}</p>}

                    <LiveMap
                      parking={parkingData}
                      target={mapTarget}
                      onSelect={(p) => {
                        setSearch(p.area);
                        setMapMessage("Selected parking: " + p.name);
                      }}
                    />

                    <div className="notice">
                      <CircleAlert size={16} />
                      Map tiles use OpenStreetMap. Parking pins, spaces and prices are demo data, not verified live availability.
                    </div>
                  </section>
                </div>
              )}

              {tab === "report" && (
                <section className="card panel">
                  <div className="panel-head">
                    <div>
                      <h2>Report a Traffic or Parking Issue</h2>
                      <p>Provide enough detail for an authorized reviewer.</p>
                    </div>
                    <FileText />
                  </div>

                  <form onSubmit={submitIssue}>
                    <div className="form-grid">
                      <Field label="Issue Category">
                        <select
                          value={issue.category}
                          onChange={(e) => setIssue({ ...issue, category: e.target.value })}
                        >
                          {[
                            "Illegal Parking",
                            "Signal Violation",
                            "Wrong-side Driving",
                            "Road Obstruction",
                            "Damaged Signage",
                            "Other"
                          ].map((x) => <option key={x}>{x}</option>)}
                        </select>
                      </Field>

                      <Field label="Location / Landmark">
                        <input
                          value={issue.location}
                          onChange={(e) => setIssue({ ...issue, location: e.target.value })}
                          required
                          placeholder="Street or landmark"
                        />
                      </Field>

                      <Field label="Photo Evidence (Optional)">
                        <input type="file" accept="image/png,image/jpeg" />
                      </Field>

                      <Field label="Description">
                        <textarea
                          rows="4"
                          minLength="10"
                          value={issue.description}
                          onChange={(e) => setIssue({ ...issue, description: e.target.value })}
                          required
                          placeholder="Describe what happened..."
                        />
                      </Field>
                    </div>

                    <div className="notice">
                      <CircleAlert size={16} />
                      This prototype does not contact police services.
                    </div>

                    <div className="form-actions">
                      <Button type="submit">
                        Submit Report <ArrowRight size={16} />
                      </Button>
                    </div>
                  </form>
                </section>
              )}

              {tab === "reports" && (
                <>
                  <Stats reports={reports} />
                  <ReportTable reports={reports} />
                </>
              )}
            </>
          )}

          {user.role === "traffic" && (
            <>
              <Stats reports={reports} police />
              <div className="dashboard-grid">
                <section className="card panel">
                  <div className="panel-head">
                    <div>
                      <h2>Citizen Reports</h2>
                      <p>Select a report to review.</p>
                    </div>
                    <ClipboardList />
                  </div>
                  <ReportTable reports={reports} onSelect={setSelected} selected={selected} />
                </section>

                <section className="card panel">
                  <div className="panel-head">
                    <div>
                      <h2>Review Selected Report</h2>
                      <p>Update demo status for a selected case.</p>
                    </div>
                    <Activity />
                  </div>

                  {chosen && (
                    <>
                      <div className="selected-report">
                        <b>{chosen.id}</b>
                        <p>{chosen.category} · {chosen.location}</p>
                        <p>{chosen.description}</p>
                        <Status value={chosen.status} />
                      </div>

                      <Field label="Update status">
                        <select id="new-status" key={chosen.id} defaultValue={chosen.status}>
                          {[
                            "Submitted",
                            "Police Review",
                            "Verified",
                            "Assigned",
                            "Action Taken",
                            "Resolved",
                            "Rejected"
                          ].map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </Field>

                      <Button onClick={() => updateStatus(chosen.id, document.getElementById("new-status").value)}>
                        Update Report Status
                      </Button>
                    </>
                  )}

                  <div className="notice">
                    <CircleAlert size={16} />
                    AI detection and police systems are not connected.
                  </div>
                </section>
              </div>
            </>
          )}

          {user.role === "command" && (
            <>
              <div className="stats">
                {[
                  ["Violations Today", "1,284", "Sample metric"],
                  ["Resolution Rate", "87%", "Sample metric"],
                  ["Average Response", "11m", "Sample metric"],
                  ["Parking Utilization", "74%", "Sample metric"]
                ].map((x) => <Stat key={x[0]} item={x} />)}
              </div>

              <div className="dashboard-grid">
                <section className="card panel">
                  <div className="panel-head">
                    <div>
                      <h2>Geographic Hotspots</h2>
                      <p>Illustrative reports by location.</p>
                    </div>
                    <MapPin />
                  </div>

                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr><th>Location</th><th>Reports</th><th>Trend</th></tr>
                      </thead>
                      <tbody>
                        {[
                          ["Connaught Place", "312", "High"],
                          ["Karol Bagh", "241", "Moderate"],
                          ["Lajpat Nagar", "198", "Moderate"],
                          ["Nehru Place", "176", "Stable"]
                        ].map((r) => (
                          <tr key={r[0]}>
                            <td>{r[0]}</td>
                            <td>{r[1]}</td>
                            <td><Status value={r[2]} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="card panel">
                  <div className="panel-head">
                    <div>
                      <h2>Parking Utilization by Zone</h2>
                      <p>Illustrative performance data.</p>
                    </div>
                    <Activity />
                  </div>

                  {[
                    ["Central", 82],
                    ["North", 69],
                    ["South", 61],
                    ["East", 77]
                  ].map(([n, v]) => (
                    <div className="meter" key={n}>
                      <div><span>{n}</span><b>{v}%</b></div>
                      <div className="meter-track">
                        <span style={{ width: v + "%" }} />
                      </div>
                    </div>
                  ))}
                </section>

                <section className="card panel full-span">
                  <h2>Operational Notes</h2>
                  <p className="muted">
                    Production integration can include verified police accounts,
                    jurisdiction filters, audit logs and authorized live incident feeds.
                    All metrics shown are sample values.
                  </p>
                </section>
              </div>
            </>
          )}
        </main>
      )}

      <footer className="footer">
        <ShieldCheck size={16} />
        <b>PARK-SHIELD</b>
        <span>Smart Parking & Traffic Safety</span>
        <span>Smarter Parking for Puducherry</span>
      </footer>

      {notice && <div className="toast" role="status">{notice}</div>}
    </div>
  );
}

function makeLocationPin() {
  return L.divIcon({
    className: "parkshield-map-pin-wrap",
    html: '<div class="parkshield-map-pin"><span></span></div>',
    iconSize: [32, 42],
    iconAnchor: [16, 42],
    popupAnchor: [0, -38]
  });
}

function LiveMap({ parking, target, onSelect }) {
  const mapElement = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);

  useEffect(() => {
    if (!mapElement.current || mapRef.current) return;

    const map = L.map(mapElement.current).setView([11.9345, 79.8300], 14);

    L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }
    ).addTo(map);

    mapRef.current = map;

    setTimeout(() => map.invalidateSize(), 100);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    parking.forEach((p) => {
      const marker = L.marker([p.lat, p.lng], {
        icon: makeLocationPin()
      }).addTo(map);

      marker.bindPopup(
        `<strong>${p.name}</strong><br>${p.area}<br>Status: ${p.status}<br>${p.free} demo spaces shown`
      );

      marker.on("click", () => onSelect?.(p));
      markersRef.current.push(marker);
    });
  }, [parking, onSelect]);

  useEffect(() => {
    if (target && mapRef.current) {
      mapRef.current.flyTo([target.lat, target.lng], 16, { duration: 1 });

      L.marker([target.lat, target.lng], {
        icon: makeLocationPin()
      })
        .addTo(mapRef.current)
        .bindPopup(target.label)
        .openPopup();
    }
  }, [target]);

  return (
    <div
      className="leaflet-map"
      ref={mapElement}
      aria-label="Interactive Puducherry parking map"
    />
  );
}

function Stat({ item }) {
  return (
    <div className="stat">
      <span>{item[0]}</span>
      <strong>{item[1]}</strong>
      <small>{item[2]}</small>
    </div>
  );
}

function Stats({ reports, police = false }) {
  const items = police
    ? [
        ["New AI Alerts", "14", "Sample alerts"],
        ["Citizen Reports", reports.length, "Reports in this session"],
        ["Assigned Cases", "6", "Illustrative count"],
        ["Awaiting Verification", "5", "Illustrative count"]
      ]
    : [
        ["Total Reports", reports.length, "All submissions in this session"],
        [
          "Submitted / Review",
          reports.filter((r) =>
            ["Submitted", "Police Review"].includes(r.status)
          ).length,
          "Awaiting review"
        ],
        [
          "In Action",
          reports.filter((r) =>
            ["Verified", "Assigned", "Action Taken"].includes(r.status)
          ).length,
          "Assigned or actioned"
        ],
        [
          "Resolved",
          reports.filter((r) => r.status === "Resolved").length,
          "Completed cases"
        ]
      ];

  return (
    <div className="stats">
      {items.map((item) => (
        <Stat item={item} key={item[0]} />
      ))}
    </div>
  );
}

function ReportTable({ reports, onSelect, selected }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Report ID</th>
            <th>Issue</th>
            <th>Location</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {reports.map((r) => (
            <tr
              key={r.id}
              className={selected === r.id ? "selected-row" : ""}
            >
              <td>
                {onSelect ? (
                  <button className="id-link" onClick={() => onSelect(r.id)}>
                    {r.id}
                  </button>
                ) : r.id}
              </td>
              <td>{r.category}</td>
              <td>{r.location}</td>
              <td>{r.date}</td>
              <td><Status value={r.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>

      {!reports.length && <p className="muted">No reports submitted yet.</p>}
    </div>
  );
}

export default App;
