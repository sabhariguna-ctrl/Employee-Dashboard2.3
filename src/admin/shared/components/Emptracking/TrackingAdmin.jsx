import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CircleMarker, MapContainer, Marker, Polyline, Popup, TileLayer, Tooltip, useMap } from 'react-leaflet';
import { getalltrackingsessions, getsessionpoints, getvisitmarkers } from '../../services/apiadmintracking/trackingService';

// ---- helpers ----------------------------------------------------------------

const todayIST = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }); // YYYY-MM-DD

const fmtTime = (iso) =>
  iso
    ? new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' })
    : '—';

const fmtDuration = (sec = 0) => {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

const liveSeconds = (s) =>
  s.status === 'Active' ? Math.max(0, Math.round((Date.now() - new Date(s.startTime)) / 1000)) : s.durationSeconds || 0;

const errMsg = (e) => e?.response?.data?.message || e?.message || 'Something went wrong';

// same colours as the mobile app's visit outcomes
const OUTCOME_COLORS = {
  Onboarded: '#00C9B1',
  Interested: '#0A5BFF',
  'Follow-up': '#F5A524',
  'Not Interested': '#D93036',
  'Not Available': '#9AA9C2',
};

const visitIcon = (n, color) =>
  L.divIcon({
    className: '',
    html: `<div style="width:28px;height:28px;border-radius:50%;background:${color};color:#fff;border:3px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;font:700 12px/1 sans-serif">${Number(n)}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });

// ---- small pieces ----------------------------------------------------------

function StatCard({ label, value, accent = 'text-gray-900' }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 px-4 py-3">
      <p className="text-xs text-gray-500">{label}</p>
      <p className={`text-xl font-bold mt-1 ${accent}`}>{value}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const active = status === 'Active';
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
      {active ? 'Live' : 'Completed'}
    </span>
  );
}

function FitBounds({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (!positions.length) return;
    if (positions.length === 1) map.setView(positions[0], 16);
    else map.fitBounds(positions, { padding: [40, 40] });
    // fit once on open so live refreshes don't move the map while the admin is panning
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

function VisitPopup({ v }) {
  return (
    <div style={{ minWidth: 170 }}>
      <strong>{v.seq}. {v.dealerName || 'Dealer'}</strong>
      <div>{[v.leadId, v.omc].filter(Boolean).join(' · ')}</div>
      <div style={{ color: OUTCOME_COLORS[v.outcome] || '#555', fontWeight: 600 }}>
        {v.outcome} · {fmtTime(v.visitedAt)}
      </div>
      {v.onSite === true && <div>On site</div>}
      {v.onSite === false && v.distanceFromDealer != null && (
        <div style={{ color: '#9A6B00' }}>Logged {Math.round(v.distanceFromDealer)} m from the dealer</div>
      )}
      {v.followUpDate && <div>Follow up on {v.followUpDate}</div>}
      {v.notes && <div style={{ marginTop: 4 }}>{v.notes}</div>}
      {v.source === 'visit' && (
        <div style={{ marginTop: 4, color: '#9A6B00' }}>
          Dealer has no saved location: pin is where the visit was logged
        </div>
      )}
    </div>
  );
}

// ---- trail modal -----------------------------------------------------------

function TrailModal({ session: initial, onClose }) {
  const [session, setSession] = useState(initial);
  const [points, setPoints] = useState([]);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [, setTick] = useState(0);

  const getpoints = useCallback(async () => {
    try {
      // visits are a bonus layer: if they fail, the trail must still show
      const [res, visitRes] = await Promise.all([
        getsessionpoints({ sessionId: initial._id }),
        getvisitmarkers({ employeeId: initial.employeeId, date: initial.date }).catch((e) => {
          console.error('Error fetching visits:', e);
          return null;
        }),
      ]);
      setPoints(res?.resdata || []);
      if (res?.session) setSession(res.session);
      if (visitRes) setVisits(visitRes.markers || []);
      setError(null);
    } catch (error) {
      console.error('Error fetching trail:', error);
      setError(errMsg(error));
    } finally {
      setLoading(false);
    }
  }, [initial._id, initial.employeeId, initial.date]);

  useEffect(() => {
    getpoints();
  }, [getpoints]);

  // live refresh while the session is active
  useEffect(() => {
    if (session.status !== 'Active') return;
    const id = setInterval(() => {
      getpoints();
      setTick((t) => t + 1);
    }, 15000);
    return () => clearInterval(id);
  }, [session.status, getpoints]);

  const positions = useMemo(() => points.map((p) => [p.latitude, p.longitude]), [points]);

  // fit the map to the trail AND the visit pins, so dealers off the route are not cut off
  const fitPositions = useMemo(
    () => [...positions, ...visits.map((v) => [v.latitude, v.longitude])],
    [positions, visits]
  );

  // The map's "End" is the last recorded point. If the session closed much later
  // (e.g. checked out hours after the last point), say so instead of implying the trail ended then.
  const lastPoint = points[points.length - 1];
  const endGapMin =
    session.status !== 'Active' && session.endTime && lastPoint
      ? Math.round((new Date(session.endTime) - new Date(lastPoint.timestamp)) / 60000)
      : 0;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-gray-900">{session.employeeName || 'Salesman'}</h2>
              <StatusBadge status={session.status} />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {session.date} · {fmtTime(session.startTime)} – {session.status === 'Active' ? 'now' : fmtTime(session.endTime)}
            </p>
            {session.address && <p className="text-xs text-gray-400 mt-0.5">Home: {session.address}</p>}
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl leading-none px-2">×</button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 px-5 py-3 bg-gray-50 border-b border-gray-100">
          <StatCard label="Duration" value={fmtDuration(liveSeconds(session))} />
          <StatCard label="Distance" value={`${(session.totalDistanceKm || 0).toFixed(2)} km`} />
          <StatCard label="Points" value={session.totalPoints || points.length} />
          <StatCard label="Dealer visits" value={visits.length} accent="text-blue-600" />
        </div>

        {endGapMin > 10 && (
          <div className="px-5 py-2 text-xs text-amber-700 bg-amber-50 border-b border-amber-100">
            No location points were received after {fmtTime(lastPoint.timestamp)}; the session was closed at {fmtTime(session.endTime)}.
          </div>
        )}

        <div className="flex-1 min-h-[420px] relative">
          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-gray-500">Loading trail…</div>
          ) : error ? (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-red-600 px-6 text-center">{error}</div>
          ) : positions.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-gray-500">No location points recorded.</div>
          ) : (
            <MapContainer center={positions[0]} zoom={15} className="h-full w-full" style={{ minHeight: 420 }}>
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <FitBounds positions={fitPositions} />
              <Polyline positions={positions} pathOptions={{ color: '#2563EB', weight: 5 }} />
              <CircleMarker center={positions[0]} radius={9} pathOptions={{ color: '#fff', weight: 2, fillColor: '#16A34A', fillOpacity: 1 }}>
                <Tooltip>Start · {fmtTime(points[0].timestamp)}</Tooltip>
              </CircleMarker>
              {positions.length > 1 && (
                <CircleMarker
                  center={positions[positions.length - 1]}
                  radius={9}
                  pathOptions={{ color: '#fff', weight: 2, fillColor: session.status === 'Active' ? '#2563EB' : '#DC2626', fillOpacity: 1 }}
                >
                  <Tooltip>
                    {session.status === 'Active' ? 'Last seen' : 'End'} · {fmtTime(points[points.length - 1].timestamp)}
                  </Tooltip>
                </CircleMarker>
              )}

              {/* dealer visits, numbered in visit order, pinned at the dealer's location */}
              {visits.map((v) => (
                <Marker
                  key={v.visitId}
                  position={[v.latitude, v.longitude]}
                  icon={visitIcon(v.seq, OUTCOME_COLORS[v.outcome] || '#9AA9C2')}
                  zIndexOffset={1000}
                >
                  <Popup>
                    <VisitPopup v={v} />
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          )}
        </div>
      </div>
    </div>
  );
}

// ---- main page -------------------------------------------------------------

export default function TrackingAdmin() {
  const [tabledata, setTabledata] = useState([]);
  const [totalLength, setTotalLength] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(10);
  const [globalfilter, setGlobalfilter] = useState('');
  const [search, setSearch] = useState('');
  const [date, setDate] = useState(todayIST());
  const [selected, setSelected] = useState(null);
  const seq = useRef(0);

  // debounce the search box into globalfilter
  useEffect(() => {
    const id = setTimeout(() => {
      setGlobalfilter(search.trim());
      setFirst(0);
    }, 400);
    return () => clearTimeout(id);
  }, [search]);

  const getsessions = useCallback(async ({ silent = false } = {}) => {
    const mine = ++seq.current;
    if (!silent) setLoading(true);
    try {
      const res = await getalltrackingsessions({ first, rows, globalfilter, date });
      if (mine !== seq.current) return; // ignore stale responses
      setTabledata(res?.resdata || []);
      setTotalLength(res?.totallength || 0);
      setError(null);
    } catch (error) {
      console.error('Error fetching data:', error);
      if (mine === seq.current) {
        setTabledata([]);
        setTotalLength(0);
        setError(errMsg(error));
      }
    } finally {
      if (mine === seq.current) setLoading(false);
    }
  }, [first, rows, globalfilter, date]);

  useEffect(() => {
    getsessions();
  }, [getsessions]);

  // auto-refresh every 30 s when looking at today
  useEffect(() => {
    if (date !== todayIST()) return;
    const id = setInterval(() => getsessions({ silent: true }), 30000);
    return () => clearInterval(id);
  }, [date, getsessions]);

  // summary of the rows currently on screen
  const totals = useMemo(
    () => ({
      salesmen: new Set(tabledata.map((s) => String(s.employeeId))).size,
      live: tabledata.filter((s) => s.status === 'Active').length,
      km: tabledata.reduce((sum, s) => sum + (s.totalDistanceKm || 0), 0),
    }),
    [tabledata]
  );

  const page = Math.floor(first / rows) + 1;
  const pageCount = Math.max(1, Math.ceil(totalLength / rows));

  return (
    <div className="p-2 bg-gray-50 min-h-screen">
      {/* header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Salesman Tracking</h1>
          <p className="text-sm text-gray-500">Daily movement trails and time on the road</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search salesman…"
            className="px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="date"
            value={date}
            max={todayIST()}
            onChange={(e) => { setDate(e.target.value); setFirst(0); }}
            className="px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={() => getsessions()}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* summary */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 mb-5">
        <StatCard label="Salesmen (this page)" value={totals.salesmen} />
        <StatCard label="Live now" value={totals.live} accent="text-green-600" />
        <StatCard label="Distance (this page)" value={`${totals.km.toFixed(1)} km`} accent="text-blue-600" />
      </div>

      {/* table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
            <tr>
              <th className="text-left px-4 py-3">Salesman</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Start</th>
              <th className="text-left px-4 py-3">End</th>
              <th className="text-right px-4 py-3">Duration</th>
              <th className="text-right px-4 py-3">Distance</th>
              <th className="text-right px-4 py-3">Points</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={8} className="text-center py-12 text-gray-500">Loading…</td></tr>
            ) : error ? (
              <tr><td colSpan={8} className="text-center py-12 text-red-600">{error}</td></tr>
            ) : tabledata.length === 0 ? (
              <tr><td colSpan={8} className="text-center py-12 text-gray-500">No tracking data for this date.</td></tr>
            ) : (
              tabledata.map((s) => (
                <tr key={s._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-gray-900">{s.employeeName || '—'}</p>
                    {s.address && <p className="text-xs text-gray-400 truncate max-w-[220px]">{s.address}</p>}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                  <td className="px-4 py-3 text-gray-700">{fmtTime(s.startTime)}</td>
                  <td className="px-4 py-3 text-gray-700">{s.status === 'Active' ? '—' : fmtTime(s.endTime)}</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">{fmtDuration(liveSeconds(s))}</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">{(s.totalDistanceKm || 0).toFixed(2)} km</td>
                  <td className="px-4 py-3 text-right text-gray-500">{s.totalPoints || 0}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setSelected(s)}
                      className="px-3 py-1.5 text-xs font-semibold text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100"
                    >
                      View trail
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-gray-100 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <span>Rows</span>
            <select
              value={rows}
              onChange={(e) => { setRows(Number(e.target.value)); setFirst(0); }}
              className="px-2 py-1 border border-gray-200 rounded-lg bg-white"
            >
              {[10, 25, 50, 100].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            <span className="text-gray-400">· {totalLength} total</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              disabled={first === 0}
              onClick={() => setFirst(Math.max(0, first - rows))}
              className="px-3 py-1.5 border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
            >
              Prev
            </button>
            <span>Page {page} of {pageCount}</span>
            <button
              disabled={first + rows >= totalLength}
              onClick={() => setFirst(first + rows)}
              className="px-3 py-1.5 border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {selected && <TrailModal session={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
