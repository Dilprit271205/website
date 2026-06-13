import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Bell,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  DoorOpen,
  Grid2X2,
  LayoutDashboard,
  List,
  LoaderCircle,
  LocateFixed,
  LogOut,
  Map,
  Menu,
  Moon,
  MoreHorizontal,
  QrCode,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  TimerReset,
  Users,
  Wifi,
  X,
  Zap
} from "lucide-react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const statusMeta = {
  free: { label: "Available", short: "Free", color: "#67e8b1", className: "free" },
  occupied: { label: "In use", short: "Occupied", color: "#ff7b72", className: "occupied" },
  away: { label: "Temporarily away", short: "Away", color: "#f7c873", className: "away" },
  abandoned: { label: "Needs attention", short: "Review", color: "#b69cff", className: "abandoned" }
};

const zoneMeta = {
  "Quiet Wing": { tag: "Silent", detail: "Deep focus", icon: BookOpen },
  "Window Row": { tag: "Bright", detail: "Natural light", icon: Sun },
  Reference: { tag: "Research", detail: "Near collections", icon: Search },
  "Group Study": { tag: "Social", detail: "Collaboration", icon: Users }
};

const initialDesks = [
  { id: "A1", zone: "Quiet Wing", x: 72, y: 78 },
  { id: "A2", zone: "Quiet Wing", x: 154, y: 78 },
  { id: "A3", zone: "Quiet Wing", x: 236, y: 78 },
  { id: "A4", zone: "Quiet Wing", x: 318, y: 78 },
  { id: "B1", zone: "Window Row", x: 72, y: 174 },
  { id: "B2", zone: "Window Row", x: 154, y: 174 },
  { id: "B3", zone: "Window Row", x: 236, y: 174 },
  { id: "B4", zone: "Window Row", x: 318, y: 174 },
  { id: "C1", zone: "Reference", x: 480, y: 88 },
  { id: "C2", zone: "Reference", x: 562, y: 88 },
  { id: "C3", zone: "Reference", x: 480, y: 184 },
  { id: "C4", zone: "Reference", x: 562, y: 184 },
  { id: "D1", zone: "Group Study", x: 420, y: 342 },
  { id: "D2", zone: "Group Study", x: 520, y: 342 },
  { id: "D3", zone: "Group Study", x: 620, y: 342 }
].map((desk) => ({ ...desk, status: "free" }));

const demoEvents = [
  { id: "demo-1", desk_id: "C2", event_type: "released", details: "Desk became available", created_at: Date.now() - 8 * 60000 },
  { id: "demo-2", desk_id: "B3", event_type: "returned", details: "Student returned", created_at: Date.now() - 18 * 60000 },
  { id: "demo-3", desk_id: "A4", event_type: "checked_in", details: "New study session", created_at: Date.now() - 31 * 60000 }
];

function readLocalState(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

function normalizeDesks(saved) {
  if (!Array.isArray(saved)) return initialDesks;
  return initialDesks.map((base) => {
    const stored = saved.find((desk) => desk?.id === base.id);
    if (!stored || !statusMeta[stored.status]) return base;
    return { ...base, ...stored, x: base.x, y: base.y, zone: base.zone };
  });
}

function formatDuration(ms) {
  if (!ms || ms <= 0) return "Due now";
  const totalMinutes = Math.ceil(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (!hours) return `${minutes} min`;
  return `${hours} hr ${minutes ? `${minutes} min` : ""}`.trim();
}

function formatTime(timestamp) {
  if (!timestamp) return "Never";
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(timestamp);
}

function formatEvent(value) {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function Logo() {
  return (
    <div className="brand">
      <div className="brand-mark">
        <span />
        <span />
        <span />
      </div>
      <div>
        <strong>DeskGuard</strong>
        <small>Campus Library</small>
      </div>
    </div>
  );
}

function Sidebar({ open, onClose, activeSection, onSectionChange, onResetDemo }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const navItems = [
    { id: "explore", label: "Explore seats", icon: LayoutDashboard },
    { id: "activity", label: "Live activity", icon: Activity },
    { id: "librarian", label: "Librarian desk", icon: ShieldCheck }
  ];

  return (
    <>
      <div className={`sidebar-backdrop ${open ? "visible" : ""}`} onClick={onClose} />
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-head">
          <Logo />
          <button className="icon-button sidebar-close" onClick={onClose} aria-label="Close navigation">
            <X size={18} />
          </button>
        </div>

        <nav className="main-nav" aria-label="Main navigation">
          <p>Workspace</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={activeSection === item.id ? "active" : ""}
                onClick={() => {
                  onSectionChange(item.id);
                  onClose();
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
                {item.id === "explore" && <span className="nav-badge">Live</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-card">
          <div className="sidebar-card-icon">
            <Sparkles size={18} />
          </div>
          <strong>Smart seat guidance</strong>
          <p>Choose a free desk and DeskGuard will keep it protected while you study.</p>
          <div className="mini-progress">
            <span style={{ width: "76%" }} />
          </div>
          <small>System performance 99.9%</small>
          <button className="reset-demo" onClick={onResetDemo}>
            <RotateCcw size={14} />
            Reset demo
          </button>
        </div>

        <div className="profile-area">
          {profileOpen && (
            <div className="profile-popover">
              <strong>Local demo account</strong>
              <span>Your desk activity is stored only in this browser.</span>
              <button onClick={() => {
                onResetDemo();
                setProfileOpen(false);
              }}>
                <RotateCcw size={14} />
                Clear local activity
              </button>
            </div>
          )}
          <div className="profile-chip">
            <div className="avatar">AR</div>
            <div>
              <strong>Alex Rivera</strong>
              <span>Student access</span>
            </div>
            <button
              className="profile-menu-button"
              onClick={() => setProfileOpen((current) => !current)}
              aria-label="Open profile menu"
              aria-expanded={profileOpen}
            >
              <MoreHorizontal size={18} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

function Topbar({
  theme,
  onThemeToggle,
  onMenu,
  lastUpdated,
  onRefresh,
  refreshing,
  notifications,
  notificationsOpen,
  onToggleNotifications
}) {
  const [locationOpen, setLocationOpen] = useState(false);

  useEffect(() => {
    function closeLocation(event) {
      if (event.key === "Escape") setLocationOpen(false);
    }
    window.addEventListener("keydown", closeLocation);
    return () => window.removeEventListener("keydown", closeLocation);
  }, []);

  return (
    <header className="app-topbar">
      <button className="icon-button mobile-menu" onClick={onMenu} aria-label="Open navigation">
        <Menu size={20} />
      </button>
      <div className="location-switcher">
        <span>Current location</span>
        <button
          onClick={() => setLocationOpen((current) => !current)}
          aria-expanded={locationOpen}
          aria-haspopup="dialog"
        >
          Main Library · Level 2
          <ChevronRight size={15} />
        </button>
        {locationOpen && (
          <div className="location-popover" role="dialog" aria-label="Library location">
            <div><Map size={17} /></div>
            <p>
              <strong>Main Library · Level 2</strong>
              <span>This demo floor is live and ready to use.</span>
            </p>
            <CheckCircle2 size={18} />
          </div>
        )}
      </div>
      <div className="topbar-actions">
        <div className="live-indicator">
          <span />
          Live · updated {lastUpdated}
        </div>
        <button className="icon-button" onClick={onRefresh} aria-label="Refresh data" title="Refresh">
          <RefreshCw size={18} className={refreshing ? "spin" : ""} />
        </button>
        <button className="icon-button" onClick={onThemeToggle} aria-label="Toggle color theme">
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button
          className="icon-button notification-button"
          aria-label="Notifications"
          aria-expanded={notificationsOpen}
          onClick={onToggleNotifications}
        >
          <Bell size={18} />
          {notifications.length > 0 && <span />}
        </button>
        {notificationsOpen && (
          <div className="notification-popover">
            <div className="popover-head">
              <div><span>DeskGuard concierge</span><strong>Notifications</strong></div>
              <span>{notifications.length} new</span>
            </div>
            {notifications.map((item) => (
              <div className="notification-item" key={item.id}>
                <div><Sparkles size={15} /></div>
                <p><strong>{item.title}</strong><span>{item.message}</span></p>
              </div>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  detail,
  tone,
  trend,
  active,
  progress,
  onClick
}) {
  return (
    <button
      type="button"
      className={`metric-card ${tone} ${active ? "active" : ""}`}
      onClick={onClick}
      aria-pressed={active}
    >
      <div className="metric-card-top">
        <div className="metric-icon">
          <Icon size={20} />
        </div>
        {trend && (
          <span className="trend">
            <ArrowUpRight size={13} />
            {trend}
          </span>
        )}
      </div>
      <div className="metric-copy">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>
      <div className="metric-progress" aria-hidden="true">
        <span style={{ width: `${progress > 0 ? Math.max(4, Math.min(progress, 100)) : 0}%` }} />
      </div>
      <span className="metric-cta">{active ? "Showing" : "View desks"}<ChevronRight size={14} /></span>
    </button>
  );
}

function Filters({ zones, zone, status, query, onZone, onStatus, onQuery, onClear }) {
  return (
    <div className="filter-bar">
      <div className="search-box">
        <Search size={18} />
        <input
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Search desk or zone..."
          aria-label="Search desks"
        />
        <kbd>⌘ K</kbd>
      </div>
      <select value={zone} onChange={(event) => onZone(event.target.value)} aria-label="Filter by zone">
        <option value="all">All zones</option>
        {zones.map((item) => (
          <option key={item} value={item}>{item}</option>
        ))}
      </select>
      <select value={status} onChange={(event) => onStatus(event.target.value)} aria-label="Filter by status">
        <option value="all">Any status</option>
        {Object.entries(statusMeta).map(([key, meta]) => (
          <option key={key} value={key}>{meta.label}</option>
        ))}
      </select>
      {(query || zone !== "all" || status !== "all") && (
        <button className="clear-filter" onClick={onClear}>
          <X size={15} /> Clear
        </button>
      )}
    </div>
  );
}

function DeskMap({ desks, selectedDeskId, onSelectDesk }) {
  return (
    <div className="map-stage">
      <div className="map-toolbar">
        <div>
          <LocateFixed size={16} />
          Level 2 floor plan
        </div>
        <span>North ↑</span>
      </div>
      <svg viewBox="0 0 760 470" role="img" aria-label="Interactive live library desk map">
        <defs>
          <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" fill="none" stroke="currentColor" strokeOpacity=".035" />
          </pattern>
          <filter id="deskShadow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="6" stdDeviation="7" floodOpacity=".14" />
          </filter>
        </defs>
        <rect x="12" y="14" width="736" height="438" rx="24" className="floor-base" />
        <rect x="12" y="14" width="736" height="438" rx="24" fill="url(#grid)" className="floor-grid" />
        <path d="M392 33v265M32 310h328M392 284h336" className="floor-wall" />
        <path d="M360 310v42M392 240h38M620 284v38" className="door-gap" />
        <rect x="36" y="354" width="252" height="62" rx="10" className="shelves" />
        <path d="M55 368h214M55 382h214M55 396h214" className="shelf-lines" />
        <rect x="658" y="48" width="50" height="188" rx="16" className="window" />
        <path d="M670 66v152M684 66v152M698 66v152" className="window-lines" />
        <text x="42" y="56" className="zone-label">QUIET WING</text>
        <text x="42" y="334" className="zone-label">COLLECTIONS</text>
        <text x="418" y="56" className="zone-label">REFERENCE</text>
        <text x="418" y="318" className="zone-label">GROUP STUDY</text>

        {desks.map((desk) => {
          const meta = statusMeta[desk.status] || statusMeta.free;
          const selected = selectedDeskId === desk.id;
          return (
            <g
              key={desk.id}
              className={`desk-node ${meta.className} ${selected ? "selected" : ""}`}
              role="button"
              tabIndex="0"
              aria-label={`Desk ${desk.id}, ${meta.label}`}
              onClick={() => onSelectDesk(desk.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelectDesk(desk.id);
                }
              }}
              transform={`translate(${desk.x}, ${desk.y + 8})`}
            >
              <rect width="62" height="48" rx="12" fill={meta.color} filter="url(#deskShadow)" />
              <path d="M12 13h38v20H12z" className="desk-surface" />
              <circle cx="51" cy="10" r="5" className="status-dot" />
              <text x="31" y="31" textAnchor="middle">{desk.id}</text>
              {selected && <rect x="-5" y="-5" width="72" height="58" rx="16" className="selection-ring" />}
            </g>
          );
        })}
      </svg>
      <div className="map-legend">
        {Object.entries(statusMeta).map(([key, meta]) => (
          <span key={key}><i style={{ background: meta.color }} />{meta.short}</span>
        ))}
      </div>
    </div>
  );
}

function DeskList({ desks, selectedDeskId, onSelectDesk }) {
  return (
    <div className="desk-list">
      {desks.map((desk) => {
        const meta = statusMeta[desk.status] || statusMeta.free;
        const ZoneIcon = zoneMeta[desk.zone]?.icon || Map;
        return (
          <button
            key={desk.id}
            className={`desk-list-card ${selectedDeskId === desk.id ? "selected" : ""}`}
            onClick={() => onSelectDesk(desk.id)}
          >
            <div className={`desk-list-icon ${meta.className}`}><Grid2X2 size={22} /></div>
            <div className="desk-list-main">
              <span className={`status-label ${meta.className}`}><i />{meta.label}</span>
              <strong>Desk {desk.id}</strong>
              <small><ZoneIcon size={14} />{desk.zone} · {zoneMeta[desk.zone]?.detail}</small>
            </div>
            <div className="desk-list-meta">
              <strong>{desk.status === "free" ? "Ready now" : desk.studentName || "Review required"}</strong>
              <small>{desk.expiresAt ? formatDuration(desk.expiresAt - Date.now()) : "No time limit"}</small>
            </div>
            <ChevronRight size={18} />
          </button>
        );
      })}
    </div>
  );
}

function QrVisual({ id }) {
  return (
    <div className="qr-visual" aria-label={`QR station code for desk ${id}`}>
      <span /><span /><span />
      <QrCode size={26} />
    </div>
  );
}

function DeskDrawer({ desk, busy, onAction, onReset, onClose }) {
  const [studentName, setStudentName] = useState("");
  if (!desk) return null;
  const meta = statusMeta[desk.status] || statusMeta.free;
  const remaining = desk.expiresAt ? desk.expiresAt - Date.now() : 0;
  const ZoneIcon = zoneMeta[desk.zone]?.icon || Map;

  function submit(event) {
    event.preventDefault();
    onAction("check-in", desk.id, { studentName });
    setStudentName("");
  }

  return (
    <aside className="desk-drawer">
      <div className="drawer-head">
        <div>
          <span className={`status-label ${meta.className}`}><i />{meta.label}</span>
          <h2>Desk {desk.id}</h2>
          <p><ZoneIcon size={15} />{desk.zone} · {zoneMeta[desk.zone]?.tag}</p>
        </div>
        <button className="icon-button" onClick={onClose} aria-label="Close desk details"><X size={18} /></button>
      </div>

      <div className="desk-preview">
        <div className={`preview-desk ${meta.className}`}>
          <span>{desk.id}</span>
          <i />
        </div>
        <div className="preview-copy">
          <span>Station features</span>
          <div><Zap size={15} />Power outlet</div>
          <div><Wifi size={15} />High-speed Wi-Fi</div>
        </div>
        <QrVisual id={desk.id} />
      </div>

      {desk.status === "free" ? (
        <form className="booking-form" onSubmit={submit}>
          <div className="form-heading">
            <span>Reserve this desk</span>
            <small>Instant check-in</small>
          </div>
          <label htmlFor="studentName">Your name</label>
          <input
            id="studentName"
            value={studentName}
            onChange={(event) => setStudentName(event.target.value)}
            placeholder="Enter your full name"
          />
          <button className="primary-action" type="submit" disabled={busy || !studentName.trim()}>
            {busy ? <LoaderCircle className="spin" size={18} /> : <Check size={18} />}
            Check in to Desk {desk.id}
          </button>
          <p className="form-note"><ShieldCheck size={15} /> Your seat is protected for short breaks.</p>
        </form>
      ) : desk.status === "abandoned" ? (
        <div className="review-card">
          <div className="attention-note">
            <AlertTriangle size={17} />
            This desk must be checked before another student can use it.
          </div>
          <p>The previous session expired. A librarian can clear the station after confirming it is available.</p>
          <button className="primary-action" onClick={() => onReset(desk.id)} disabled={busy}>
            {busy ? <LoaderCircle className="spin" size={18} /> : <RotateCcw size={18} />}
            Reset and make available
          </button>
        </div>
      ) : (
        <div className="session-card">
          <div className="session-user">
            <div className="avatar small">{desk.studentName?.slice(0, 2).toUpperCase()}</div>
            <div><span>Current student</span><strong>{desk.studentName}</strong></div>
          </div>
          <div className="session-stats">
            <div><span>Checked in</span><strong>{formatTime(desk.checkedInAt)}</strong></div>
            <div><span>{desk.status === "away" ? "Return within" : "Next check"}</span><strong>{formatDuration(remaining)}</strong></div>
          </div>
          {desk.needsConfirmation && (
            <div className="attention-note"><AlertTriangle size={17} />Presence confirmation is due.</div>
          )}
          <div className="drawer-actions">
            {desk.status === "occupied" && (
              <>
                <button onClick={() => onAction("still-here", desk.id)} disabled={busy}><CheckCircle2 size={17} />Still here</button>
                <button onClick={() => onAction("away", desk.id)} disabled={busy}><Clock3 size={17} />Take a break</button>
              </>
            )}
            {desk.status === "away" && (
              <button className="wide" onClick={() => onAction("return", desk.id)} disabled={busy}><TimerReset size={17} />I'm back</button>
            )}
            <button className="danger wide" onClick={() => onAction("release", desk.id)} disabled={busy}><LogOut size={17} />Release desk</button>
          </div>
        </div>
      )}
    </aside>
  );
}

function ActivityPanel({ events }) {
  const [expanded, setExpanded] = useState(false);
  const icons = {
    checked_in: CheckCircle2,
    away_started: Clock3,
    returned: TimerReset,
    still_here: ShieldCheck,
    released: DoorOpen,
    librarian_reset: RotateCcw,
    auto_abandoned: AlertTriangle
  };
  return (
    <section className="activity-panel" id="activity">
      <div className="section-title">
        <div><span>Real-time feed</span><h2>Recent activity</h2></div>
        <button onClick={() => setExpanded((current) => !current)}>
          {expanded ? "Show less" : "View all"} <ChevronRight size={16} />
        </button>
      </div>
      <div className="activity-list">
        {events.slice(0, expanded ? events.length : 6).map((event) => {
          const Icon = icons[event.event_type] || Activity;
          return (
            <article key={event.id}>
              <div className={`event-icon ${event.event_type}`}><Icon size={17} /></div>
              <div><strong>{formatEvent(event.event_type)}</strong><span>Desk {event.desk_id}{event.details ? ` · ${event.details}` : ""}</span></div>
              <time>{formatTime(event.created_at)}</time>
            </article>
          );
        })}
        {!events.length && <div className="empty-feed">Activity will appear here as desks are used.</div>}
      </div>
    </section>
  );
}

function LibrarianPanel({ abandoned, busy, onReset }) {
  return (
    <section className="librarian-panel" id="librarian">
      <div className="section-title">
        <div><span>Operations</span><h2>Attention queue</h2></div>
        <span className="queue-count">{abandoned.length} open</span>
      </div>
      {abandoned.length ? (
        <div className="attention-list">
          {abandoned.map((desk) => (
            <article key={desk.id}>
              <div className="attention-icon"><AlertTriangle size={18} /></div>
              <div>
                <strong>Desk {desk.id}</strong>
                <span>{desk.studentName} · flagged {formatTime(desk.abandonedAt)}</span>
              </div>
              <button onClick={() => onReset(desk.id)} disabled={busy}><RotateCcw size={15} />Reset</button>
            </article>
          ))}
        </div>
      ) : (
        <div className="all-clear">
          <div><ShieldCheck size={24} /></div>
          <strong>Everything looks good</strong>
          <span>No desks need librarian attention right now.</span>
        </div>
      )}
    </section>
  );
}

function Toast({ toast, onClose }) {
  if (!toast) return null;
  return (
    <div className={`toast ${toast.type}`}>
      {toast.type === "error" ? <AlertTriangle size={19} /> : <CheckCircle2 size={19} />}
      <div><strong>{toast.type === "error" ? "Something went wrong" : "Desk updated"}</strong><span>{toast.message}</span></div>
      <button onClick={onClose} aria-label="Dismiss notification"><X size={16} /></button>
    </div>
  );
}

function App() {
  const [desks, setDesks] = useState(() => normalizeDesks(readLocalState("deskguard-desks", initialDesks)));
  const [selectedDeskId, setSelectedDeskId] = useState(null);
  const [events, setEvents] = useState(() => readLocalState("deskguard-events", demoEvents));
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState(null);
  const [zone, setZone] = useState("all");
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");
  const [view, setView] = useState("map");
  const [theme, setTheme] = useState(() => localStorage.getItem("deskguard-theme") || "light");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("explore");
  const [lastUpdated, setLastUpdated] = useState("now");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [, setClock] = useState(Date.now());

  const selectedDesk = desks.find((desk) => desk.id === selectedDeskId) || null;
  const zones = useMemo(() => [...new Set(desks.map((desk) => desk.zone))], [desks]);
  const abandoned = useMemo(() => desks.filter((desk) => desk.status === "abandoned"), [desks]);
  const counts = useMemo(() => desks.reduce((acc, desk) => {
    acc[desk.status] = (acc[desk.status] || 0) + 1;
    return acc;
  }, {}), [desks]);
  const filteredDesks = useMemo(() => desks.filter((desk) => {
    const matchesZone = zone === "all" || desk.zone === zone;
    const matchesStatus = status === "all" || desk.status === status;
    const haystack = `${desk.id} ${desk.zone}`.toLowerCase();
    return matchesZone && matchesStatus && haystack.includes(query.toLowerCase());
  }), [desks, query, status, zone]);
  const occupancy = desks.length ? Math.round((((counts.occupied || 0) + (counts.away || 0)) / desks.length) * 100) : 0;
  const recommendedDesk = useMemo(() => {
    const freeDesks = desks.filter((desk) => desk.status === "free");
    return freeDesks.find((desk) => desk.zone === "Window Row")
      || freeDesks.find((desk) => desk.zone === "Quiet Wing")
      || freeDesks[0]
      || null;
  }, [desks]);
  const notifications = useMemo(() => {
    const items = [];
    if (recommendedDesk) {
      items.push({
        id: "recommendation",
        title: `Desk ${recommendedDesk.id} is our top pick`,
        message: `${recommendedDesk.zone} is open now with power and fast Wi-Fi.`
      });
    }
    if (counts.away) {
      items.push({
        id: "away",
        title: `${counts.away} protected ${counts.away === 1 ? "seat" : "seats"}`,
        message: "These students are on a timed break."
      });
    }
    if (counts.abandoned) {
      items.push({
        id: "review",
        title: "A desk needs attention",
        message: "Open the librarian desk to review it."
      });
    }
    return items;
  }, [counts.abandoned, counts.away, recommendedDesk]);

  function load({ quiet = false } = {}) {
    if (!quiet) setRefreshing(true);
    window.setTimeout(() => {
      setLastUpdated("now");
      setRefreshing(false);
    }, quiet ? 0 : 350);
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const expired = desks.filter((desk) =>
      (desk.status === "occupied" || desk.status === "away")
      && desk.expiresAt
      && desk.expiresAt <= Date.now()
    );
    if (!expired.length) return;
    const abandonedAt = Date.now();
    setDesks((current) => current.map((desk) =>
      expired.some((item) => item.id === desk.id)
        ? { ...desk, status: "abandoned", abandonedAt, needsConfirmation: true }
        : desk
    ));
    setEvents((current) => [
      ...expired.map((desk) => ({
        id: `${desk.id}-${abandonedAt}`,
        desk_id: desk.id,
        event_type: "auto_abandoned",
        details: "Session timer expired",
        created_at: abandonedAt
      })),
      ...current
    ].slice(0, 40));
  }, [desks]);

  useEffect(() => {
    localStorage.setItem("deskguard-desks", JSON.stringify(desks));
  }, [desks]);

  useEffect(() => {
    localStorage.setItem("deskguard-events", JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("deskguard-theme", theme);
  }, [theme]);

  useEffect(() => {
    function shortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.querySelector(".search-box input")?.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    function closeOverlays(event) {
      if (event.key !== "Escape") return;
      setSidebarOpen(false);
      setNotificationsOpen(false);
      setSelectedDeskId(null);
    }
    window.addEventListener("keydown", closeOverlays);
    return () => window.removeEventListener("keydown", closeOverlays);
  }, []);

  useEffect(() => {
    function syncNavigation() {
      const page = document.documentElement;
      const atPageEnd = window.scrollY + window.innerHeight >= page.scrollHeight - 2;

      if (!atPageEnd) {
        setActiveSection("explore");
      } else if (activeSection === "explore") {
        setActiveSection("activity");
      }
    }

    syncNavigation();
    window.addEventListener("scroll", syncNavigation, { passive: true });
    return () => window.removeEventListener("scroll", syncNavigation);
  }, [activeSection]);

  function addEvent(deskId, eventType, details = "") {
    setEvents((current) => [{
      id: `${deskId}-${Date.now()}`,
      desk_id: deskId,
      event_type: eventType,
      details,
      created_at: Date.now()
    }, ...current].slice(0, 40));
  }

  function handleAction(action, deskId, payload) {
    setBusy(true);
    window.setTimeout(() => {
      const now = Date.now();
      setDesks((current) => current.map((desk) => {
        if (desk.id !== deskId) return desk;
        if (action === "check-in") {
          return {
            ...desk,
            status: "occupied",
            studentName: payload.studentName.trim(),
            checkedInAt: now,
            lastConfirmedAt: now,
            expiresAt: now + 2 * 60 * 60 * 1000,
            abandonedAt: null,
            needsConfirmation: false
          };
        }
        if (action === "away") {
          return { ...desk, status: "away", awayStartedAt: now, expiresAt: now + 20 * 60 * 1000 };
        }
        if (action === "return" || action === "still-here") {
          return {
            ...desk,
            status: "occupied",
            awayStartedAt: null,
            lastConfirmedAt: now,
            expiresAt: now + 2 * 60 * 60 * 1000,
            needsConfirmation: false
          };
        }
        if (action === "release") return { ...initialDesks.find((item) => item.id === deskId) };
        return desk;
      }));
      const eventTypes = {
        "check-in": "checked_in",
        away: "away_started",
        return: "returned",
        "still-here": "still_here",
        release: "released"
      };
      addEvent(deskId, eventTypes[action], action === "check-in" ? payload.studentName.trim() : "");
      const messages = {
        "check-in": `You are checked in at Desk ${deskId}.`,
        away: `Desk ${deskId} is protected while you are away.`,
        return: `Welcome back to Desk ${deskId}.`,
        "still-here": `Presence confirmed at Desk ${deskId}.`,
        release: `Desk ${deskId} is available again.`
      };
      setToast({ type: "success", message: messages[action] });
      if (action === "release") setSelectedDeskId(null);
      setBusy(false);
      setLastUpdated("now");
    }, 280);
  }

  function handleReset(deskId) {
    setBusy(true);
    window.setTimeout(() => {
      setDesks((current) => current.map((desk) =>
        desk.id === deskId ? { ...initialDesks.find((item) => item.id === deskId) } : desk
      ));
      addEvent(deskId, "librarian_reset");
      setToast({ type: "success", message: `Desk ${deskId} has been reset.` });
      setBusy(false);
    }, 280);
  }

  function resetDemo() {
    setDesks(initialDesks);
    setEvents(demoEvents);
    setSelectedDeskId(null);
    setToast({ type: "success", message: "The demo has been reset to a fresh floor." });
  }

  function chooseRecommendedDesk() {
    if (!recommendedDesk) {
      setToast({ type: "error", message: "Every desk is currently in use." });
      return;
    }
    setSelectedDeskId(recommendedDesk.id);
    setZone("all");
    setStatus("all");
    setQuery("");
    document.querySelector(".explorer")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function filterFromMetric(nextStatus) {
    setStatus((current) => current === nextStatus ? "all" : nextStatus);
    setZone("all");
    setQuery("");
    setSelectedDeskId(null);
    document.querySelector(".explorer")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function navigate(section) {
    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";

    if (section !== "explore") {
      document.getElementById(section)?.scrollIntoView({ behavior: "auto", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }

    root.style.scrollBehavior = previousScrollBehavior;
    setActiveSection(section);
  }

  return (
    <div className="app-shell">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeSection={activeSection}
        onSectionChange={navigate}
        onResetDemo={resetDemo}
      />
      <div className="app-main">
        <Topbar
          theme={theme}
          onThemeToggle={() => setTheme((current) => current === "dark" ? "light" : "dark")}
          onMenu={() => setSidebarOpen(true)}
          lastUpdated={lastUpdated}
          onRefresh={() => load()}
          refreshing={refreshing}
          notifications={notifications}
          notificationsOpen={notificationsOpen}
          onToggleNotifications={() => setNotificationsOpen((current) => !current)}
        />

        <main className="content">
          <section className="hero">
            <div>
              <span className="eyebrow"><span />Live floor intelligence</span>
              <h1>Find your perfect<br /><em>place to focus.</em></h1>
              <p>See live availability, reserve a desk in seconds, and study without interruptions.</p>
              <div className="hero-actions">
                <button className="hero-primary" onClick={chooseRecommendedDesk}>
                  <Sparkles size={17} />
                  Find my best seat
                </button>
                <span>
                  <ShieldCheck size={16} />
                  Private, instant, no sign-up
                </span>
              </div>
            </div>
            <div className="hero-stat">
              <div className="occupancy-ring" style={{ "--progress": `${occupancy * 3.6}deg` }}>
                <span>{occupancy}%</span>
              </div>
              <div><strong>Floor occupancy</strong><span>{(counts.occupied || 0) + (counts.away || 0)} of {desks.length} desks active</span></div>
            </div>
          </section>

          <section className="metrics">
            <MetricCard
              icon={CheckCircle2}
              label="Available now"
              value={counts.free || 0}
              detail={`of ${desks.length} total desks`}
              tone="mint"
              trend="Live"
              progress={((counts.free || 0) / desks.length) * 100}
              active={status === "free"}
              onClick={() => filterFromMetric("free")}
            />
            <MetricCard
              icon={Users}
              label="Currently in use"
              value={counts.occupied || 0}
              detail={`${occupancy}% floor occupancy`}
              tone="coral"
              progress={((counts.occupied || 0) / desks.length) * 100}
              active={status === "occupied"}
              onClick={() => filterFromMetric("occupied")}
            />
            <MetricCard
              icon={Clock3}
              label="On a break"
              value={counts.away || 0}
              detail="Seats temporarily held"
              tone="gold"
              progress={((counts.away || 0) / desks.length) * 100}
              active={status === "away"}
              onClick={() => filterFromMetric("away")}
            />
            <MetricCard
              icon={AlertTriangle}
              label="Needs review"
              value={counts.abandoned || 0}
              detail="Librarian attention"
              tone="violet"
              progress={((counts.abandoned || 0) / desks.length) * 100}
              active={status === "abandoned"}
              onClick={() => filterFromMetric("abandoned")}
            />
          </section>

          <section className="explorer">
            <div className="explorer-head">
              <div><span>Explore level 2</span><h2>Choose a desk</h2></div>
              <div className="view-toggle" aria-label="Choose view">
                <button className={view === "map" ? "active" : ""} onClick={() => setView("map")}><Map size={16} />Map</button>
                <button className={view === "list" ? "active" : ""} onClick={() => setView("list")}><List size={16} />List</button>
              </div>
            </div>
            <Filters
              zones={zones}
              zone={zone}
              status={status}
              query={query}
              onZone={setZone}
              onStatus={setStatus}
              onQuery={setQuery}
              onClear={() => { setZone("all"); setStatus("all"); setQuery(""); }}
            />
            <div className={`explorer-body ${selectedDesk ? "with-drawer" : ""}`}>
              <div className="view-area">
                {refreshing && !desks.length ? (
                  <div className="loading-state"><LoaderCircle className="spin" /><span>Loading live floor...</span></div>
                ) : !filteredDesks.length ? (
                  <div className="no-results"><Search size={28} /><strong>No desks match</strong><span>Try changing your filters.</span></div>
                ) : view === "map" ? (
                  <DeskMap desks={filteredDesks} selectedDeskId={selectedDeskId} onSelectDesk={setSelectedDeskId} />
                ) : (
                  <DeskList desks={filteredDesks} selectedDeskId={selectedDeskId} onSelectDesk={setSelectedDeskId} />
                )}
              </div>
              {selectedDesk && (
                <DeskDrawer
                  desk={selectedDesk}
                  busy={busy}
                  onAction={handleAction}
                  onReset={handleReset}
                  onClose={() => setSelectedDeskId(null)}
                />
              )}
            </div>
          </section>

          <div className="lower-grid">
            <ActivityPanel events={events} />
            <LibrarianPanel abandoned={abandoned} busy={busy} onReset={handleReset} />
          </div>
          <footer><Logo /><p>Designed for calmer, fairer campus spaces.</p><span>DeskGuard · Live operations</span></footer>
        </main>
      </div>
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
