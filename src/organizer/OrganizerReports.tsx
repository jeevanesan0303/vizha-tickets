import { useState } from "react";
import { FileDown, FileSpreadsheet } from "lucide-react";
import { useOrganizerData } from "../lib/organizerData";
import {
  downloadOrganizerExcel,
  downloadOrganizerPdf,
} from "../lib/organizerReports";

export default function OrganizerReports() {
  const data = useOrganizerData();
  const [eventId, setEventId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function download(format: "pdf" | "excel") {
    setBusy(true);
    setError("");
    try {
      const filters = { eventId, from, to };
      if (format === "pdf") {
        await downloadOrganizerPdf(filters);
      } else {
        await downloadOrganizerExcel(filters);
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to generate report.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="vop-panel vop-reports">
      <h2>Report downloads</h2>
      <p className="vop-muted">
        Export event performance and demo booking records.
      </p>
      <div className="vop-report-filters">
        <label className="vop-filter">
          Event
          <select value={eventId} onChange={(event) => setEventId(event.target.value)}>
            <option value="">All assigned events</option>
            {data.events.map(({ event }) => (
              <option key={event.id} value={event.id}>{event.title}</option>
            ))}
          </select>
        </label>
        <label className="vop-filter">
          Booked from (UTC)
          <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
        </label>
        <label className="vop-filter">
          Booked to (UTC)
          <input type="date" value={to} min={from || undefined} onChange={(event) => setTo(event.target.value)} />
        </label>
      </div>
      <p className="vop-note">
        Dates filter booking and revenue records only. Capacity, category and zone summaries cover the entire event. All sales are demo figures.
      </p>
      <div className="vop-report-actions">
        <button type="button" disabled={busy || !data.events.length} onClick={() => void download("pdf")}>
          <FileDown size={20} /> Download PDF
        </button>
        <button type="button" disabled={busy || !data.events.length} onClick={() => void download("excel")}>
          <FileSpreadsheet size={20} /> Download Excel
        </button>
      </div>
      {busy && <p role="status">Generating report...</p>}
      {error && <p role="alert" className="vop-note">{error}</p>}
    </section>
  );
}
