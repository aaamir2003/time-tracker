import { WorkRecord } from '../types';
import { formatHours } from './helpers';

export function exportToExcel(records: WorkRecord[], filename: string = 'work-records') {
  import('xlsx').then((XLSX) => {
    const data = records.map((r) => ({
      Date: r.date,
      'Day of Week': r.dayOfWeek,
      Workplace: r.workplace,
      'Entry Time': r.entryTime,
      'Exit Time': r.exitTime,
      'Break (min)': r.breakTime,
      'Rest (min)': r.restTime,
      'Total Hours': r.totalHours,
      'Total Formatted': formatHours(r.totalHours),
      Notes: r.notes,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Work Records');

    // Auto-size columns
    const colWidths = Object.keys(data[0] || {}).map((key) => ({
      wch: Math.max(key.length, 15),
    }));
    ws['!cols'] = colWidths;

    XLSX.writeFile(wb, `${filename}.xlsx`);
  });
}

export function exportToPDF(records: WorkRecord[], filename: string = 'work-records') {
  import('jspdf').then((jspdfModule) => {
    import('jspdf-autotable').then((_autoTableModule) => {
      const doc = new jspdfModule.default('l', 'mm', 'a4');

      doc.setFontSize(18);
      doc.text('Work Time Records', 14, 22);
      doc.setFontSize(10);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);

      const headers = [
        ['Date', 'Day', 'Workplace', 'Entry', 'Exit', 'Break', 'Rest', 'Total Hours', 'Notes'],
      ];

      const data = records.map((r) => [
        r.date,
        r.dayOfWeek,
        r.workplace,
        r.entryTime,
        r.exitTime,
        `${r.breakTime}m`,
        `${r.restTime}m`,
        formatHours(r.totalHours),
        r.notes || '-',
      ]);

      (doc as any).autoTable({
        head: headers,
        body: data,
        startY: 35,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [79, 70, 229] },
      });

      doc.save(`${filename}.pdf`);
    });
  });
}
