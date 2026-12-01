import React, { useEffect, useState } from "react";
import { MapPinned, Plus, Pencil, Trash2, Crosshair, Save, ScanFace, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";
import { attendanceApi, rbacApi } from "../../../shared/services/apiv2/api";
import { errMsg } from "../../../shared/services/apiv2/http";
import { useAccess } from "../../../shared/context/AccessContext";
import { PageHeader, Btn, Modal, Field, inputCls, Spinner, confirmAction } from "../common/ui";
import { getPosition, mapLink } from "./geo";
import ShiftsSection from "../hrplus/ShiftsSection";

export default function AttendanceSettingsPage() {
  const { can } = useAccess();
  const edit = can("attendance_settings", "edit");
  const [data, setData] = useState(null);
  const [policy, setPolicy] = useState(null);
  const [roles, setRoles] = useState([]);
  const [office, setOffice] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => attendanceApi.settings().then((r) => { setData(r); setPolicy(r.policy); }).catch((e) => toast.error(errMsg(e)));
  useEffect(() => { load(); rbacApi.roleOptions().then((r) => setRoles(r.roles || [])).catch(() => {}); }, []);

  const savePolicy = async () => {
    setSaving(true);
    try { await attendanceApi.savePolicy(policy); toast.success("Policy saved"); load(); }
    catch (e) { toast.error(errMsg(e)); } finally { setSaving(false); }
  };
  const saveOffice = async () => {
    try { await attendanceApi.saveOffice({ ...office, Latitude: Number(office.Latitude), Longitude: Number(office.Longitude), RadiusMeters: Number(office.RadiusMeters) || 200 }); toast.success("Office saved"); setOffice(null); load(); }
    catch (e) { toast.error(errMsg(e)); }
  };
  const useHere = async () => {
    try { const p = await getPosition(); setOffice((o) => ({ ...o, Latitude: p.lat.toFixed(6), Longitude: p.lng.toFixed(6) })); toast.success(`Location set (±${p.accuracy} m)`); }
    catch (e) { toast.error(e.message); }
  };

  if (!data || !policy) return <Spinner />;
  const P = (k) => (e) => setPolicy({ ...policy, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.type === "number" ? Number(e.target.value) : e.target.value });
  const toggleRole = (key) => setPolicy({ ...policy, AnywhereRoles: (policy.AnywhereRoles || []).includes(key) ? policy.AnywhereRoles.filter((x) => x !== key) : [...(policy.AnywhereRoles || []), key] });

  return (
    <div className="space-y-6">
      <PageHeader icon={MapPinned} title="Attendance Settings" subtitle="Shift timing, selfie & face rules, and the office areas people must be inside" actions={edit && <Btn icon={Save} loading={saving} onClick={savePolicy}>Save policy</Btn>} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 space-y-6">
          <div>
            <h3 className="font-semibold text-slate-900">Shift</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
              <Field label="Starts"><input type="time" disabled={!edit} className={inputCls} value={policy.ShiftStart} onChange={P("ShiftStart")} /></Field>
              <Field label="Ends"><input type="time" disabled={!edit} className={inputCls} value={policy.ShiftEnd} onChange={P("ShiftEnd")} /></Field>
              <Field label="Grace (min)" hint="Late after this"><input type="number" min={0} disabled={!edit} className={inputCls} value={policy.GraceMinutes} onChange={P("GraceMinutes")} /></Field>
              <Field label="Half day below (min)"><input type="number" min={0} disabled={!edit} className={inputCls} value={policy.HalfDayMinutes} onChange={P("HalfDayMinutes")} /></Field>
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Selfie & face</h3>
            <div className="space-y-3 mt-3">
              <label className="flex items-center justify-between gap-4 p-3 rounded-xl ring-1 ring-slate-200">
                <span><span className="block text-sm font-medium text-slate-900">Require a selfie</span><span className="block text-xs text-slate-500">Photo saved with every check-in / out</span></span>
                <input type="checkbox" disabled={!edit} checked={!!policy.RequireSelfie} onChange={P("RequireSelfie")} className="w-5 h-5 accent-indigo-600" />
              </label>
              <label className="flex items-center justify-between gap-4 p-3 rounded-xl ring-1 ring-slate-200">
                <span><span className="block text-sm font-medium text-slate-900">Require face match</span><span className="block text-xs text-slate-500">Blocks check-in if the selfie doesn't match the enrolled face (only for people who enrolled)</span></span>
                <input type="checkbox" disabled={!edit} checked={!!policy.RequireFace} onChange={P("RequireFace")} className="w-5 h-5 accent-indigo-600" />
              </label>
              <Field label={`Match strictness: ${policy.FaceThreshold}`} hint="Lower is stricter. 0.45–0.55 works well.">
                <input type="range" min={0.35} max={0.65} step={0.01} disabled={!edit} value={policy.FaceThreshold} onChange={(e) => setPolicy({ ...policy, FaceThreshold: Number(e.target.value) })} className="w-full accent-indigo-600" />
              </Field>
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Location (geo-fence)</h3>
            <div className="grid grid-cols-3 gap-2 mt-3">
              {[["off", "Off", "Just record location"], ["warn", "Warn", "Allow, but flag outside"], ["block", "Block", "Must be inside an office"]].map(([v, l, h]) => (
                <button key={v} disabled={!edit} onClick={() => setPolicy({ ...policy, Geofence: v })} className={`p-3 rounded-xl text-left ring-1 ${policy.Geofence === v ? "ring-2 ring-indigo-500 bg-indigo-50/50" : "ring-slate-200 hover:bg-slate-50"}`}>
                  <span className="block text-sm font-semibold text-slate-900">{l}</span><span className="block text-xs text-slate-500">{h}</span>
                </button>
              ))}
            </div>
            <p className="text-sm font-medium text-slate-700 mt-4 mb-2">Roles that may check in anywhere (field staff)</p>
            <div className="flex flex-wrap gap-2">
              {roles.map((r) => {
                const on = (policy.AnywhereRoles || []).includes(r.Key);
                return <button key={r.Key} disabled={!edit} onClick={() => toggleRole(r.Key)} className={`px-3 py-1.5 rounded-full text-sm ${on ? "bg-indigo-600 text-white" : "bg-white ring-1 ring-slate-200 text-slate-600"}`}>{r.Name}</button>;
              })}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">Offices</h3>
              {edit && <Btn variant="light" icon={Plus} onClick={() => setOffice({ Name: "", Address: "", Latitude: "", Longitude: "", RadiusMeters: 200, Status: "Active" })}>Add</Btn>}
            </div>
            <div className="mt-4 space-y-3">
              {!data.offices.length && <p className="text-sm text-slate-500">No offices yet — add one so check-ins can be checked against it.</p>}
              {data.offices.map((o) => (
                <div key={o._id} className={`p-3 rounded-xl ring-1 ring-slate-200 ${o.Status !== "Active" ? "opacity-50" : ""}`}>
                  <div className="flex items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900">{o.Name}</p>
                      <p className="text-xs text-slate-500">{o.Address || `${o.Latitude}, ${o.Longitude}`} · {o.RadiusMeters} m</p>
                      <a href={mapLink(o.Latitude, o.Longitude)} target="_blank" rel="noreferrer" className="text-xs text-indigo-600 hover:underline inline-flex items-center gap-1 mt-1">Map <ExternalLink className="w-3 h-3" /></a>
                    </div>
                    {edit && <button onClick={() => setOffice({ ...o })} className="p-1.5 rounded-lg hover:bg-slate-100"><Pencil className="w-4 h-4" /></button>}
                    {edit && <button onClick={async () => { if (confirmAction(`Remove ${o.Name}?`)) { await attendanceApi.deleteOffice(o._id); load(); } }} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600"><Trash2 className="w-4 h-4" /></button>}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-5">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2"><ScanFace className="w-4 h-4 text-indigo-600" /> Face enrolment</h3>
            <p className="text-3xl font-bold text-slate-900 mt-3">{data.faceStats.enrolled}<span className="text-base font-normal text-slate-400"> / {data.faceStats.total}</span></p>
            <div className="h-2 rounded-full bg-slate-100 mt-2 overflow-hidden"><div className="h-full bg-indigo-600 rounded-full" style={{ width: `${data.faceStats.total ? (data.faceStats.enrolled / data.faceStats.total) * 100 : 0}%` }} /></div>
            <p className="text-xs text-slate-500 mt-2">Employees enrol themselves from My Attendance.</p>
          </div>
        </div>
      </div>

      <ShiftsSection edit={edit} />

      <Modal open={!!office} onClose={() => setOffice(null)} title={office?._id ? "Edit office" : "Add office"} width="max-w-lg"
        footer={<><Btn variant="light" onClick={() => setOffice(null)}>Cancel</Btn><Btn onClick={saveOffice}>Save</Btn></>}>
        {office && (
          <div className="space-y-4">
            <Field label="Name" required><input className={inputCls} value={office.Name} onChange={(e) => setOffice({ ...office, Name: e.target.value })} placeholder="e.g. Chennai HQ" /></Field>
            <Field label="Address"><input className={inputCls} value={office.Address || ""} onChange={(e) => setOffice({ ...office, Address: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Latitude" required><input className={inputCls} value={office.Latitude} onChange={(e) => setOffice({ ...office, Latitude: e.target.value })} /></Field>
              <Field label="Longitude" required><input className={inputCls} value={office.Longitude} onChange={(e) => setOffice({ ...office, Longitude: e.target.value })} /></Field>
            </div>
            <Btn variant="light" icon={Crosshair} onClick={useHere}>Use my current location</Btn>
            <Field label={`Radius: ${office.RadiusMeters} m`} hint="How far from this point still counts as inside">
              <input type="range" min={50} max={2000} step={25} value={office.RadiusMeters} onChange={(e) => setOffice({ ...office, RadiusMeters: Number(e.target.value) })} className="w-full accent-indigo-600" />
            </Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={office.Status === "Active"} onChange={(e) => setOffice({ ...office, Status: e.target.checked ? "Active" : "Inactive" })} /> Active</label>
          </div>
        )}
      </Modal>
    </div>
  );
}
