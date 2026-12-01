import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MapPinned, RefreshCw, Route, Navigation } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useSocketEvent } from "../../../shared/context/SocketContext";
import { PageHeader, Btn, inputCls } from "../common/ui";
import { getalltrackingsessions,  getsessionpoints, getvisitmarkers } from "../../shared/services/apiadmintracking/trackingService";

// ---- helpers ----------------------------------------------------------------

const todayIST = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

const fmtTime = (iso) =>
  iso
    ? new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" })
    : "—";

const fmtDuration = (sec = 0) => {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

const liveSeconds = (s) =>
  s.status === "Active" ? Math.max(0, Math.round((Date.now() - new Date(s.startTime)) / 1000)) : s.durationSeconds || 0;

const errMsg = (e) => e?.response?.data?.message || e?.message || "Something went wrong";

const OUTCOME_COLORS = {
  Onboarded: "#00C9B1",
  Interested: "#0A5BFF",
  "Follow-up": "#F5A524",
  "Not Interested": "#D93036",
  "Not Available": "#9AA9C2",
};

const visitIcon = (n, color) =>
  L.divIcon({
    className: "",
    html: `<div style="width:28px;height:28px;border-radius:50%;background:${color};color:#fff;border:3px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;font:700 12px/1 sans-serif">${Number(n)}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });

// Fits the map when `fitKey` changes (not on every live refresh, so panning isn't interrupted)
function FitBounds({ positions, fitKey }) {
  const map = useMap();
  useEffect(() => {
    if (!positions.length) return;
    if (positions.length === 1) map.setView(positions[0], 16);
    else map.fitBounds(positions, { padding: [40, 40] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey]);
  return null;
}

function VisitPopup({ v }) {
  return (
    <div style={{ minWidth: 170 }}>
      <strong>{v.seq}. {v.dealerName || "Dealer"}</strong>
      <div>{[v.leadId, v.omc].filter(Boolean).join(" · ")}</div>
      <div style={{ color: OUTCOME_COLORS[v.outcome] || "#555", fontWeight: 600 }}>
        {v.outcome} · {fmtTime(v.visitedAt)}
      </div>
      {v.onSite === true && <div>On site</div>}
      {v.onSite === false && v.distanceFromDealer != null && (
        <div style={{ color: "#9A6B00" }}>Logged {Math.round(v.distanceFromDealer)} m from the dealer</div>
      )}
      {v.followUpDate && <div>Follow up on {v.followUpDate}</div>}
      {v.notes && <div style={{ marginTop: 4 }}>{v.notes}</div>}
      {v.source === "visit" && (
        <div style={{ marginTop: 4, color: "#9A6B00" }}>
          Dealer has no saved location: pin is where the visit was logged
        </div>
      )}
    </div>
  );
}

// ---- page -------------------------------------------------------------------

export default function FieldTrackingPage() {
  const [sessions, setSessions] = useState([]);
  const [listError, setListError] = useState(null);
  const [date, setDate] = useState(todayIST());
  const [selected, setSelected] = useState(null);
  const [points, setPoints] = useState([]);
  const [visits, setVisits] = useState([]);
  const [trailLoading, setTrailLoading] = useState(false);
  const [trailError, setTrailError] = useState(null);
  const listSeq = useRef(0);
  const trailSeq = useRef(0);

  const isToday = date === todayIST();
  const selId = selected?._id;
  const selEmployeeId = selected?.employeeId;
  const selDate = selected?.date;

  // ---- session list (sidebar) ----
  const load = useCallback(async () => {
    const mine = ++listSeq.current;
    try {
      const res = await getalltrackingsessions({ first: 0, rows: 100, globalfilter: "", date });
      if (mine !== listSeq.current) return; // ignore stale responses
      setSessions(res?.resdata || []);
      setListError(null);
    } catch (e) {
      console.error("Error fetching sessions:", e);
      if (mine === listSeq.current) { setSessions([]); setListError(errMsg(e)); }
    }
  }, [date]);

  useEffect(() => { load(); }, [load]);

  // auto-refresh the list every 30 s when looking at today
  useEffect(() => {
    if (!isToday) return;
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  }, [isToday, load]);

  // a different date means a different set of sessions
  useEffect(() => { setSelected(null); }, [date]);

  // ---- trail + visits for the selected session ----
  const loadTrail = useCallback(async ({ silent = false } = {}) => {
    if (!selId) { setPoints([]); setVisits([]); setTrailError(null); return; }
    const mine = ++trailSeq.current;
    if (!silent) setTrailLoading(true);
    try {
      // visits are a bonus layer: if they fail, the trail must still show
      const [res, visitRes] = await Promise.all([
        getsessionpoints({ sessionId: selId }),
        getvisitmarkers({ employeeId: selEmployeeId, date: selDate }).catch((e) => {
          console.error("Error fetching visits:", e);
          return null;
        }),
      ]);
      if (mine !== trailSeq.current) return;
      setPoints(res?.resdata || []);
      if (res?.session) setSelected((cur) => (cur && cur._id === res.session._id ? { ...cur, ...res.session } : cur));
      if (visitRes) setVisits(visitRes.markers || []);
      setTrailError(null);
    } catch (e) {
      console.error("Error fetching trail:", e);
      if (mine === trailSeq.current) { setPoints([]); setVisits([]); setTrailError(errMsg(e)); }
    } finally {
      if (mine === trailSeq.current) setTrailLoading(false);
    }
  }, [selId, selEmployeeId, selDate]);

  useEffect(() => { setVisits([]); setPoints([]); loadTrail(); }, [loadTrail]);

  // live refresh of the trail while the session is active
  const selStatus = selected?.status;
  useEffect(() => {
    if (selStatus !== "Active") return;
    const id = setInterval(() => loadTrail({ silent: true }), 15000);
    return () => clearInterval(id);
  }, [selStatus, loadTrail]);

  // instant refresh when a field ping arrives
  useSocketEvent("field:ping", () => { load(); loadTrail({ silent: true }); });

  const positions = useMemo(() => points.map((p) => [p.latitude, p.longitude]), [points]);
  const fitPositions = useMemo(
    () => [...positions, ...visits.map((v) => [v.latitude, v.longitude])],
    [positions, visits]
  );
  const fitKey = `${selId || "none"}|${positions.length > 0}`;

  const firstPoint = points[0];
  const lastPoint = points[points.length - 1];
  const endGapMin =
    selected && selected.status !== "Active" && selected.endTime && lastPoint
      ? Math.round((new Date(selected.endTime) - new Date(lastPoint.timestamp)) / 60000)
      : 0;

  return (
    <div className="space-y-6">
      <PageHeader icon={MapPinned} title="Field Tracking" subtitle="Live location of field staff while they are checked in, routes and visits" actions={<Btn variant="light" icon={RefreshCw} onClick={() => { load(); loadTrail(); }}>Refresh</Btn>} />
      <div className="grid grid-cols-1 xl:grid-cols-[320px_1fr] gap-6">
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden h-fit">
          <div className="p-3 border-b border-slate-100 flex items-center gap-2"><input type="date" value={date} max={todayIST()} onChange={(e) => setDate(e.target.value)} className={inputCls} /></div>
          {listError && <p className="p-4 text-sm text-red-600">{listError}</p>}
          {!listError && !sessions.length && <p className="p-4 text-sm text-slate-500">No tracking data for this date. Locations are sent every few minutes by field staff who are checked in.</p>}
          {sessions.map((s) => (
            <button key={s._id} onClick={() => setSelected(s._id === selId ? null : s)} className={`w-full flex items-center gap-3 px-4 py-3 text-left ${selId === s._id ? "bg-indigo-50" : "hover:bg-slate-50"}`}>
              <span className="relative">
                <span className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 text-sm font-semibold flex items-center justify-center">{(s.employeeName || "?")[0].toUpperCase()}</span>
                <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full ring-2 ring-white ${s.status === "Active" ? "bg-emerald-500" : "bg-slate-300"}`} />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-medium text-slate-900 truncate">{s.employeeName || "Salesman"}</span>
                <span className="block text-xs text-slate-500">{fmtTime(s.startTime)} – {s.status === "Active" ? "now" : fmtTime(s.endTime)} · {s.totalPoints || 0} points</span>
              </span>
            </button>
          ))}
          {selected && trailLoading && <p className="p-4 border-t border-slate-100 text-sm text-slate-500">Loading trail…</p>}
          {selected && !trailLoading && trailError && <p className="p-4 border-t border-slate-100 text-sm text-red-600">{trailError}</p>}
          {selected && !trailLoading && !trailError && (
            <div className="p-4 border-t border-slate-100 text-sm space-y-2">
              <p className="font-semibold text-slate-900 flex items-center gap-2"><Route className="w-4 h-4" /> {(selected.totalDistanceKm || 0).toFixed(2)} km · {fmtDuration(liveSeconds(selected))} · {visits.length} visit(s)</p>
              {selected.address && <p className="text-xs text-slate-400">Home: {selected.address}</p>}
              {points.length === 0 && <p className="text-xs text-slate-500">No location points recorded.</p>}
              {endGapMin > 10 && (
                <p className="text-xs text-amber-700 bg-amber-50 rounded-lg p-2">No location points were received after {fmtTime(lastPoint.timestamp)}; the session was closed at {fmtTime(selected.endTime)}.</p>
              )}
              {visits.map((v) => (
                <div key={v.visitId} className="p-2 rounded-lg bg-slate-50">
                  <p className="font-medium flex items-center gap-2">
                    <span className="inline-block w-2.5 h-2.5 rounded-full shrink-0" style={{ background: OUTCOME_COLORS[v.outcome] || "#9AA9C2" }} />
                    {v.seq}. {v.dealerName || "Dealer"}
                  </p>
                  <p className="text-xs text-slate-500">{fmtTime(v.visitedAt)} · {[v.leadId, v.omc].filter(Boolean).join(" · ")} {v.outcome ? `· ${v.outcome}` : ""}</p>
                  {v.notes && <p className="text-xs text-slate-500 mt-1">{v.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden h-[70vh] relative">
          {!selected && (
            <div className="absolute inset-0 z-[500] pointer-events-none flex items-start justify-center pt-4">
              <span className="bg-white/90 text-slate-600 text-xs rounded-full px-3 py-1 shadow">Select a person on the left to see their trail and visits</span>
            </div>
          )}
          <MapContainer center={positions[0] || [13.0827, 80.2707]} zoom={11} style={{ height: "100%", width: "100%" }}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
            <FitBounds positions={fitPositions} fitKey={fitKey} />

            {positions.length > 0 && <Polyline positions={positions} pathOptions={{ color: "#4f46e5", weight: 5 }} />}

            {firstPoint && (
              <CircleMarker center={positions[0]} radius={9} pathOptions={{ color: "#fff", weight: 2, fillColor: "#16A34A", fillOpacity: 1 }}>
                <Tooltip>Start · {fmtTime(firstPoint.timestamp)}</Tooltip>
              </CircleMarker>
            )}
            {positions.length > 1 && (
              <CircleMarker center={positions[positions.length - 1]} radius={9} pathOptions={{ color: "#fff", weight: 2, fillColor: selected?.status === "Active" ? "#2563EB" : "#DC2626", fillOpacity: 1 }}>
                <Tooltip>{selected?.status === "Active" ? "Last seen" : "End"} · {fmtTime(lastPoint.timestamp)}</Tooltip>
              </CircleMarker>
            )}

            {/* dealer visits, numbered in visit order, pinned at the dealer's location */}
            {visits.map((v) => (
              <Marker key={v.visitId} position={[v.latitude, v.longitude]} icon={visitIcon(v.seq, OUTCOME_COLORS[v.outcome] || "#9AA9C2")} zIndexOffset={1000}>
                <Popup><VisitPopup v={v} /></Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
      <p className="text-xs text-slate-500 flex items-center gap-1"><Navigation className="w-3 h-3" /> Location is only collected between check-in and check-out, for roles allowed to work in the field.</p>
    </div>
  );
}