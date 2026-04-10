import * as XLSX from 'xlsx';

/**
 * Exports an array of objects to an Excel file (.xlsx)
 * @param data Array of objects or arrays
 * @param fileName Name of the file to save (without extension)
 * @param sheetName Name of the sheet (optional)
 */
export const exportToExcel = (data: any[], fileName: string, sheetName: string = 'Sheet1') => {
  // Create a new workbook and worksheet
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  
  // Add the worksheet to the workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  
  // Write the file and trigger download
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
};
