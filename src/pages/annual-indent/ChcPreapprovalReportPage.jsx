import React, { useState, useEffect, useMemo } from 'react';
import Header from '../../components/layout/Header';
import Sidebar from '../../components/layout/Sidebar';
import Footer from '../../components/layout/Footer';
import axios from '../../api/axios';
import { useAuth } from '../../hooks/useAuth';
import { getCurrentAndFutureFinYears } from '../../utils/indentYearHelper';
import {
  ArrowPathIcon,
  ArrowDownTrayIcon,
  PrinterIcon,
  MagnifyingGlassIcon,
  BuildingOffice2Icon,
  CalendarDaysIcon,
  DocumentChartBarIcon
} from '@heroicons/react/24/outline';

// ─── Excel (.xls) Export Helper ─────────────────────────────────────────────
function downloadAsExcel(headers, rows, filename) {
  const tableHtml = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8"/>
      <!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>CHC Preapproval Report</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
    </head>
    <body>
      <h3 style="text-align: center; font-family: Arial, sans-serif; color: #166534;">Report : CHC Preapproval Report</h3>
      <table border="1" style="border-collapse: collapse; font-family: Arial, sans-serif; font-size: 12px;">
        <thead>
          <tr style="background-color: #0f2744; color: #ffffff; font-weight: bold; text-align: center;">
            ${headers.map(h => `<th style="padding: 6px 12px; border: 1px solid #cbd5e1;">${h}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${rows.map((row, idx) => `
            <tr style="background-color: ${idx % 2 === 0 ? '#ffffff' : '#f8fafc'};">
              ${row.map((cell, cIdx) => `<td style="padding: 4px 8px; border: 1px solid #e2e8f0; text-align: ${cIdx === 0 ? 'center' : (typeof cell === 'number' ? 'right' : 'left')};">${cell !== null && cell !== undefined ? cell : ''}</td>`).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </body>
    </html>
  `;
  const blob = new Blob([tableHtml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function ChcPreapprovalReportPage() {
  const { user } = useAuth();

  const [finYears, setFinYears] = useState([]);
  const [selectedFinYear, setSelectedFinYear] = useState('548');
  const [facilities, setFacilities] = useState([]);
  const [selectedFacility, setSelectedFacility] = useState('');
  const [reportList, setReportList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dropdownLoading, setDropdownLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');

  const userFacilityId = useMemo(() => {
    return user?.facilityId || (localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user'))?.facilityId : null) || localStorage.getItem('facilityId');
  }, [user]);

  // Load Financial Years & Sub-Facilities on Mount
  useEffect(() => {
    async function loadDropdowns() {
      setDropdownLoading(true);
      try {
        const [fyRes, facRes] = await Promise.all([
          axios.get('/chc-annual-indent/fin-years').catch(() => 
            axios.get('/cmho-annual-indent/fin-years').catch(() => ({ data: { success: false, data: [] } }))
          ),
          axios.get('/chc-annual-indent/status-report', {
            params: { facilityId: userFacilityId }
          }).catch(() => 
            axios.get('/cmho-annual-indent/approved-indent-facilities', {
              params: { facilityId: userFacilityId }
            }).catch(() => ({ data: { success: false, data: [] } }))
          )
        ]);

        // Process Fin Years
        if (fyRes.data?.success && Array.isArray(fyRes.data.data)) {
          setFinYears(fyRes.data.data);
          const { futureFyShort, futureFyFull } = getCurrentAndFutureFinYears();

          // Prefer future financial year (e.g. 2027-2028 / 27-28 / id 548)
          const futureFy = fyRes.data.data.find(fy => {
            const text = String(fy.accYear || '').trim();
            return text === futureFyFull ||
              text.includes(futureFyFull) ||
              text === futureFyShort ||
              text.includes(futureFyShort) ||
              String(fy.accYrSetId) === '548';
          });

          const currentIndex = fyRes.data.data.findIndex(fy => fy.isCurrent);
          let defaultFy = null;
          if (futureFy) {
            defaultFy = futureFy;
          } else if (currentIndex > 0) {
            defaultFy = fyRes.data.data[currentIndex - 1];
          } else if (currentIndex !== -1) {
            defaultFy = fyRes.data.data[currentIndex];
          } else if (fyRes.data.data.length > 0) {
            defaultFy = fyRes.data.data[0];
          }

          if (defaultFy) {
            setSelectedFinYear(String(defaultFy.accYrSetId));
          }
        }

        // Process Sub-Facilities
        if (facRes.data?.success && Array.isArray(facRes.data.data)) {
          setFacilities(facRes.data.data);
        } else {
          setFacilities([]);
        }
      } catch (err) {
        console.error('Failed to load dropdowns:', err);
      } finally {
        setDropdownLoading(false);
      }
    }

    loadDropdowns();
  }, [userFacilityId]);

  // Fetch Report Data whenever FinYear or userFacilityId changes
  useEffect(() => {
    if (!selectedFinYear || !userFacilityId) return;
    fetchReport();
  }, [selectedFinYear, userFacilityId]);

  const fetchReport = async () => {
    if (!userFacilityId) return;
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('/chc-annual-indent/preapproval-report', {
        params: {
          finYearId: selectedFinYear || '548',
          facilityId: userFacilityId
        }
      });

      if (res.data?.success && Array.isArray(res.data.data)) {
        const mapped = res.data.data.map((item, index) => ({
          slNo: item.slNo || item.SLNO || index + 1,
          facilityName: item.facilityName || item.FACILITYNAME || '',
          itemCode: item.itemCode || item.ITEMCODE || '',
          itemName: item.itemName || item.ITEMNAME || '',
          strength: item.strength || item.STRENGTH1 || item.strength1 || '',
          rate: Number(item.rate || item.RATE || 0),
          issuedFromWh: Number(item.issuedFromWh || item.ISSUEDFROMWH || item.consumption || 0),
          actualConsumption: Number(item.actualConsumption || item.ACTUALCONSUMPTION || 0),
          estimatedConsumption: Number(item.estimatedConsumption || item.ESTIMATEDCONSUMPTION || item.projectedConsumption || 0),
          currentStock: Number(item.currentStock || item.CURRENTSTOCK || 0),
          facilityIndentQty: Number(item.facilityIndentQty || item.FACILITYINDENTQTY || 0),
          bmoApprovedQty: Number(item.bmoApprovedQty || item.BMOAPPROVEDQTY || 0),
          cmhoApprovedQty: Number(item.cmhoApprovedQty || item.CMHOAPPROVEDQTY || 0)
        }));
        setReportList(mapped);
      } else {
        setReportList([]);
      }
    } catch (err) {
      console.error('Error fetching CHC Preapproval Report:', err);
      setError('Failed to load CHC Preapproval Report data.');
      setReportList([]);
    } finally {
      setLoading(false);
    }
  };

  // Filtered List based on facility & search term
  const filteredList = useMemo(() => {
    let list = reportList;

    if (selectedFacility) {
      const selectedFacObj = facilities.find(f => String(f.facilityId) === String(selectedFacility));
      if (selectedFacObj) {
        const targetName = String(selectedFacObj.facilityName || '').trim().toLowerCase();
        list = list.filter(item =>
          String(item.facilityName || '').trim().toLowerCase() === targetName
        );
      }
    }

    if (!searchTerm.trim()) return list;

    const term = searchTerm.toLowerCase().trim();
    return list.filter(item =>
      (item.facilityName || '').toLowerCase().includes(term) ||
      (item.itemCode || '').toLowerCase().includes(term) ||
      (item.itemName || '').toLowerCase().includes(term) ||
      (item.strength || '').toLowerCase().includes(term)
    );
  }, [reportList, searchTerm, selectedFacility, facilities]);

  // Summary Metrics
  const summary = useMemo(() => {
    return filteredList.reduce((acc, row) => {
      acc.totalIndent += (row.facilityIndentQty || 0);
      acc.totalBmoApproved += (row.bmoApprovedQty || 0);
      acc.totalCmhoApproved += (row.cmhoApprovedQty || 0);
      return acc;
    }, { totalIndent: 0, totalBmoApproved: 0, totalCmhoApproved: 0 });
  }, [filteredList]);

  // Export to Excel
  const handleExportExcel = () => {
    const headers = [
      'Sr No',
      'Facility Name',
      'Item Code',
      'Item Name',
      'Strength',
      'Rate',
      'ISSUED FROM WH',
      'ACTUAL CONSUMPTION',
      'ESTIMATED CONSUMPTION FOR ONE YEAR',
      'Current Stock',
      'Facility Indent Qty',
      'BMO Approved Qty',
      'CMHO Approved Qty'
    ];

    const rows = filteredList.map((row, idx) => [
      idx + 1,
      row.facilityName,
      row.itemCode,
      row.itemName,
      row.strength || '-',
      row.rate !== null && row.rate !== undefined ? Number(row.rate).toFixed(2) : '0.00',
      row.issuedFromWh,
      row.actualConsumption,
      row.estimatedConsumption,
      row.currentStock,
      row.facilityIndentQty,
      row.bmoApprovedQty,
      row.cmhoApprovedQty
    ]);

    const fyObj = finYears.find(f => String(f.accYrSetId) === String(selectedFinYear));
    const fyText = fyObj ? (fyObj.accYear || 'FY').replace(/[^a-zA-Z0-9_-]/g, '_') : 'FY';
    downloadAsExcel(headers, rows, `CHC_Preapproval_Report_${fyText}`);
  };

  // Print Handler
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
            
            {/* Top Bar with Filters & Action Buttons */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 transition-all">
              <div className="flex flex-wrap items-center justify-between gap-4">
                
                {/* Filters Group */}
                <div className="flex flex-wrap items-center gap-3">
                  
                  {/* Financial Year Selector */}
                  <div className="flex items-center gap-2">
                    <CalendarDaysIcon className="w-5 h-5 text-emerald-600 hidden sm:block" />
                    <span className="text-sm font-semibold text-slate-700 whitespace-nowrap">
                      Select Fin Year :
                    </span>
                    <select
                      value={selectedFinYear}
                      onChange={(e) => setSelectedFinYear(e.target.value)}
                      disabled={dropdownLoading}
                      className="px-3 py-1.5 text-sm bg-slate-50 border border-slate-300 rounded-lg font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent cursor-pointer hover:bg-slate-100 transition shadow-sm"
                    >
                      {dropdownLoading && <option value="">Loading Fin Years...</option>}
                      {finYears.map(fy => (
                        <option key={fy.accYrSetId} value={fy.accYrSetId}>
                          {fy.accYear} {fy.isCurrent ? '(Current)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Facility Selector */}
                  <div className="flex items-center gap-2">
                    <BuildingOffice2Icon className="w-5 h-5 text-indigo-600 hidden sm:block" />
                    <span className="text-sm font-semibold text-slate-700 whitespace-nowrap">
                      Facility :
                    </span>
                    <select
                      value={selectedFacility}
                      onChange={(e) => setSelectedFacility(e.target.value)}
                      disabled={dropdownLoading}
                      className="px-3 py-1.5 text-sm bg-slate-50 border border-slate-300 rounded-lg font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent cursor-pointer hover:bg-slate-100 transition shadow-sm max-w-[200px] truncate"
                    >
                      <option value="">-- All Facilities --</option>
                      {facilities.map(fac => (
                        <option key={fac.facilityId} value={fac.facilityId}>
                          {fac.facilityName}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Refresh Button */}
                  <button
                    onClick={fetchReport}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg shadow-sm transition active:scale-95 disabled:opacity-50"
                    title="Reload data"
                  >
                    <ArrowPathIcon className={`w-4 h-4 text-slate-600 ${loading ? 'animate-spin' : ''}`} />
                    <span className="hidden sm:inline">Refresh</span>
                  </button>
                </div>

                {/* Actions Group (Excel, Print, Search) */}
                <div className="flex flex-wrap items-center gap-2">
                  
                  {/* Search Input */}
                  <div className="relative">
                    <MagnifyingGlassIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search facility or item..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent w-48 sm:w-60 transition shadow-sm"
                    />
                  </div>

                  {/* Download Excel Button - Green styled button matching screenshot */}
                  <button
                    onClick={handleExportExcel}
                    disabled={filteredList.length === 0}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-medium text-white bg-emerald-700 hover:bg-emerald-800 border border-emerald-800 rounded-lg shadow-sm transition active:scale-95 disabled:opacity-50 cursor-pointer"
                    title="Download Excel File"
                  >
                    <ArrowDownTrayIcon className="w-4 h-4" />
                    <span>Download Excel File</span>
                  </button>

                  {/* Print Button */}
                  <button
                    onClick={handlePrint}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg shadow-sm transition active:scale-95"
                    title="Print report"
                  >
                    <PrinterIcon className="w-4 h-4 text-slate-600" />
                    <span className="hidden sm:inline">Print</span>
                  </button>
                </div>

              </div>
            </div>

            {/* Banner Header Matching Screenshot Theme */}
            <div className="bg-emerald-100/90 border border-emerald-300/80 rounded-xl px-4 py-3 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <DocumentChartBarIcon className="w-6 h-6 text-emerald-800" />
                <h2 className="text-base sm:text-lg font-bold text-emerald-950 tracking-tight">
                  Report : CHC Preapproval Report
                </h2>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                <span className="bg-white/80 px-2.5 py-1 rounded-md border border-emerald-200 shadow-xs">
                  Showing {filteredList.length} items
                </span>
                <span className="bg-white/80 px-2.5 py-1 rounded-md border border-emerald-200 shadow-xs">
                  Total Indent: {summary.totalIndent.toLocaleString('en-IN')}
                </span>
                <span className="bg-white/80 px-2.5 py-1 rounded-md border border-emerald-200 shadow-xs hidden md:inline">
                  CMHO Approved: {summary.totalCmhoApproved.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Report Data Table Container */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-500 space-y-3">
                  <ArrowPathIcon className="w-8 h-8 animate-spin text-emerald-600" />
                  <p className="text-sm font-medium">Loading CHC Preapproval Report data...</p>
                </div>
              ) : error ? (
                <div className="p-6 text-center text-red-600 space-y-2">
                  <p className="font-semibold text-sm">{error}</p>
                  <button
                    onClick={fetchReport}
                    className="text-xs text-indigo-600 underline font-medium hover:text-indigo-800"
                  >
                    Click to try again
                  </button>
                </div>
              ) : filteredList.length === 0 ? (
                <div className="py-16 text-center text-slate-500 space-y-1">
                  <p className="font-semibold text-base">No Records Found</p>
                  <p className="text-xs text-slate-400">
                    {searchTerm ? `No matching records found for "${searchTerm}"` : 'No indent data found for the selected financial year.'}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto max-h-[calc(100vh-320px)] print:max-h-none print:overflow-visible">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="sticky top-0 z-10 bg-[#0f2744] text-white font-semibold shadow-sm">
                      <tr className="divide-x divide-slate-700/60 uppercase text-[11px] tracking-wider text-center">
                        <th className="py-3 px-2 w-12">Sr No</th>
                        <th className="py-3 px-3 text-left min-w-[140px]">Facility Name</th>
                        <th className="py-3 px-2 text-center min-w-[80px]">Item Code</th>
                        <th className="py-3 px-3 text-left min-w-[220px]">Item Name</th>
                        <th className="py-3 px-3 text-left min-w-[120px]">Strength</th>
                        <th className="py-3 px-2 text-right min-w-[70px]">Rate</th>
                        <th className="py-3 px-2 text-right min-w-[90px]">
                          Issued From WH
                        </th>
                        <th className="py-3 px-2 text-right min-w-[100px]">
                          Actual Consumption
                        </th>
                        <th className="py-3 px-2 text-right min-w-[130px]">
                          Estimated Consumption For One Year
                        </th>
                        <th className="py-3 px-2 text-right min-w-[90px]">
                          Current Stock
                        </th>
                        <th className="py-3 px-2 text-right min-w-[95px] bg-indigo-900/40">
                          Facility Indent Qty
                        </th>
                        <th className="py-3 px-2 text-right min-w-[95px] bg-amber-900/40">
                          BMO Approved Qty
                        </th>
                        <th className="py-3 px-2 text-right min-w-[100px] bg-emerald-900/40">
                          CMHO Approved Qty
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-800">
                      {filteredList.map((row, idx) => (
                        <tr
                          key={idx}
                          className={`divide-x divide-slate-200 transition-colors hover:bg-slate-50/80 ${
                            idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'
                          }`}
                        >
                          <td className="py-2 px-2 text-center text-slate-500 font-medium">
                            {idx + 1}
                          </td>
                          <td className="py-2 px-3 font-semibold text-slate-900 whitespace-nowrap">
                            {row.facilityName}
                          </td>
                          <td className="py-2 px-2 text-center font-bold text-indigo-700 whitespace-nowrap">
                            {row.itemCode}
                          </td>
                          <td className="py-2 px-3 font-medium text-slate-900 min-w-[220px]">
                            {row.itemName}
                          </td>
                          <td className="py-2 px-3 text-slate-600 min-w-[120px]">
                            {row.strength || '-'}
                          </td>
                          <td className="py-2 px-2 text-right font-medium text-slate-700 whitespace-nowrap">
                            {row.rate !== null && row.rate !== undefined ? Number(row.rate).toFixed(2) : '0.00'}
                          </td>
                          <td className="py-2 px-2 text-right font-medium text-slate-700 whitespace-nowrap">
                            {row.issuedFromWh !== null && row.issuedFromWh !== undefined ? Number(row.issuedFromWh).toLocaleString('en-IN') : 0}
                          </td>
                          <td className="py-2 px-2 text-right font-medium text-slate-700 whitespace-nowrap">
                            {row.actualConsumption !== null && row.actualConsumption !== undefined ? Number(row.actualConsumption).toLocaleString('en-IN') : 0}
                          </td>
                          <td className="py-2 px-2 text-right font-medium text-slate-700 whitespace-nowrap">
                            {row.estimatedConsumption !== null && row.estimatedConsumption !== undefined ? Number(row.estimatedConsumption).toLocaleString('en-IN') : 0}
                          </td>
                          <td className="py-2 px-2 text-right font-medium text-slate-700 whitespace-nowrap">
                            {row.currentStock !== null && row.currentStock !== undefined ? Number(row.currentStock).toLocaleString('en-IN') : 0}
                          </td>
                          <td className="py-2 px-2 text-right font-bold text-indigo-900 bg-indigo-50/30 whitespace-nowrap">
                            {row.facilityIndentQty !== null && row.facilityIndentQty !== undefined ? Number(row.facilityIndentQty).toLocaleString('en-IN') : 0}
                          </td>
                          <td className="py-2 px-2 text-right font-bold text-amber-900 bg-amber-50/30 whitespace-nowrap">
                            {row.bmoApprovedQty !== null && row.bmoApprovedQty !== undefined ? Number(row.bmoApprovedQty).toLocaleString('en-IN') : 0}
                          </td>
                          <td className="py-2 px-2 text-right font-bold text-emerald-900 bg-emerald-50/30 whitespace-nowrap">
                            {row.cmhoApprovedQty !== null && row.cmhoApprovedQty !== undefined ? Number(row.cmhoApprovedQty).toLocaleString('en-IN') : 0}
                          </td>
                        </tr>
                      ))}
                    </tbody>

                    {/* Table Summary Footer */}
                    <tfoot className="sticky bottom-0 z-10 bg-slate-100 font-bold border-t-2 border-slate-300 text-slate-900">
                      <tr className="divide-x divide-slate-300">
                        <td colSpan={10} className="py-2.5 px-3 text-right uppercase tracking-wider text-xs font-bold text-slate-700">
                          Total Summary ({filteredList.length} Items):
                        </td>
                        <td className="py-2.5 px-2 text-right text-indigo-900 bg-indigo-100/60 whitespace-nowrap text-xs font-extrabold">
                          {summary.totalIndent.toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-2 text-right text-amber-900 bg-amber-100/60 whitespace-nowrap text-xs font-extrabold">
                          {summary.totalBmoApproved.toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-2 text-right text-emerald-900 bg-emerald-100/60 whitespace-nowrap text-xs font-extrabold">
                          {summary.totalCmhoApproved.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </div>

          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
}
