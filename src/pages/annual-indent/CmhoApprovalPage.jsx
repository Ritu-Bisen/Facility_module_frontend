import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../../components/layout/Header';
import Sidebar from '../../components/layout/Sidebar';
import Footer from '../../components/layout/Footer';
import axios from '../../api/axios';
import { useAuth } from '../../hooks/useAuth';
import Swal from 'sweetalert2';
import { getCurrentAndFutureFinYears } from '../../utils/indentYearHelper';
import {
  ArrowPathIcon,
  PrinterIcon,
  ArrowLeftIcon,
  PlusIcon
} from '@heroicons/react/24/outline';

const toIsoDate = (val) => {
  const s = String(val || '').trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : '';
};

const toDisplayDate = (val) => {
  const s = String(val || '').trim();
  if (!s) return '';
  if (/^\d{2}-\d{2}-\d{4}$/.test(s)) return s;
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : s;
};

const EMPTY_CATEGORY_DATA = {
  bmoCurrentStock: 0,
  bmoConsumeQty: 0,
  bmoApr: 0,
  uphcCurrentStock: 0,
  uphcConsumeQty: 0,
  uphcApr: 0,
  dhsCurrentStock: 0,
  dhsConsumeQty: 0,
  dhsApr: 0,
  cmhoCurrentStock: 0,
  cmhoConsumeQty: 0,
  cmhoApr: 0,
  chCurrentStock: 0,
  chConsumeQty: 0,
  chApr: 0,
  uhwcCurrentStock: 0,
  uhwcConsumeQty: 0,
  uhwcApr: 0,
  cmhoApprovedQty: 0,
  remarks: ''
};

export default function CmhoApprovalPage() {
  const { user } = useAuth();
  const location = useLocation();

  const initialViewMode = useMemo(() => {
    const path = (location?.pathname || '').toLowerCase();
    if (path.includes('summarycmhoapprovalreport')) return 'summaryReport';
    if (path.includes('cmhoapproval.aspx')) return 'approvalDetails';
    return 'main';
  }, [location?.pathname]);

  // Financial Years
  const [finYears, setFinYears] = useState([]);
  const [selectedFinYear, setSelectedFinYear] = useState('');
  const [dropdownLoading, setDropdownLoading] = useState(true);

  // Main Grid Data (CMHOApprovalMain.aspx)
  const [overviewList, setOverviewList] = useState([]);
  const [loadingOverview, setLoadingOverview] = useState(false);

  // View State: 'main' | 'approvalDetails' | 'summaryReport'
  const [viewMode, setViewMode] = useState(initialViewMode);

  // Approval Details State (CMHOApproval.aspx)
  const [drugs, setDrugs] = useState([]);
  const [selectedDrug, setSelectedDrug] = useState('0');
  const [loadingDrugs, setLoadingDrugs] = useState(false);
  const [itemApprovalData, setItemApprovalData] = useState(null);
  const [loadingItemData, setLoadingItemData] = useState(false);
  const [approvedQtyInput, setApprovedQtyInput] = useState('');
  const [remarksInput, setRemarksInput] = useState('');
  const [savingItem, setSavingItem] = useState(false);
  const [dispatchNo, setDispatchNo] = useState('');
  const [dispatchDate, setDispatchDate] = useState('');
  const [isFrozen, setIsFrozen] = useState(false);
  const [savingDispatch, setSavingDispatch] = useState(false);
  const [freezing, setFreezing] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ text: '', isError: false });

  // Summary Report State (SummaryCMHOApprovalReport.aspx)
  const [summaryReportList, setSummaryReportList] = useState([]);
  const [loadingSummary, setLoadingSummary] = useState(false);

  // Effective IDs
  const facilityId = useMemo(() => {
    return user?.facilityId || (localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user'))?.facilityId : null) || localStorage.getItem('facilityId') || '23421';
  }, [user]);

  const districtId = useMemo(() => {
    return user?.districtId || (localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user'))?.districtId : null) || localStorage.getItem('districtId') || '';
  }, [user]);

  // Load Financial Years on Mount
  useEffect(() => {
    loadFinYears();
  }, []);

  const loadFinYears = async () => {
    setDropdownLoading(true);
    try {
      const res = await axios.get('/cmho-annual-indent/fin-years');
      if (res.data?.success && Array.isArray(res.data.data)) {
        setFinYears(res.data.data);
        const { futureFyFull, futureFyShort } = getCurrentAndFutureFinYears();
        const futureFy = res.data.data.find(fy => {
          const text = String(fy.accYear || '').replace(/\s+/g, '');
          return text === futureFyFull || text.includes(futureFyShort) || text.includes(futureFyFull);
        });
        const currentIdx = res.data.data.findIndex(fy => fy.isCurrent);
        const nextFy = currentIdx > 0 ? res.data.data[currentIdx - 1] : null;
        const defaultFy = futureFy || nextFy || res.data.data.find(fy => fy.isCurrent) || res.data.data[0];

        if (defaultFy) {
          setSelectedFinYear(String(defaultFy.accYrSetId));
        }
      }
    } catch (err) {
      console.error('Failed to load Fin Years:', err);
    } finally {
      setDropdownLoading(false);
    }
  };

  // Fetch Main Grid whenever FinYear changes
  const fetchMainList = useCallback(async (fyId = selectedFinYear) => {
    if (!fyId) return;
    setLoadingOverview(true);
    try {
      const res = await axios.get('/cmho-annual-indent/approval-main', {
        params: { facilityId, finYearId: fyId }
      });
      if (res.data?.success && Array.isArray(res.data.data)) {
        setOverviewList(res.data.data);
      } else {
        setOverviewList([]);
      }
    } catch (err) {
      console.error('Error fetching CMHO approval overview:', err);
      setOverviewList([]);
    } finally {
      setLoadingOverview(false);
    }
  }, [facilityId, selectedFinYear]);

  useEffect(() => {
    if (!selectedFinYear) return;
    fetchMainList(selectedFinYear);
  }, [selectedFinYear, fetchMainList]);

  // Fetch Drugs for Approval View (BindItems)
  const fetchDrugs = useCallback(async (fyId = selectedFinYear) => {
    if (!fyId) return;
    setLoadingDrugs(true);
    try {
      const res = await axios.get('/cmho-annual-indent/drugs', {
        params: { districtId, facilityId, finYearId: fyId }
      });
      if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        const list = res.data.data;
        setDrugs(list);
        setSelectedDrug(prev => {
          const existing = list.find(d => String(d.itemId) === String(prev));
          if (existing) return String(existing.itemId);
          const ranitidine = list.find(d =>
            String(d.itemCode || '').toUpperCase() === 'D452' ||
            String(d.itemName || '').toUpperCase().includes('RANITIDINE')
          );
          return String(ranitidine ? ranitidine.itemId : list[0].itemId);
        });
      } else {
        setDrugs([]);
        setSelectedDrug('0');
        setItemApprovalData({ categoryData: { ...EMPTY_CATEGORY_DATA } });
        setApprovedQtyInput('0');
        setRemarksInput('');
      }
    } catch (err) {
      console.error('Error fetching drugs:', err);
      setDrugs([]);
      setSelectedDrug('0');
    } finally {
      setLoadingDrugs(false);
    }
  }, [districtId, facilityId, selectedFinYear]);

  // Fetch Dispatch Details (BindDispatch)
  const fetchDispatchDetails = useCallback(async (fyId = selectedFinYear) => {
    if (!fyId) return;
    try {
      const res = await axios.get('/cmho-annual-indent/dispatch-details', {
        params: { facilityId, finYearId: fyId }
      });
      if (res.data?.success && res.data.data) {
        setDispatchNo(res.data.data.dispatchNo || '');
        setDispatchDate(toIsoDate(res.data.data.dispatchDate || ''));
        setIsFrozen(Boolean(res.data.data.isFrozen));
      } else {
        setDispatchNo('');
        setDispatchDate('');
        setIsFrozen(false);
      }
    } catch (err) {
      console.error('Error fetching dispatch details:', err);
      setDispatchNo('');
      setDispatchDate('');
      setIsFrozen(false);
    }
  }, [facilityId, selectedFinYear]);

  // Fetch Summary Report
  const fetchSummaryReport = useCallback(async (fyId = selectedFinYear) => {
    if (!fyId) return;
    setLoadingSummary(true);
    try {
      const res = await axios.get('/cmho-annual-indent/summary-report', {
        params: { districtId, facilityId, finYearId: fyId }
      });
      if (res.data?.success && Array.isArray(res.data.data)) {
        setSummaryReportList(res.data.data);
      } else {
        setSummaryReportList([]);
      }
    } catch (err) {
      console.error('Error fetching summary report:', err);
      setSummaryReportList([]);
    } finally {
      setLoadingSummary(false);
    }
  }, [districtId, facilityId, selectedFinYear]);

  // Re-bind drugs and dispatch whenever viewMode === 'approvalDetails' or selectedFinYear changes
  useEffect(() => {
    if (viewMode === 'approvalDetails' && selectedFinYear) {
      setStatusMsg({ text: '', isError: false });
      fetchDrugs(selectedFinYear);
      fetchDispatchDetails(selectedFinYear);
    } else if (viewMode === 'summaryReport' && selectedFinYear) {
      fetchSummaryReport(selectedFinYear);
      fetchDispatchDetails(selectedFinYear);
    }
  }, [viewMode, selectedFinYear, fetchDrugs, fetchDispatchDetails, fetchSummaryReport]);

  // Handle open approval details (CMHOApproval.aspx)
  const openApprovalDetails = (finYearOverride) => {
    if (finYearOverride) {
      setSelectedFinYear(String(finYearOverride));
    }
    setStatusMsg({ text: '', isError: false });
    setViewMode('approvalDetails');
  };

  // Handle open summary report (SummaryCMHOApprovalReport.aspx)
  const openSummaryReport = (finYearOverride) => {
    if (finYearOverride) {
      setSelectedFinYear(String(finYearOverride));
    }
    setViewMode('summaryReport');
  };

  // Fetch Item Breakdown Data when Drug is chosen (PopulateData)
  const fetchItemApprovalData = useCallback(async (itemId, fyId = selectedFinYear) => {
    if (!itemId || itemId === '0' || !fyId) return;
    setLoadingItemData(true);
    try {
      const res = await axios.get('/cmho-annual-indent/item-approval-data', {
        params: { districtId, facilityId, finYearId: fyId, itemId }
      });
      if (res.data?.success && res.data.data?.categoryData) {
        setItemApprovalData(res.data.data);
        const cat = res.data.data.categoryData;
        const totalSum = (Number(cat.bmoApr) || 0) + (Number(cat.uphcApr) || 0) +
                         (Number(cat.dhsApr) || 0) + (Number(cat.cmhoApr) || 0) +
                         (Number(cat.chApr) || 0) + (Number(cat.uhwcApr) || 0);

        setApprovedQtyInput(Number(cat.cmhoApprovedQty) > 0 ? String(cat.cmhoApprovedQty) : String(totalSum));
        setRemarksInput(cat.remarks ?? '');
      } else {
        setItemApprovalData({ categoryData: { ...EMPTY_CATEGORY_DATA } });
        setApprovedQtyInput('0');
        setRemarksInput('');
      }
    } catch (err) {
      console.error('Error fetching item approval data:', err);
      setItemApprovalData({ categoryData: { ...EMPTY_CATEGORY_DATA } });
      setApprovedQtyInput('0');
      setRemarksInput('');
    } finally {
      setLoadingItemData(false);
    }
  }, [districtId, facilityId, selectedFinYear]);

  useEffect(() => {
    if (viewMode === 'approvalDetails' && selectedDrug && selectedDrug !== '0' && selectedFinYear) {
      fetchItemApprovalData(selectedDrug, selectedFinYear);
    }
  }, [selectedDrug, viewMode, selectedFinYear, fetchItemApprovalData]);

  // Save Dispatch
  const handleSaveDispatch = async () => {
    if (!dispatchNo.trim()) {
      Swal.fire('Required', 'Please enter Dispatch No.', 'warning');
      return;
    }
    setSavingDispatch(true);
    setStatusMsg({ text: '', isError: false });
    try {
      const res = await axios.post('/cmho-annual-indent/save-dispatch', {
        facilityId,
        finYearId: selectedFinYear,
        dispatchNo: dispatchNo.trim(),
        dispatchDate: toDisplayDate(dispatchDate)
      });
      if (res.data?.success) {
        setStatusMsg({ text: 'Dispatch details saved successfully', isError: false });
        Swal.fire('Saved', 'Dispatch details saved successfully', 'success');
      }
    } catch (err) {
      setStatusMsg({ text: 'Failed to save dispatch details', isError: true });
      Swal.fire('Error', 'Failed to save dispatch details', 'error');
    } finally {
      setSavingDispatch(false);
    }
  };

  // Approve Drug Item (imgBtnAdd_Click)
  const handleApproveItem = async () => {
    if (!selectedDrug || selectedDrug === '0') {
      Swal.fire('Warning', 'Please select a drug first', 'warning');
      return;
    }
    const qty = Number(approvedQtyInput);
    if (isNaN(qty) || qty < 0) {
      Swal.fire('Invalid Qty', 'Please enter a valid CMHO Approved Quantity', 'warning');
      return;
    }

    setSavingItem(true);
    setStatusMsg({ text: '', isError: false });
    try {
      const res = await axios.post('/cmho-annual-indent/approve-item', {
        districtId,
        facilityId,
        finYearId: selectedFinYear,
        itemId: selectedDrug,
        approveQty: qty,
        remarks: remarksInput.trim()
      });
      if (res.data?.success) {
        setStatusMsg({ text: 'Approved successfully', isError: false });
        Swal.fire({
          icon: 'success',
          title: 'Approved successfully',
          timer: 1800,
          showConfirmButton: false
        });
        fetchItemApprovalData(selectedDrug, selectedFinYear);
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to approve item';
      setStatusMsg({ text: msg, isError: true });
      Swal.fire('Error', msg, 'error');
    } finally {
      setSavingItem(false);
    }
  };

  // Freeze All Indents (btnFreeze_Click)
  const handleFreeze = async () => {
    const confirm = await Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to Freeze and Finalize the CMHO Approval for all facilities in this district?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#003300',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, Freeze Now'
    });

    if (!confirm.isConfirmed) return;

    setFreezing(true);
    setStatusMsg({ text: '', isError: false });
    try {
      const res = await axios.post('/cmho-annual-indent/freeze', {
        districtId,
        facilityId,
        finYearId: selectedFinYear
      });
      if (res.data?.success) {
        Swal.fire('Completed', 'Annual Indents have been frozen and finalized successfully.', 'success');
        setViewMode('main');
        fetchMainList(selectedFinYear);
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to freeze indents';
      setStatusMsg({ text: msg, isError: true });
      Swal.fire('Validation Error', msg, 'error');
    } finally {
      setFreezing(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden bg-white">
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            
            {/* ═════════════════════════════════════════════════════════════════ */}
            {/* VIEW 1: MAIN PAGE (EXACT MATCH OF SCREENSHOT)                     */}
            {/* ═════════════════════════════════════════════════════════════════ */}
            {viewMode === 'main' && (
              <div className="w-full space-y-5">
                
                {/* 1. Light Green Banner: "CMHO Approval" */}
                <div 
                  className="w-full text-center py-2 px-4"
                  style={{ backgroundColor: '#c2eab7', border: '1px solid #7cb971' }}
                >
                  <span className="text-sm sm:text-base font-bold text-black tracking-normal">
                    CMHO Approval
                  </span>
                </div>

                {/* 2. Financial Year Dropdown Centered */}
                <div className="flex justify-center items-center gap-1.5 py-1">
                  <span className="text-xs sm:text-sm text-black">
                    Financial Year:
                  </span>
                  <select
                    value={selectedFinYear}
                    onChange={(e) => setSelectedFinYear(e.target.value)}
                    disabled={dropdownLoading}
                    className="px-2 py-0.5 text-xs sm:text-sm bg-white border border-slate-500 rounded-none focus:outline-none text-black cursor-pointer"
                    style={{ minWidth: '120px' }}
                  >
                    {dropdownLoading && <option value="">Loading...</option>}
                    {finYears.map((fy) => (
                      <option key={fy.accYrSetId} value={fy.accYrSetId}>
                        {fy.accYear}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 3. Main Data Table matching screenshot */}
                <div className="w-full overflow-x-auto pt-1">
                  <table 
                    className="w-full text-xs text-center border-collapse"
                    style={{ border: '1px solid #000000', borderCollapse: 'collapse' }}
                  >
                    {/* Dark Green Table Header */}
                    <thead>
                      <tr 
                        className="text-white font-bold"
                        style={{ backgroundColor: '#003300' }}
                      >
                        <th className="py-2 px-2" style={{ border: '1px solid #000000', width: '60px' }}>Sl. No.</th>
                        <th className="py-2 px-4" style={{ border: '1px solid #000000' }}>Indent No.</th>
                        <th className="py-2 px-4" style={{ border: '1px solid #000000' }}>Dispatch No</th>
                        <th className="py-2 px-4" style={{ border: '1px solid #000000' }}>Dispatch Date</th>
                        <th className="py-2 px-4" style={{ border: '1px solid #000000' }}>Status</th>
                        <th className="py-2 px-4" style={{ border: '1px solid #000000' }}>Download Anual Indent</th>
                      </tr>
                    </thead>

                    <tbody className="bg-white">
                      {loadingOverview ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-slate-500" style={{ border: '1px solid #000000' }}>
                            <ArrowPathIcon className="w-5 h-5 animate-spin mx-auto text-emerald-700 mb-1" />
                            Loading...
                          </td>
                        </tr>
                      ) : overviewList.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-6 text-slate-500" style={{ border: '1px solid #000000' }}>
                            No Item found
                          </td>
                        </tr>
                      ) : (
                        overviewList.map((row, idx) => (
                          <tr key={idx} className="hover:bg-slate-50 text-black">
                            <td className="py-1.5 px-2" style={{ border: '1px solid #000000' }}>
                              {idx + 1}
                            </td>
                            <td className="py-1.5 px-4 whitespace-nowrap" style={{ border: '1px solid #000000' }}>
                              {row.nocNumber || row.indentNo || '-'}
                            </td>
                            <td className="py-1.5 px-4 whitespace-nowrap" style={{ border: '1px solid #000000' }}>
                              {row.dispatchNo || '-'}
                            </td>
                            <td className="py-1.5 px-4 whitespace-nowrap" style={{ border: '1px solid #000000' }}>
                              {row.dispatchDate || '-'}
                            </td>
                            <td className="py-1.5 px-4 whitespace-nowrap" style={{ border: '1px solid #000000' }}>
                              {row.status === 'Completed' || row.status === 'C' ? (
                                <button
                                  onClick={() => openApprovalDetails(row.accYrSetId)}
                                  className="font-normal underline cursor-pointer"
                                  style={{ color: '#008000' }}
                                  title="Click to view approved indents"
                                >
                                  Completed
                                </button>
                              ) : (
                                <button
                                  onClick={() => openApprovalDetails(row.accYrSetId)}
                                  className="font-normal underline cursor-pointer"
                                  style={{ color: '#cc0000' }}
                                  title="Click to review and approve forwarded indents"
                                >
                                  Incomplete
                                </button>
                              )}
                            </td>
                            <td className="py-1.5 px-4 whitespace-nowrap" style={{ border: '1px solid #000000' }}>
                              <button
                                onClick={() => openSummaryReport(row.accYrSetId)}
                                className="font-normal underline cursor-pointer"
                                style={{ color: '#0000ee' }}
                              >
                                Download
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

              </div>
            )}

            {/* ═════════════════════════════════════════════════════════════════ */}
            {/* VIEW 2: DRUG-WISE APPROVAL (CMHOApproval.aspx)                    */}
            {/* ═════════════════════════════════════════════════════════════════ */}
            {viewMode === 'approvalDetails' && (
              <div className="w-full space-y-3">
                
                {/* Back to main link */}
                <div className="flex items-center justify-between pb-1">
                  <button
                    onClick={() => setViewMode('main')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 underline cursor-pointer"
                  >
                    <ArrowLeftIcon className="w-3.5 h-3.5" />
                    <span>Back to CMHO Approval List</span>
                  </button>
                </div>

                {/* 1. Light Green Banner: "Approval of Forwarded Indents from Parent CHCs" */}
                <div 
                  className="w-full text-center py-2 px-4"
                  style={{ backgroundColor: '#c2eab7', border: '1px solid #7cb971' }}
                >
                  <span className="text-sm sm:text-base font-bold text-black tracking-normal">
                    Approval of Forwarded Indents from Parent CHCs
                  </span>
                </div>

                {/* 2. Controls Section (Financial Year, Select Drug, Dispatch No, Dispatch Date, Save, Freeze) */}
                <div className="flex justify-center my-3">
                  <table style={{ borderSpacing: '10px 6px', borderCollapse: 'separate', fontSize: '12px' }}>
                    <tbody>
                      <tr>
                        {/* Financial Year */}
                        <td style={{ textAlign: 'right', paddingRight: '6px', verticalAlign: 'middle', whiteSpace: 'nowrap', color: '#000' }}>
                          Financial Year:
                        </td>
                        <td style={{ paddingRight: '35px', verticalAlign: 'middle' }}>
                          <select
                            value={selectedFinYear}
                            onChange={(e) => setSelectedFinYear(e.target.value)}
                            style={{ padding: '2px 6px', fontSize: '12px', border: '1px solid #7f9db9', backgroundColor: '#fff', width: '130px', color: '#000' }}
                          >
                            {finYears.map(fy => (
                              <option key={fy.accYrSetId} value={fy.accYrSetId}>{fy.accYear}</option>
                            ))}
                          </select>
                        </td>

                        {/* Dispatch No. */}
                        <td style={{ textAlign: 'right', paddingRight: '6px', verticalAlign: 'middle', whiteSpace: 'nowrap', color: '#000' }}>
                          Dispatch No.
                        </td>
                        <td style={{ verticalAlign: 'middle' }}>
                          <input
                            type="text"
                            value={dispatchNo}
                            onChange={(e) => setDispatchNo(e.target.value)}
                            style={{ padding: '2px 6px', fontSize: '12px', border: '1px solid #7f9db9', width: '170px', backgroundColor: '#fff', color: '#000' }}
                          />
                        </td>
                      </tr>

                      <tr>
                        {/* Select Drug */}
                        <td style={{ textAlign: 'right', paddingRight: '6px', verticalAlign: 'middle', whiteSpace: 'nowrap', color: '#000' }}>
                          Select Drug:
                        </td>
                        <td style={{ paddingRight: '35px', verticalAlign: 'middle' }}>
                          <select
                            value={selectedDrug}
                            onChange={(e) => setSelectedDrug(e.target.value)}
                            disabled={loadingDrugs}
                            style={{ padding: '2px 6px', fontSize: '12px', border: '1px solid #7f9db9', backgroundColor: '#fff', width: '220px', color: '#000' }}
                          >
                            {loadingDrugs && <option value="0">Loading Drugs...</option>}
                            {!loadingDrugs && drugs.length === 0 && <option value="0">No Drugs Found</option>}
                            {drugs.map(d => (
                              <option key={d.itemId} value={d.itemId}>
                                {d.itemCode}-{d.itemName}
                              </option>
                            ))}
                          </select>
                        </td>

                        {/* Dispatch Date */}
                        <td style={{ textAlign: 'right', paddingRight: '6px', verticalAlign: 'middle', whiteSpace: 'nowrap', color: '#000' }}>
                          Dispatch Date
                        </td>
                        <td style={{ verticalAlign: 'middle', whiteSpace: 'nowrap' }}>
                          <input
                            type="date"
                            value={dispatchDate}
                            onChange={(e) => setDispatchDate(e.target.value)}
                            style={{ padding: '2px 6px', fontSize: '12px', border: '1px solid #7f9db9', width: '170px', backgroundColor: '#fff', color: '#000' }}
                          />
                        </td>
                      </tr>

                      {/* Save Button Row */}
                      <tr>
                        <td colSpan={2}></td>
                        <td colSpan={2} style={{ textAlign: 'center', paddingTop: '4px' }}>
                          <button
                            onClick={handleSaveDispatch}
                            disabled={savingDispatch}
                            style={{
                              backgroundColor: '#2d572c',
                              color: '#ffffff',
                              fontWeight: 'bold',
                              fontSize: '12px',
                              padding: '2px 22px',
                              border: '1px solid #1e3b1d',
                              cursor: 'pointer'
                            }}
                          >
                            {savingDispatch ? 'Saving...' : 'Save'}
                          </button>
                        </td>
                      </tr>

                      {/* Freeze Button Row */}
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', paddingTop: '8px' }}>
                          <button
                            onClick={handleFreeze}
                            disabled={freezing || isFrozen}
                            style={{
                              backgroundColor: '#f0f0f0',
                              color: isFrozen ? '#888888' : '#000000',
                              fontSize: '12px',
                              padding: '2px 18px',
                              border: '1px solid #7f9db9',
                              cursor: (freezing || isFrozen) ? 'not-allowed' : 'pointer',
                              opacity: isFrozen ? 0.7 : 1
                            }}
                          >
                            {freezing ? 'Freezing...' : 'Freeze'}
                          </button>
                        </td>
                      </tr>

                      {/* Status Message Row (lblMsg) */}
                      {statusMsg.text && (
                        <tr>
                          <td colSpan={4} style={{ textAlign: 'center', paddingTop: '4px', fontSize: '12px', fontWeight: 'bold', color: statusMsg.isError ? '#cc0000' : '#008000' }}>
                            {statusMsg.text}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* 3. Thin Light Green Separator Bar across table width */}
                <div 
                  className="w-full my-2"
                  style={{ backgroundColor: '#c2eab7', height: '14px', border: '1px solid #7cb971' }}
                />

                {/* 4. Main Category Table matching gv1 */}
                <div className="w-full overflow-x-auto pt-1">
                  <table 
                    className="w-full text-xs text-center border-collapse"
                    style={{ border: '1px solid #000000', borderCollapse: 'collapse', fontSize: '11px' }}
                  >
                    <thead>
                      <tr 
                        className="text-white font-bold"
                        style={{ backgroundColor: '#003300' }}
                      >
                        <th className="py-2 px-1" style={{ border: '1px solid #000000', width: '35px' }}>Sl. No.</th>
                        <th className="py-2 px-2" style={{ border: '1px solid #000000' }}>CHC Current Stock</th>
                        <th className="py-2 px-2" style={{ border: '1px solid #000000' }}>CHC Estimated Consumption Qty</th>
                        <th className="py-2 px-2" style={{ border: '1px solid #000000' }}>CHC Approved Qty</th>
                        <th className="py-2 px-2" style={{ border: '1px solid #000000' }}>UPHC Current Stock</th>
                        <th className="py-2 px-2" style={{ border: '1px solid #000000' }}>UPHC Estimated Cosumption Qty</th>
                        <th className="py-2 px-2" style={{ border: '1px solid #000000' }}>UPHC Indent Qty</th>
                        <th className="py-2 px-2" style={{ border: '1px solid #000000' }}>DH Current Stock</th>
                        <th className="py-2 px-2" style={{ border: '1px solid #000000' }}>DH Estimated Consumption Qty</th>
                        <th className="py-2 px-2" style={{ border: '1px solid #000000' }}>DH Indent Qty</th>
                        <th className="py-2 px-2" style={{ border: '1px solid #000000' }}>CMHO Current Stock</th>
                        <th className="py-2 px-2" style={{ border: '1px solid #000000' }}>CMHO Estimated Consumption Qty</th>
                        <th className="py-2 px-2" style={{ border: '1px solid #000000' }}>CMHO Indent Qty</th>
                        <th className="py-2 px-2" style={{ border: '1px solid #000000' }}>CH Current Stock</th>
                        <th className="py-2 px-2" style={{ border: '1px solid #000000' }}>CH Estimated Cosumption Qty</th>
                        <th className="py-2 px-2" style={{ border: '1px solid #000000' }}>CH Indent Qty</th>
                        <th className="py-2 px-2" style={{ border: '1px solid #000000' }}>UHWC Current Stock</th>
                        <th className="py-2 px-2" style={{ border: '1px solid #000000' }}>UHWC Estimated Consumption Qty</th>
                        <th className="py-2 px-2" style={{ border: '1px solid #000000' }}>UHWC Indent Qty</th>
                        <th className="py-2 px-3" style={{ border: '1px solid #000000' }}>CMHO Approved Qty</th>
                        <th className="py-2 px-3" style={{ border: '1px solid #000000' }}>CMHO Remarks</th>
                        <th className="py-2 px-2" style={{ border: '1px solid #000000', width: '50px' }}>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {loadingItemData ? (
                        <tr>
                          <td colSpan={22} className="py-8 text-center text-slate-500" style={{ border: '1px solid #000000', backgroundColor: '#fff' }}>
                            <ArrowPathIcon className="w-5 h-5 animate-spin mx-auto text-emerald-700 mb-1" />
                            Loading...
                          </td>
                        </tr>
                      ) : (
                        (() => {
                          const cat = itemApprovalData?.categoryData || EMPTY_CATEGORY_DATA;
                          const isApproved = Number(cat.cmhoApprovedQty) > 0;
                          const rowBgColor = isApproved ? '#adff2f' : '#ffc0cb'; // GreenYellow if approved, Pink if 0

                          return (
                            <tr style={{ backgroundColor: rowBgColor, color: '#000000' }}>
                              <td className="py-1 px-1 font-medium" style={{ border: '1px solid #000000' }}>1</td>
                              <td className="py-1 px-2 whitespace-nowrap" style={{ border: '1px solid #000000' }}>{cat.bmoCurrentStock || 0}</td>
                              <td className="py-1 px-2 whitespace-nowrap" style={{ border: '1px solid #000000' }}>{cat.bmoConsumeQty || 0}</td>
                              <td className="py-1 px-2 whitespace-nowrap font-medium" style={{ border: '1px solid #000000' }}>{cat.bmoApr || 0}</td>
                              <td className="py-1 px-2 whitespace-nowrap" style={{ border: '1px solid #000000' }}>{cat.uphcCurrentStock || 0}</td>
                              <td className="py-1 px-2 whitespace-nowrap" style={{ border: '1px solid #000000' }}>{cat.uphcConsumeQty || 0}</td>
                              <td className="py-1 px-2 whitespace-nowrap font-medium" style={{ border: '1px solid #000000' }}>{cat.uphcApr || 0}</td>
                              <td className="py-1 px-2 whitespace-nowrap" style={{ border: '1px solid #000000' }}>{cat.dhsCurrentStock || 0}</td>
                              <td className="py-1 px-2 whitespace-nowrap" style={{ border: '1px solid #000000' }}>{cat.dhsConsumeQty || 0}</td>
                              <td className="py-1 px-2 whitespace-nowrap" style={{ border: '1px solid #000000' }}>{cat.dhsApr || 0}</td>
                              <td className="py-1 px-2 whitespace-nowrap" style={{ border: '1px solid #000000' }}>{cat.cmhoCurrentStock || 0}</td>
                              <td className="py-1 px-2 whitespace-nowrap" style={{ border: '1px solid #000000' }}>{cat.cmhoConsumeQty || 0}</td>
                              <td className="py-1 px-2 whitespace-nowrap" style={{ border: '1px solid #000000' }}>{cat.cmhoApr || 0}</td>
                              <td className="py-1 px-2 whitespace-nowrap" style={{ border: '1px solid #000000' }}>{cat.chCurrentStock || 0}</td>
                              <td className="py-1 px-2 whitespace-nowrap" style={{ border: '1px solid #000000' }}>{cat.chConsumeQty || 0}</td>
                              <td className="py-1 px-2 whitespace-nowrap" style={{ border: '1px solid #000000' }}>{cat.chApr || 0}</td>
                              <td className="py-1 px-2 whitespace-nowrap" style={{ border: '1px solid #000000' }}>{cat.uhwcCurrentStock || 0}</td>
                              <td className="py-1 px-2 whitespace-nowrap" style={{ border: '1px solid #000000' }}>{cat.uhwcConsumeQty || 0}</td>
                              <td className="py-1 px-2 whitespace-nowrap font-medium" style={{ border: '1px solid #000000' }}>{cat.uhwcApr || 0}</td>
                              <td className="py-1 px-2 whitespace-nowrap" style={{ border: '1px solid #000000' }}>
                                <input
                                  type="number"
                                  min="0"
                                  value={approvedQtyInput}
                                  onChange={(e) => setApprovedQtyInput(e.target.value)}
                                  className="w-28 px-1.5 py-0.5 text-xs text-black bg-white border border-black focus:outline-none text-left"
                                />
                              </td>
                              <td className="py-1 px-2 whitespace-nowrap" style={{ border: '1px solid #000000' }}>
                                <input
                                  type="text"
                                  value={remarksInput}
                                  onChange={(e) => setRemarksInput(e.target.value)}
                                  className="w-32 px-1.5 py-0.5 text-xs text-black bg-white border border-black focus:outline-none text-left"
                                />
                              </td>
                              <td className="py-1 px-1 whitespace-nowrap" style={{ border: '1px solid #000000' }}>
                                <button
                                  onClick={handleApproveItem}
                                  disabled={savingItem}
                                  className="inline-flex items-center justify-center w-6 h-6 rounded-full text-white cursor-pointer border border-[#1e4d1e]"
                                  style={{ background: 'radial-gradient(circle at 30% 30%, #7ad65a, #2d8a22)' }}
                                  title="Approve / Save entered quantity"
                                  aria-label="Approve"
                                >
                                  {savingItem ? (
                                    <ArrowPathIcon className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <PlusIcon className="w-4 h-4 stroke-[3]" />
                                  )}
                                </button>
                              </td>
                            </tr>
                          );
                        })()
                      )}
                    </tbody>
                  </table>
                </div>

              </div>
            )}

            {/* ═════════════════════════════════════════════════════════════════ */}
            {/* VIEW 3: SUMMARY REPORT (Opened when clicking Download)            */}
            {/* ═════════════════════════════════════════════════════════════════ */}
            {viewMode === 'summaryReport' && (
              <div className="space-y-4">
                
                {/* Back and Print buttons */}
                <div className="flex justify-between items-center pb-1 print:hidden">
                  <button
                    onClick={() => setViewMode('main')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded cursor-pointer"
                  >
                    <ArrowLeftIcon className="w-4 h-4" />
                    <span>Back to List</span>
                  </button>

                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white rounded cursor-pointer"
                    style={{ backgroundColor: '#669999' }}
                  >
                    <PrinterIcon className="w-4 h-4" />
                    <span>PDF Download</span>
                  </button>
                </div>

                {/* Printable Report matching SummaryCMHOApprovalReport.aspx */}
                <div className="border border-slate-300 p-6 space-y-4 text-xs bg-white print:border-none print:p-0">
                  <div className="border-b border-slate-300 pb-3 space-y-1">
                    <p><span className="font-bold">Health Facility:</span> CMHO Office Store</p>
                    <p><span className="font-bold">District Name:</span> District Health Office</p>
                    <p><span className="font-bold">Dispatch No :-</span> {dispatchNo} Dated :- {toDisplayDate(dispatchDate)}</p>
                  </div>

                  {loadingSummary ? (
                    <div className="py-8 text-center text-slate-500">
                      <ArrowPathIcon className="w-5 h-5 animate-spin mx-auto text-emerald-700" />
                    </div>
                  ) : (
                    <table className="w-full text-xs text-left border-collapse border border-slate-300">
                      <thead>
                        <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300 text-center">
                          <th className="p-1.5 border border-slate-300">Sl. No.</th>
                          <th className="p-1.5 border border-slate-300">Item Code</th>
                          <th className="p-1.5 border border-slate-300 text-left">Item Name</th>
                          <th className="p-1.5 border border-slate-300">CHC Approved</th>
                          <th className="p-1.5 border border-slate-300">UPHC Indent</th>
                          <th className="p-1.5 border border-slate-300">DH Indent</th>
                          <th className="p-1.5 border border-slate-300">CMHO Indent</th>
                          <th className="p-1.5 border border-slate-300">CH Indent</th>
                          <th className="p-1.5 border border-slate-300">UHWC Indent</th>
                          <th className="p-1.5 border border-slate-300 bg-emerald-50">CMHO Approved</th>
                        </tr>
                      </thead>
                      <tbody>
                        {summaryReportList.map((row, idx) => (
                          <tr key={idx} className="border-b border-slate-300 text-center hover:bg-slate-50">
                            <td className="p-1 border border-slate-300">{idx + 1}</td>
                            <td className="p-1 border border-slate-300 font-bold text-indigo-700">{row.itemCode}</td>
                            <td className="p-1 border border-slate-300 text-left font-medium">{row.itemName}</td>
                            <td className="p-1 border border-slate-300">{row.bmoApr}</td>
                            <td className="p-1 border border-slate-300">{row.uphcApr}</td>
                            <td className="p-1 border border-slate-300">{row.dhsApr}</td>
                            <td className="p-1 border border-slate-300">{row.cmhoApr}</td>
                            <td className="p-1 border border-slate-300">{row.chApr}</td>
                            <td className="p-1 border border-slate-300">{row.uhwcApr}</td>
                            <td className="p-1 border border-slate-300 font-bold text-emerald-800 bg-emerald-50">{row.cmhoApprovedQty}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  <div className="pt-8 border-t border-slate-300 grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="font-bold">Annual Indent Checked By</p>
                      <p className="mt-4">Name: _________________</p>
                      <p>Designation: __________</p>
                      <p>Mobile No: ____________</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">Approved By: Head of Institute</p>
                      <p className="mt-12">Name, Seal & Sign</p>
                    </div>
                  </div>
                </div>

              </div>
            )}

          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
}
