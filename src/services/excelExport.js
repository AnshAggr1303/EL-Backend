import ExcelJS from 'exceljs';

export async function generateExcel(quotes) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Quote Requests');

  // Set column definitions
  worksheet.columns = [
    { header: 'Date', key: 'created_at', width: 20 },
    { header: 'Name', key: 'name', width: 25 },
    { header: 'Mobile Number', key: 'mobile_number', width: 18 },
    { header: 'Service Type', key: 'service_type', width: 35 }
  ];

  // Style the header row
  worksheet.getRow(1).font = { bold: true, size: 12 };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFD32F2F' } // Red color matching Eshaan brand
  };
  worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };
  worksheet.getRow(1).height = 25;

  // Add data rows
  quotes.forEach((quote) => {
    worksheet.addRow({
      created_at: new Date(quote.created_at).toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      name: quote.name,
      mobile_number: quote.mobile_number,
      service_type: quote.service_type
    });
  });

  // Add borders to all cells with data
  worksheet.eachRow((row, rowNumber) => {
    row.eachCell((cell) => {
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });
    
    // Alternate row colors for better readability (skip header)
    if (rowNumber > 1 && rowNumber % 2 === 0) {
      row.eachCell((cell) => {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF5F5F5' }
        };
      });
    }
  });

  // Generate buffer
  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
}

export function getExportFilename() {
  const date = new Date();
  const formattedDate = date.toISOString().split('T')[0]; // YYYY-MM-DD
  return `eshaan_quotes_${formattedDate}.xlsx`;
}