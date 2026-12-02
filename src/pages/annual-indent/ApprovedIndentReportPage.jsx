import React, { useState, useEffect, useMemo } from 'react';
import Header from '../../components/layout/Header';
import Sidebar from '../../components/layout/Sidebar';
import Footer from '../../components/layout/Footer';
import axios from '../../api/axios';
import { useAuth } from '../../hooks/useAuth';
import { useSelector } from 'react-redux';
import { getCurrentAndFutureFinYears } from '../../utils/indentYearHelper';
import { isPhcOrDhFacility } from '../../utils/facilityRoleHelper';
import {
  ArrowPathIcon,
  ArrowDownTrayIcon,
  PrinterIcon,
  MagnifyingGlassIcon,
  BuildingOffice2Icon,
  CalendarDaysIcon,
  ClipboardDocumentCheckIcon
} from '@heroicons/react/24/outline';

// ─── Excel (.xls) Export Helper ─────────────────────────────────────────────
function downloadAsExcel(headers, rows, filename) {
  const tableHtml = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8"/>
      <!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Approved Indent Report</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
    </head>
    <body>
      <table border="1">
        <thead>
          <tr style="background-color: #0f2744; color: #ffffff; font-weight: bold; text-align: center;">
            ${headers.map(h => `<th style="padding: 6px 12px;">${h}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${rows.map((row, idx) => `
            <tr style="background-color: ${idx % 2 === 0 ? '#ffffff' : '#f8fafc'};">
              ${row.map(cell => `<td style="padding: 4px 8px;">${cell !== null && cell !== undefined ? cell : ''}</td>`).join('')}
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

export default function ApprovedIndentReportPage() {
  const { user } = useAuth();
  const facilityType = useSelector((state) => state.menu?.facilityType);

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

  const isSelfFacilityOnly = useMemo(() => {
    return isPhcOrDhFacility(user, facilityType);
  }, [user, facilityType]);

  // Load Financial Years and Facilities on Mount
  useEffect(() => {
    async function loadDropdowns() {
      setDropdownLoading(true);
      try {
        const [fyRes, facRes] = await Promise.all([
          axios.get('/cmho-annual-indent/fin-years').catch(() => ({ data: { success: false, data: [] } })),
          axios.get('/cmho-annual-indent/approved-indent-facilities', {
            params: { facilityId: userFacilityId }
          }).catch(() => ({ data: { success: false, data: [] } }))
        ]);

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
            defaultFy = fyRes.data.data[currentIndex - 1]; // One year in the future
          } else if (fyRes.data.data.length > 0) {
            defaultFy = fyRes.data.data[0];
          }

          if (defaultFy) {
            setSelectedFinYear(String(defaultFy.accYrSetId));
          }
        }

        if (facRes.data?.success && Array.isArray(facRes.data.data)) {
          let facList = facRes.data.data;
          if (isSelfFacilityOnly && userFacilityId) {
            const selfOnly = facList.filter(f => String(f.facilityId) === String(userFacilityId));
            facList = selfOnly.length > 0
              ? selfOnly
              : [{ facilityId: userFacilityId, facilityName: user?.facilityName || 'My Facility' }];
          }
          setFacilities(facList);
          // Default to user's facility if present, else first facility
          const hasUserFac = facList.find(f => String(f.facilityId) === String(userFacilityId));
          if (hasUserFac) {
            setSelectedFacility(String(userFacilityId));
          } else if (facList.length > 0) {
            setSelectedFacility(String(facList[0].facilityId));
          } else if (userFacilityId) {
            setSelectedFacility(String(userFacilityId));
          }
        } else if (userFacilityId) {
          if (isSelfFacilityOnly) {
            setFacilities([{ facilityId: userFacilityId, facilityName: user?.facilityName || 'My Facility' }]);
          }
          setSelectedFacility(String(userFacilityId));
        }
      } catch (err) {
        console.error('Failed to load initial dropdowns:', err);
        setError('Failed to load filter dropdowns.');
      } finally {
        setDropdownLoading(false);
      }
    }

    loadDropdowns();
  }, [userFacilityId, isSelfFacilityOnly, user?.facilityName]);

  // Fetch report data when selectedFinYear or selectedFacility changes
  useEffect(() => {
    if (selectedFinYear && selectedFacility) {
      fetchReport();
    }
  }, [selectedFinYear, selectedFacility]);

  const fetchReport = async () => {
    if (!selectedFinYear || !selectedFacility) return;
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('/cmho-annual-indent/approved-indent-report', {
        params: {
          finYearId: selectedFinYear,
          facilityId: selectedFacility
        }
      });
      if (res.data?.success && Array.isArray(res.data.data)) {
        setReportList(res.data.data);
      } else {
        setReportList([]);
      }
    } catch (err) {
      console.error('Failed to fetch Approved Indent Report:', err);
      setError('Failed to load report data. Please try again.');
      setReportList([]);
    } finally {
      setLoading(false);
    }
  };

  // Filter list by search term
  const filteredList = useMemo(() => {
    if (!searchTerm.trim()) return reportList;
    const term = searchTerm.toLowerCase();
    return reportList.filter(r =>
      (r.itemName && r.itemName.toLowerCase().includes(term)) ||
      (r.itemCode && r.itemCode.toLowerCase().includes(term)) ||
      (r.groupName && r.groupName.toLowerCase().includes(term)) ||
      (r.categoryName && r.categoryName.toLowerCase().includes(term)) ||
      (r.edl && r.edl.toLowerCase().includes(term))
    );
  }, [reportList, searchTerm]);

  // Handle Excel Export
  const handleExportExcel = () => {
    if (filteredList.length === 0) return;
    const selYearObj = finYears.find(f => String(f.accYrSetId) === String(selectedFinYear));
    const yearText = selYearObj ? selYearObj.accYear : selectedFinYear;
    const selFacObj = facilities.find(f => String(f.facilityId) === String(selectedFacility));
    const facName = selFacObj ? selFacObj.facilityName : 'Facility';

    const headers = [
      'Sr.',
      'Category',
      'EDL/NonEDL',
      'Item Code',
      'Item Name',
      'Strength',
      'Group Name',
      'Issued From WH',
      'Consumption',
      'Current Stock',
      'Facility Indent Qty',
      'BMO Approved Qty',
      'CMHO Approved Qty',
      'Final Annual Indent Approval of CMHO Store'
    ];

    const rows = filteredList.map(r => [
      r.slNo,
      r.categoryName,
      r.edl,
      r.itemCode,
      r.itemName,
      r.strength1 || '—',
      r.groupName || '—',
      r.issuedFromWh,
      r.consumption,
      r.currentStock,
      r.facilityIndentQty,
      r.bmoApprovedQty > 0 ? r.bmoApprovedQty : 'N/A',
      r.cmhoApprovedQty > 0 ? r.cmhoApprovedQty : 'N/A',
      r.dhsApprovedQty
    ]);

    downloadAsExcel(headers, rows, `Approved_Indent_Report_${facName}_${yearText}`);
  };

  const handlePrint = () => {
    window.print();
  };

  const selectedFacName = useMemo(() => {
    const found = facilities.find(f => String(f.facilityId) === String(selectedFacility));
    return found ? found.facilityName : (reportList[0]?.facilityName || '');
  }, [facilities, selectedFacility, reportList]);

  return (
    <div className="flex flex-col h-screen bg-slate-50 font-sans antialiased text-slate-800">
      <Header />
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col min-h-0 overflow-y-auto">
          <div className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-4">

            {/* Breadcrumb / Top Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-700 shadow-xs">
                  <ClipboardDocumentCheckIcon className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-tight">
                    Approved Indent Report
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedFacName ? `${selectedFacName} • ` : ''}
                    Annual Indent Quantities Are In Numbers, Tablets, Capsules, Bottles, Vials (NOS) etc.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 print:hidden">
                <button
                  onClick={handleExportExcel}
                  disabled={loading || filteredList.length === 0}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs transition disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Export report to Excel"
                >
                  <ArrowDownTrayIcon className="w-4 h-4" />
                  <span>Excel</span>
                </button>
                <button
                  onClick={handlePrint}
                  disabled={loading || filteredList.length === 0}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-xs transition disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Print report"
                >
                  <PrinterIcon className="w-4 h-4" />
                  <span>Print</span>
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center justify-between">
                <span>{error}</span>
                <button onClick={() => setError('')} className="text-red-500 hover:text-red-800 font-bold ml-2">✕</button>
              </div>
            )}

            {/* Card Container */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">

              {/* Sub-bar: Fin Year, Facility Dropdown & Search Filter */}
              <div className="px-5 py-3.5 bg-slate-50/90 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 print:hidden">
                <div className="flex flex-wrap items-center gap-3">
                  
                  {/* Select Fin Year */}
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-slate-700 flex items-center gap-1 whitespace-nowrap">
                      <CalendarDaysIcon className="w-3.5 h-3.5 text-blue-600" />
                      Select Fin Year:
                    </label>
                    <div className="relative w-40">
                      <select
                        value={selectedFinYear}
                        onChange={(e) => setSelectedFinYear(e.target.value)}
                        disabled={dropdownLoading}
                        className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition disabled:opacity-50"
                      >
                        {finYears.map(fy => (
                          <option key={fy.accYrSetId} value={String(fy.accYrSetId)}>
                            {fy.accYear} {fy.isCurrent ? '(Current)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Select Facility (if multiple facilities available) */}
                  {facilities.length > 0 && (
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-semibold text-slate-700 flex items-center gap-1 whitespace-nowrap">
                        <BuildingOffice2Icon className="w-3.5 h-3.5 text-indigo-600" />
                        Facility:
                      </label>
                      <div className="relative w-56 sm:w-64">
                        <select
                          value={selectedFacility}
                          onChange={(e) => setSelectedFacility(e.target.value)}
                          disabled={dropdownLoading}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition disabled:opacity-50 truncate"
                        >
                          {facilities.map(fac => (
                            <option key={fac.facilityId} value={String(fac.facilityId)}>
                              {fac.facilityName}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  {/* Refresh Button */}
                  <button
                    onClick={fetchReport}
                    disabled={loading}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition shadow-xs disabled:opacity-50"
                    title="Reload report data"
                  >
                    <ArrowPathIcon className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                </div>

                {/* Searchbar & Results Count */}
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="relative w-full sm:w-64">
                    <MagnifyingGlassIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search item, code, category..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    />
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium whitespace-nowrap">
                    Showing <span className="font-bold text-slate-700">{filteredList.length}</span> of {reportList.length} items
                  </div>
                </div>
              </div>

              {/* Title Banner (Matching original ASPX header) */}
              <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-cyan-900 text-white px-5 py-2.5 text-center text-xs font-bold tracking-wide shadow-xs">
                Approved Annual Indents At Various Authority &amp; Final AI Distribution From CMHO Store (Last Column)
              </div>

              {/* Table Content */}
              <div className="overflow-x-auto min-h-[300px] flex-1">
                {loading ? (
                  <div className="py-20 flex flex-col items-center justify-center gap-3">
                    <ArrowPathIcon className="w-8 h-8 text-blue-600 animate-spin" />
                    <span className="text-xs font-semibold text-slate-500">Loading approved indent report...</span>
                  </div>
                ) : filteredList.length === 0 ? (
                  <div className="py-20 text-center text-slate-400">
                    <ClipboardDocumentCheckIcon className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                    <p className="text-sm font-semibold text-slate-600">No records found</p>
                    <p className="text-xs text-slate-400 mt-1">
                      No approved annual indent data available for the selected financial year.
                    </p>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-800 text-white font-semibold border-b border-slate-700 sticky top-0 z-10 text-[11px]">
                        <th className="py-2.5 px-3 w-10 text-center">Sr.</th>
                        <th className="py-2.5 px-3 whitespace-nowrap">Category</th>
                        <th className="py-2.5 px-3 whitespace-nowrap text-center">EDL Status</th>
                        <th className="py-2.5 px-3 whitespace-nowrap">Item Code</th>
                        <th className="py-2.5 px-3 min-w-[200px]">Item Name</th>
                        <th className="py-2.5 px-3 min-w-[140px]">Strength</th>
                        <th className="py-2.5 px-3 whitespace-nowrap">Group Name</th>
                        <th className="py-2.5 px-3 text-right whitespace-nowrap bg-slate-900/40">Issued from WH</th>
                        <th className="py-2.5 px-3 text-right whitespace-nowrap">Consumption</th>
                        <th className="py-2.5 px-3 text-right whitespace-nowrap">Current Stock</th>
                        <th className="py-2.5 px-3 text-right whitespace-nowrap bg-blue-950/40">Facility Indent Qty</th>
                        <th className="py-2.5 px-3 text-right whitespace-nowrap">BMO Approved Qty</th>
                        <th className="py-2.5 px-3 text-right whitespace-nowrap">CMHO Approved Qty</th>
                        <th className="py-2.5 px-3 text-right whitespace-nowrap bg-teal-950 text-teal-200 border-l border-teal-800">
                          Final AI Distribution<br/>of CMHO Store
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {filteredList.map((row, idx) => (
                        <tr
                          key={`${row.itemCode}-${idx}`}
                          className="hover:bg-blue-50/50 transition-colors odd:bg-white even:bg-slate-50/40"
                        >
                          <td className="py-2 px-3 text-center text-slate-500 font-mono text-[11px]">{row.slNo}</td>
                          <td className="py-2 px-3 whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
                              {row.categoryName || '—'}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-center whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              row.edl === 'EDL' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}>
                              {row.edl}
                            </span>
                          </td>
                          <td className="py-2 px-3 font-mono font-bold text-slate-800 whitespace-nowrap">{row.itemCode}</td>
                          <td className="py-2 px-3 font-medium text-slate-900 leading-snug">{row.itemName}</td>
                          <td className="py-2 px-3 text-slate-600 text-[11px]">{row.strength1 || '—'}</td>
                          <td className="py-2 px-3 text-slate-600 text-[11px] whitespace-nowrap">{row.groupName || '—'}</td>
                          <td className="py-2 px-3 text-right font-medium text-slate-700 bg-slate-50/50 font-mono">
                            {row.issuedFromWh.toLocaleString('en-IN')}
                          </td>
                          <td className="py-2 px-3 text-right font-medium text-slate-700 font-mono">
                            {row.consumption.toLocaleString('en-IN')}
                          </td>
                          <td className="py-2 px-3 text-right font-medium text-slate-700 font-mono">
                            {row.currentStock.toLocaleString('en-IN')}
                          </td>
                          <td className="py-2 px-3 text-right font-bold text-blue-900 bg-blue-50/30 font-mono">
                            {row.facilityIndentQty.toLocaleString('en-IN')}
                          </td>
                          <td className="py-2 px-3 text-right font-semibold font-mono">
                            {row.bmoApprovedQty > 0 ? (
                              <span className="text-slate-800">{row.bmoApprovedQty.toLocaleString('en-IN')}</span>
                            ) : (
                              <span className="text-slate-400 font-normal">N/A</span>
                            )}
                          </td>
                          <td className="py-2 px-3 text-right font-semibold font-mono">
                            {row.cmhoApprovedQty > 0 ? (
                              <span className="text-slate-800">{row.cmhoApprovedQty.toLocaleString('en-IN')}</span>
                            ) : (
                              <span className="text-slate-400 font-normal">N/A</span>
                            )}
                          </td>
                          <td className="py-2 px-3 text-right font-bold text-teal-800 bg-teal-50/60 border-l border-teal-100 font-mono">
                            {row.dhsApprovedQty.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Table Footer */}
              {!loading && filteredList.length > 0 && (
                <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
                  <span>
                    Report generated for <strong className="text-slate-700">{selectedFacName}</strong> • Fin Year: <strong className="text-slate-700">
                      {finYears.find(f => String(f.accYrSetId) === String(selectedFinYear))?.accYear || selectedFinYear}
                    </strong>
                  </span>
                  <span className="text-[11px] text-slate-400">All quantities are in NOS</span>
                </div>
              )}
            </div>

          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
}
