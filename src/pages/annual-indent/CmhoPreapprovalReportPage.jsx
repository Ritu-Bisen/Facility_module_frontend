import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Select from 'react-select';
import Header from '../../components/layout/Header';
import Sidebar from '../../components/layout/Sidebar';
import Footer from '../../components/layout/Footer';
import axios from '../../api/axios';
import { useAuth } from '../../hooks/useAuth';
import {
  ArrowPathIcon,
  ArrowDownTrayIcon,
  PrinterIcon,
  CalendarDaysIcon,
  FunnelIcon,
  BuildingOffice2Icon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const PAGE_SIZE = 50;

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function downloadAsExcel(headers, rows, filename) {
  const tableHtml = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8"/>
      <!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>CMHO Preapproval Report</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
    </head>
    <body>
      <table border="1" style="border-collapse:collapse; font-family:Arial,sans-serif; font-size:12px;">
        <thead>
          <tr style="background-color:#003399; color:#ffffff; font-weight:bold; height:32px;">
            ${headers.map(h => `<th style="padding:6px 12px; border:1px solid #cbd5e1; text-align:left;">${escapeHtml(h)}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${rows.map((row, i) => `
            <tr style="background-color:${i % 2 === 0 ? '#ffffff' : '#f8fafc'}; height:28px;">
              ${row.map((cell, cIdx) => `<td style="padding:5px 10px; border:1px solid #e2e8f0; ${cIdx === 0 ? 'text-align:center;' : cIdx >= 5 ? 'text-align:right;' : ''}">${escapeHtml(cell)}</td>`).join('')}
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
  a.download = filename.endsWith('.xls') ? filename : `${filename}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function formatQty(val) {
  if (val === '-' || val === null || val === undefined || val === '') return '-';
  const num = Number(val);
  return Number.isNaN(num) ? String(val) : num.toLocaleString('en-IN');
}

const itemSelectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: '38px',
    borderRadius: '0.5rem',
    borderColor: state.isFocused ? '#059669' : '#cbd5e1',
    boxShadow: state.isFocused ? '0 0 0 1px #059669' : 'none',
    backgroundColor: '#ffffff',
    fontSize: '0.875rem',
    '&:hover': { borderColor: '#94a3b8' }
  }),
  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
  menu: (base) => ({ ...base, fontSize: '0.875rem', borderRadius: '0.5rem' }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected ? '#0f172a' : state.isFocused ? '#f1f5f9' : '#ffffff',
    color: state.isSelected ? '#ffffff' : '#1e293b',
    cursor: 'pointer'
  })
};

export default function CmhoPreapprovalReportPage() {
  const { user } = useAuth();

  const [finYears, setFinYears] = useState([]);
  const [selectedFinYear, setSelectedFinYear] = useState('547');
  const [reportList, setReportList] = useState([]);
  const [itemFilterOptions, setItemFilterOptions] = useState([]);
  const [facilityFilterOptions, setFacilityFilterOptions] = useState([]);
  const [selectedItemOption, setSelectedItemOption] = useState(null);
  const [selectedFacility, setSelectedFacility] = useState('ALL');
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [summary, setSummary] = useState({ facilityIndentQty: 0, bmoApprovedQty: 0, cmhoApprovedQty: 0 });
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [dropdownLoading, setDropdownLoading] = useState(true);
  const [error, setError] = useState('');

  const tableScrollRef = useRef(null);
  const sentinelRef = useRef(null);
  const requestSeqRef = useRef(0);
  const isFetchingRef = useRef(false);

  const facilityId = useMemo(() => {
    try {
      const stored = localStorage.getItem('user');
      return user?.facilityId || (stored ? JSON.parse(stored)?.facilityId : null) || localStorage.getItem('facilityId');
    } catch {
      return user?.facilityId || localStorage.getItem('facilityId');
    }
  }, [user]);

  useEffect(() => {
    async function loadFinYears() {
      setDropdownLoading(true);
      try {
        const res = await axios.get('/cmho-annual-indent/fin-years');
        if (res.data?.success && Array.isArray(res.data.data)) {
          const list = res.data.data;
          setFinYears(list);
          // Match DetailCMHOAprovalItemStatus.aspx.cs default ddlFinYear.SelectedValue = "547"
          const defaultFy =
            list.find(fy => String(fy.accYrSetId) === '547') ||
            list.find(fy => fy.isCurrent) ||
            list[0];
          if (defaultFy) {
            setSelectedFinYear(String(defaultFy.accYrSetId));
          }
        }
      } catch (err) {
        console.error('Failed to load financial years:', err);
        setError('Failed to load financial years.');
      } finally {
        setDropdownLoading(false);
      }
    }

    loadFinYears();
  }, []);

  // Load distinct Item Code - Item Name and Facility Name filter options for the chosen Fin Year
  useEffect(() => {
    let active = true;
    async function loadFilterOptions() {
      if (!selectedFinYear || selectedFinYear === '0') {
        setItemFilterOptions([]);
        setFacilityFilterOptions([]);
        return;
      }
      try {
        const res = await axios.get('/cmho-annual-indent/preapproval-report-filters', {
          params: { finYearId: selectedFinYear, facilityId }
        });
        if (!active) return;
        if (res.data?.success && res.data.data) {
          const rawItems = Array.isArray(res.data.data.items) ? res.data.data.items : [];
          setItemFilterOptions(
            rawItems.map(it => ({
              value: it.itemCode || it.itemName,
              label: it.itemCode && it.itemName ? `${it.itemCode} - ${it.itemName}` : it.itemCode || it.itemName
            }))
          );
          setFacilityFilterOptions(Array.isArray(res.data.data.facilities) ? res.data.data.facilities : []);
        }
      } catch (err) {
        console.error('Failed to load preapproval filter options:', err);
      }
    }

    setSelectedItemOption(null);
    setSelectedFacility('ALL');
    loadFilterOptions();
    return () => {
      active = false;
    };
  }, [selectedFinYear, facilityId]);

  const fetchReportPage = useCallback(
    async (targetPage = 1, append = false) => {
      if (!selectedFinYear || selectedFinYear === '0') return;
      if (append && isFetchingRef.current) return;

      const reqId = ++requestSeqRef.current;
      isFetchingRef.current = true;
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setError('');
      }

      try {
        const res = await axios.get('/cmho-annual-indent/preapproval-report', {
          params: {
            finYearId: selectedFinYear,
            facilityId,
            page: targetPage,
            limit: PAGE_SIZE,
            ...(selectedItemOption?.value ? { itemCode: selectedItemOption.value } : {}),
            ...(selectedFacility && selectedFacility !== 'ALL' ? { facilityName: selectedFacility } : {})
          }
        });

        if (reqId !== requestSeqRef.current) return;

        if (res.data?.success && Array.isArray(res.data.data)) {
          const rows = res.data.data;
          const pagination = res.data.pagination || {};
          const serverSummary = res.data.summary;

          setReportList(prev => (append ? [...prev, ...rows] : rows));
          setPage(pagination.page || targetPage);
          setTotalCount(pagination.totalCount ?? rows.length);
          setHasMore(Boolean(pagination.hasMore));
          if (serverSummary) {
            setSummary(serverSummary);
          } else if (!append) {
            setSummary({ facilityIndentQty: 0, bmoApprovedQty: 0, cmhoApprovedQty: 0 });
          }
        } else if (!append) {
          setReportList([]);
          setTotalCount(0);
          setHasMore(false);
          setSummary({ facilityIndentQty: 0, bmoApprovedQty: 0, cmhoApprovedQty: 0 });
        }
      } catch (err) {
        if (reqId !== requestSeqRef.current) return;
        console.error('Failed to fetch CMHO Preapproval Report:', err);
        const apiMsg = err.response?.data?.error;
        setError(apiMsg || 'Failed to load CMHO Preapproval Report. Please try again.');
        if (!append) {
          setReportList([]);
          setTotalCount(0);
          setHasMore(false);
        }
      } finally {
        if (reqId === requestSeqRef.current) {
          isFetchingRef.current = false;
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [selectedFinYear, facilityId, selectedItemOption, selectedFacility]
  );

  // Reset to page 1 whenever Fin Year or filters change
  useEffect(() => {
    if (selectedFinYear && selectedFinYear !== '0') {
      fetchReportPage(1, false);
    } else {
      requestSeqRef.current += 1;
      isFetchingRef.current = false;
      setReportList([]);
      setTotalCount(0);
      setHasMore(false);
      setSummary({ facilityIndentQty: 0, bmoApprovedQty: 0, cmhoApprovedQty: 0 });
    }
  }, [selectedFinYear, selectedItemOption, selectedFacility, fetchReportPage]);

  // Infinite scroll: automatically fetch next 50 rows when sentinel nears bottom of table viewport
  useEffect(() => {
    const sentinel = sentinelRef.current;
    const scrollRoot = tableScrollRef.current;
    if (!sentinel || !scrollRoot || !hasMore || loading || loadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasMore && !isFetchingRef.current) {
          fetchReportPage(page + 1, true);
        }
      },
      {
        root: scrollRoot,
        rootMargin: '250px',
        threshold: 0
      }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, page, fetchReportPage]);

  const handleExportExcel = async () => {
    if (reportList.length === 0 || exporting) return;
    setExporting(true);
    try {
      let rowsToExport = reportList;
      if (hasMore || totalCount > reportList.length) {
        const res = await axios.get('/cmho-annual-indent/preapproval-report', {
          params: {
            finYearId: selectedFinYear,
            facilityId,
            all: true,
            ...(selectedItemOption?.value ? { itemCode: selectedItemOption.value } : {}),
            ...(selectedFacility && selectedFacility !== 'ALL' ? { facilityName: selectedFacility } : {})
          }
        });
        if (res.data?.success && Array.isArray(res.data.data)) {
          rowsToExport = res.data.data;
        }
      }

      const headers = [
        'Sr No',
        'Facility Name',
        'Item Code',
        'Item Name',
        'Strength',
        'Facility Indent Qty',
        'BMO Approved Qty',
        'CMHO Approved Qty'
      ];
      const rows = rowsToExport.map((r, idx) => [
        idx + 1,
        r.facilityName,
        r.itemCode,
        r.itemName,
        r.strength,
        r.facilityIndentQty ?? 0,
        r.bmoApprovedQty ?? 0,
        r.cmhoApprovedQty ?? '-'
      ]);
      downloadAsExcel(headers, rows, 'CMHOPreApprovalList.xls');
    } catch (err) {
      console.error('Failed to export CMHO Preapproval Report:', err);
      setError('Failed to download full Excel export. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const handleResetFilters = () => {
    setSelectedItemOption(null);
    setSelectedFacility('ALL');
  };

  const hasActiveFilters = Boolean(selectedItemOption) || selectedFacility !== 'ALL';

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden font-sans">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <main
            className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-6 print:p-0 print:overflow-visible"
          >
            <div className="max-w-7xl mx-auto space-y-5">
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden print:border-none print:shadow-none">
                {/* Header Banner */}
                <div className="bg-[#0f172a] text-white px-5 py-4 flex flex-col md:flex-row items-center justify-between gap-3 border-b border-slate-800">
                  <div className="flex items-center gap-2.5 text-center md:text-left">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-400"></div>
                    <h2 className="font-bold text-base md:text-lg tracking-wide">
                      Report : CMHO Preapproval Report
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 print:hidden">
                    <button
                      onClick={handleExportExcel}
                      disabled={reportList.length === 0 || exporting}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg text-xs transition shadow-sm disabled:opacity-40 cursor-pointer"
                      title="Download Excel File"
                    >
                      <ArrowDownTrayIcon className="w-4 h-4" />
                      {exporting ? 'Preparing Excel...' : 'Download Excel File'}
                    </button>
                    <button
                      onClick={() => window.print()}
                      disabled={reportList.length === 0}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-lg text-xs transition border border-slate-700 shadow-sm disabled:opacity-40 cursor-pointer"
                      title="Print Report"
                    >
                      <PrinterIcon className="w-4 h-4" />
                      Print
                    </button>
                    <button
                      onClick={() => fetchReportPage(1, false)}
                      disabled={loading || !selectedFinYear || selectedFinYear === '0'}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-lg text-xs transition border border-slate-700 shadow-sm disabled:opacity-40 cursor-pointer"
                      title="Refresh Report"
                    >
                      <ArrowPathIcon className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                      Refresh
                    </button>
                  </div>
                </div>

                {/* Filter Bar: Fin Year, Searchable Item Code - Item Name, Facility Name */}
                <div className="bg-slate-50/70 px-5 py-4 border-b border-slate-200 print:hidden">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                    {/* Select Fin Year */}
                    <div className="md:col-span-3">
                      <label
                        htmlFor="cmho-preapproval-finyear"
                        className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider"
                      >
                        <CalendarDaysIcon className="w-4 h-4 text-slate-400" />
                        Select Fin Year
                      </label>
                      <select
                        id="cmho-preapproval-finyear"
                        value={selectedFinYear}
                        onChange={(e) => setSelectedFinYear(e.target.value)}
                        disabled={dropdownLoading}
                        className="w-full h-[38px] px-3 bg-white border border-slate-300 rounded-lg text-sm font-semibold text-slate-800 shadow-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none cursor-pointer"
                      >
                        <option value="0">Select Fin Year</option>
                        {finYears.map((fy) => (
                          <option key={fy.accYrSetId} value={String(fy.accYrSetId)}>
                            {fy.accYear}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Searchable Item Code - Item Name Filter */}
                    <div className="md:col-span-5">
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">
                        <FunnelIcon className="w-4 h-4 text-slate-400" />
                        Item Code - Item Name
                      </label>
                      <Select
                        inputId="cmho-preapproval-item-filter"
                        options={itemFilterOptions}
                        value={selectedItemOption}
                        onChange={setSelectedItemOption}
                        isClearable
                        isSearchable
                        isDisabled={itemFilterOptions.length === 0}
                        placeholder="All Items (Search Item Code or Name)..."
                        styles={itemSelectStyles}
                        menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                      />
                    </div>

                    {/* Facility Name Filter */}
                    <div className="md:col-span-4 flex items-end gap-2">
                      <div className="flex-1 min-w-0">
                        <label
                          htmlFor="cmho-preapproval-facility-filter"
                          className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider"
                        >
                          <BuildingOffice2Icon className="w-4 h-4 text-slate-400" />
                          Facility Name
                        </label>
                        <select
                          id="cmho-preapproval-facility-filter"
                          value={selectedFacility}
                          onChange={(e) => setSelectedFacility(e.target.value)}
                          disabled={facilityFilterOptions.length === 0}
                          className="w-full h-[38px] px-3 bg-white border border-slate-300 rounded-lg text-sm text-slate-800 shadow-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none cursor-pointer"
                        >
                          <option value="ALL">All Facilities ({facilityFilterOptions.length})</option>
                          {facilityFilterOptions.map((fname) => (
                            <option key={fname} value={fname}>
                              {fname}
                            </option>
                          ))}
                        </select>
                      </div>

                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={handleResetFilters}
                          className="h-[38px] px-3 inline-flex items-center gap-1 text-xs font-semibold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition shrink-0 cursor-pointer"
                          title="Reset Filters"
                        >
                          <XMarkIcon className="w-4 h-4" />
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Error Alert */}
                {error && (
                  <div className="mx-5 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 font-medium">
                    {error}
                  </div>
                )}

                {/* Record Count Strip */}
                {!loading && totalCount > 0 && (
                  <div className="px-5 pt-3 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      Loaded <strong className="text-slate-800">{reportList.length}</strong> of{' '}
                      <strong className="text-slate-800">{totalCount}</strong> records
                      {hasMore ? ' (scroll down to load next 50)' : ''}
                    </span>
                  </div>
                )}

                {/* Report Table */}
                <div className="p-5">
                  {loading ? (
                    <div className="py-16 flex flex-col items-center justify-center text-slate-500 gap-3">
                      <ArrowPathIcon className="w-8 h-8 animate-spin text-emerald-600" />
                      <span className="text-sm font-medium">Loading CMHO Preapproval Report...</span>
                    </div>
                  ) : reportList.length === 0 ? (
                    <div className="py-16 text-center text-slate-500 text-sm border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                      {hasActiveFilters
                        ? 'No records match the selected Item or Facility filter.'
                        : 'No CMHO preapproval records found for the selected financial year.'}
                    </div>
                  ) : (
                    <>
                      <div
                        ref={tableScrollRef}
                        className="max-h-[calc(100vh-310px)] min-h-[320px] overflow-auto border border-slate-200 rounded-lg print:max-h-none print:overflow-visible"
                      >
                        <table className="w-full border-separate border-spacing-0 text-sm">
                          <thead className="sticky top-0 z-10 bg-[#003399]">
                            <tr className="bg-[#003399] text-white text-xs uppercase tracking-wider">
                              <th className="py-3 px-3 text-center border-b border-r border-blue-800 w-14">Sr No</th>
                              <th className="py-3 px-3 text-left border-b border-r border-blue-800">Facility Name</th>
                              <th className="py-3 px-3 text-left border-b border-r border-blue-800">Item Code</th>
                              <th className="py-3 px-3 text-left border-b border-r border-blue-800">Item Name</th>
                              <th className="py-3 px-3 text-left border-b border-r border-blue-800">Strength</th>
                              <th className="py-3 px-3 text-right border-b border-r border-blue-800">Facility Indent Qty</th>
                              <th className="py-3 px-3 text-right border-b border-r border-blue-800">BMO Approved Qty</th>
                              <th className="py-3 px-3 text-right border-b border-blue-800">CMHO Approved Qty</th>
                            </tr>
                          </thead>
                          <tbody>
                            {reportList.map((row, idx) => (
                              <tr
                                key={`${row.slNo}-${row.itemCode}-${row.facilityName}-${idx}`}
                                className={`hover:bg-blue-50/40 transition-colors ${
                                  idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'
                                }`}
                              >
                                <td className="py-2.5 px-3 text-center text-slate-600 font-medium border-b border-r border-slate-200">
                                  {row.slNo || idx + 1}
                                </td>
                                <td className="py-2.5 px-3 text-slate-800 font-medium border-b border-r border-slate-200">
                                  {row.facilityName}
                                </td>
                                <td className="py-2.5 px-3 text-slate-700 font-mono text-xs font-semibold border-b border-r border-slate-200">
                                  {row.itemCode}
                                </td>
                                <td className="py-2.5 px-3 text-slate-800 border-b border-r border-slate-200">
                                  {row.itemName}
                                </td>
                                <td className="py-2.5 px-3 text-slate-600 border-b border-r border-slate-200">
                                  {row.strength}
                                </td>
                                <td className="py-2.5 px-3 text-right font-semibold text-slate-800 border-b border-r border-slate-200">
                                  {formatQty(row.facilityIndentQty)}
                                </td>
                                <td className="py-2.5 px-3 text-right font-semibold text-blue-700 border-b border-r border-slate-200">
                                  {formatQty(row.bmoApprovedQty)}
                                </td>
                                <td className="py-2.5 px-3 text-right font-semibold text-emerald-700 border-b border-slate-200">
                                  {formatQty(row.cmhoApprovedQty)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot>
                            <tr className="bg-slate-100 font-bold text-slate-900">
                              <td colSpan={5} className="py-3 px-3 text-right border-t-2 border-slate-300 border-r border-slate-200">
                                Total ({totalCount} matching rows):
                              </td>
                              <td className="py-3 px-3 text-right border-t-2 border-slate-300 border-r border-slate-200">
                                {formatQty(summary.facilityIndentQty)}
                              </td>
                              <td className="py-3 px-3 text-right text-blue-800 border-t-2 border-slate-300 border-r border-slate-200">
                                {formatQty(summary.bmoApprovedQty)}
                              </td>
                              <td className="py-3 px-3 text-right text-emerald-800 border-t-2 border-slate-300">
                                {formatQty(summary.cmhoApprovedQty)}
                              </td>
                            </tr>
                          </tfoot>
                        </table>

                        {/* Infinite Scroll Sentinel / Load More Footer */}
                        <div ref={sentinelRef} className="py-3 flex flex-col items-center justify-center gap-2 bg-white print:hidden">
                          {loadingMore ? (
                            <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 py-1">
                              <ArrowPathIcon className="w-4 h-4 animate-spin text-emerald-600" />
                              Loading next {PAGE_SIZE} records...
                            </div>
                          ) : hasMore ? (
                            <button
                              type="button"
                              onClick={() => fetchReportPage(page + 1, true)}
                              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition cursor-pointer"
                            >
                              Load More ({totalCount - reportList.length} remaining)
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">
                              All {totalCount} records loaded
                            </span>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
}
