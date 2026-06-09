import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

function ReportsPanel({ clients, memberships, visits }) {
  async function exportToExcel(filename, sheetName, rows) {
    if (!rows.length) return;

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(sheetName);

    const headers = Object.keys(rows[0]);

    worksheet.columns = headers.map((key) => ({
      header: key,
      key,
      width: Math.max(
        18,
        key.length + 4,
        ...rows.map((row) => String(row[key] ?? "").length + 4)
      ),
    }));

    worksheet.addRows(rows);

    const headerRow = worksheet.getRow(1);

    headerRow.eachCell((cell) => {
      cell.font = {
        bold: true,
        color: { argb: "FFFFFFFF" },
        size: 12,
      };

      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFEC4899" },
      };

      cell.alignment = {
        vertical: "middle",
        horizontal: "center",
      };

      cell.border = {
        top: { style: "thin", color: { argb: "FFF9A8D4" } },
        left: { style: "thin", color: { argb: "FFF9A8D4" } },
        bottom: { style: "thin", color: { argb: "FFF9A8D4" } },
        right: { style: "thin", color: { argb: "FFF9A8D4" } },
      };
    });

    worksheet.eachRow((row, rowNumber) => {
      row.height = rowNumber === 1 ? 24 : 22;

      row.eachCell((cell) => {
        cell.alignment = {
          vertical: "middle",
          horizontal: rowNumber === 1 ? "center" : "left",
        };

        if (rowNumber !== 1) {
          cell.border = {
            top: { style: "thin", color: { argb: "FFFCE7F3" } },
            left: { style: "thin", color: { argb: "FFFCE7F3" } },
            bottom: { style: "thin", color: { argb: "FFFCE7F3" } },
            right: { style: "thin", color: { argb: "FFFCE7F3" } },
          };

          if (rowNumber % 2 === 0) {
            cell.fill = {
              type: "pattern",
              pattern: "solid",
              fgColor: { argb: "FFFFF7FB" },
            };
          }
        }
      });
    });

    worksheet.views = [
      {
        state: "frozen",
        ySplit: 1,
      },
    ];

    worksheet.autoFilter = {
      from: "A1",
      to: {
        row: 1,
        column: headers.length,
      },
    };

    const buffer = await workbook.xlsx.writeBuffer();

    const blob = new Blob([buffer], {
      type:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(blob, filename);
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Отчётность</h2>
          <p>Формирование и выгрузка красивых Excel-отчётов</p>
        </div>
      </div>

      <div className="reports-grid">
        <button
          className="report-btn"
          onClick={() =>
            exportToExcel("clients_report.xlsx", "Клиенты", clients)
          }
        >
          👥 Отчёт по клиентам
        </button>

        <button
          className="report-btn"
          onClick={() =>
            exportToExcel("memberships_report.xlsx", "Абонементы", memberships)
          }
        >
          🎫 Отчёт по абонементам
        </button>

        <button
          className="report-btn"
          onClick={() =>
            exportToExcel("visits_report.xlsx", "Посещения", visits)
          }
        >
          🏋️ Отчёт по посещениям
        </button>
      </div>
    </section>
  );
}

export default ReportsPanel;