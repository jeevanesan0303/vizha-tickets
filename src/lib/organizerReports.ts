import { getOrganizerData } from "./organizerData";

export interface ReportFilters {
  eventId: string;
  from: string;
  to: string;
}

type Cell = string | number;
interface ReportTable {
  title: string;
  headers: string[];
  rows: Cell[][];
}

// Capacity and allocation sheets always describe the entire event.
// Date filters apply to booking records and daily sales only.
function buildReport(filters: ReportFilters) {
  const data = getOrganizerData();
  if (!data.session) throw new Error("Organizer access is unavailable.");
  if (filters.from && filters.to && filters.from > filters.to) {
    throw new Error("The start date must precede the end date.");
  }

  const events = data.events.filter(
    (record) => !filters.eventId || record.event.id === filters.eventId
  );
  if (!events.length) throw new Error("No assigned events to export.");

  const summary: ReportTable = {
    title: "Event summary",
    headers: ["Event", "Start", "End", "Booking opens", "Booking closes", "Capacity", "Booked", "Remaining"],
    rows: [],
  };
  const categories: ReportTable = {
    title: "Ticket categories",
    headers: ["Event", "Category", "Capacity", "Booked", "Remaining", "Currency", "Demo sales"],
    rows: [],
  };
  const zones: ReportTable = { ...categories, title: "Venue zones", headers: ["Event", "Zone", ...categories.headers.slice(2)], rows: [] };
  const bookings: ReportTable = {
    title: "Booking records",
    headers: ["Reference", "Event", "Date (UTC)", "Tickets", "Currency", "Demo subtotal"],
    rows: [],
  };
  const daily: ReportTable = {
    title: "Daily sales",
    headers: ["Event", "Date (UTC)", "Currency", "Bookings", "Tickets", "Demo subtotal"],
    rows: [],
  };
  const revenue: ReportTable = {
    title: "Revenue summary",
    headers: ["Event", "Currency", "Demo subtotal"],
    rows: [],
  };
  const notes: ReportTable = {
    title: "Allocation notes",
    headers: ["Event", "Unallocated category tickets", "Unallocated zone tickets", "Incomplete bookings"],
    rows: [],
  };
  for (const record of events) {
    const event = record.event;
    summary.rows.push([
      event.title, `${event.date} ${event.time}`.trim(),
      `${event.endDate || "Not configured"} ${event.endTime || ""}`.trim(),
      event.salesStart || "Not configured", event.salesEnd || "Not configured",
      record.capacity ?? "Unknown", record.ticketsBooked, record.remaining ?? "Unknown",
    ]);
    notes.rows.push([event.title, record.unallocatedTickets, record.unallocatedZoneTickets, record.incompleteBookings]);
    for (const [table, allocations] of [[categories, record.categories], [zones, record.zones]] as const) {
      for (const allocation of allocations) {
        const amounts = Object.entries(allocation.sales);
        for (const [currency, amount] of amounts.length ? amounts : [[event.currency, 0] as const]) {
          table.rows.push([event.title, allocation.name, allocation.capacity ?? "Unknown", allocation.booked, allocation.remaining ?? "Unknown", currency, amount]);
        }
      }
    }
    const totals = new Map<string, number>();
    const days = new Map<string, { date: string; currency: string; count: number; tickets: number; sales: number }>();
    for (const booking of record.bookings) {
      const date = booking.createdAt.slice(0, 10);
      if ((filters.from && date < filters.from) || (filters.to && date > filters.to)) continue;
      bookings.rows.push([booking.reference, event.title, date, booking.quantity, booking.currency, booking.subtotal]);
      totals.set(booking.currency, (totals.get(booking.currency) ?? 0) + booking.subtotal);
      const key = `${date}|${booking.currency}`;
      const day = days.get(key) ?? { date, currency: booking.currency, count: 0, tickets: 0, sales: 0 };
      day.count += 1;
      day.tickets += booking.quantity;
      day.sales += booking.subtotal;
      days.set(key, day);
    }
    for (const day of [...days.values()].sort((a, b) => a.date.localeCompare(b.date))) {
      daily.rows.push([event.title, day.date, day.currency, day.count, day.tickets, day.sales]);
    }
    for (const [currency, amount] of totals) revenue.rows.push([event.title, currency, amount]);
  }
  return {
    organizer: data.session.name,
    generated: new Date().toISOString(),
    period: `${filters.from || "Any start"} to ${filters.to || "Any end"}`,
    tables: [summary, categories, zones, bookings, daily, revenue, notes],
  };
}

export async function downloadOrganizerExcel(filters: ReportFilters) {
  const { Workbook } = await import("exceljs");
  const report = buildReport(filters);
  const workbook = new Workbook();
  workbook.creator = "VizhaTickets";
  for (const table of report.tables) {
    const sheet = workbook.addWorksheet(table.title);
    sheet.addRow(["VizhaTickets | DEMO ONLY"]);
    sheet.addRow([report.organizer, report.generated]);
    sheet.addRow(["Booking period", report.period]);
    sheet.addRow(["Capacity and allocation totals are lifetime; booking and revenue sheets are date-filtered."]);
    sheet.addRow(table.headers);
    sheet.getRow(5).font = { bold: true, color: { argb: "FFFFFFFF" } };
    sheet.getRow(5).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF976018" } };
    for (const row of table.rows) sheet.addRow(row);
    sheet.columns.forEach((column, index) => {
      column.width = Math.min(48, Math.max(16, table.headers[index]?.length + 4 || 16, ...table.rows.map(row => String(row[index] ?? "").length + 2)));
      column.alignment = { vertical: "middle", wrapText: true };
    });
    sheet.views = [{ state: "frozen", ySplit: 5 }];
    sheet.autoFilter = { from: { row: 5, column: 1 }, to: { row: 5, column: table.headers.length } };
  }
  const buffer = await workbook.xlsx.writeBuffer();
  const bytes = new Uint8Array(buffer);
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "VizhaTickets-organizer-report.xlsx";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadOrganizerPdf(filters: ReportFilters) {
  const { jsPDF } = await import("jspdf");
  const report = buildReport(filters);
  const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const width = 273;
  const margin = 12;
  let y = 12;
  const header = (title: string) => {
    pdf.setFontSize(16);
    pdf.setTextColor(151, 96, 24);
    pdf.text(`VizhaTickets | ${title}`, margin, 14);
    pdf.setFontSize(9);
    pdf.setTextColor(50);
    pdf.text("DEMO ONLY - Not verified revenue", margin, 21);
    pdf.text(`Generated: ${report.generated}`, margin, 26);
    pdf.text(`Booking period: ${report.period}`, margin, 31);
    y = 39;
  };
  report.tables.forEach((table, index) => {
    if (index) pdf.addPage();
    header(table.title);
    const colWidth = width / table.headers.length;
    const drawRow = (cells: Cell[], heading = false) => {
      pdf.setFontSize(8);
      const lines = cells.map(cell => pdf.splitTextToSize(String(cell), colWidth - 4) as string[]);
      const height = Math.max(9, ...lines.map(line => line.length * 4 + 4));
      if (y + height > 196 && !heading) {
        pdf.addPage();
        header(table.title);
        drawRow(table.headers, true);
      }
      if (heading) {
        pdf.setFillColor(243, 230, 207);
        pdf.rect(margin, y, width, height, "F");
      }
      lines.forEach((line, i) => pdf.text(line, margin + i * colWidth + 2, y + 5));
      y += height;
      pdf.setDrawColor(225);
      pdf.line(margin, y, margin + width, y);
    };
    drawRow(table.headers, true);
    for (const row of table.rows) drawRow(row);
    if (!table.rows.length) pdf.text("No records.", margin, y + 6);
  });
  pdf.save("VizhaTickets-organizer-report.pdf");
}
