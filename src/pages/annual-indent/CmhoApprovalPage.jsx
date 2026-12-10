import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Select from 'react-select';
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
  PlusIcon,
  ArrowsUpDownIcon,
  ChevronUpIcon,
  ChevronDownIcon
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

const formatRate = (val) => {
  const num = Number(val) || 0;
  return Math.round(num * 100) !== num * 100 ? String(num) : num.toFixed(2);
};

const getCategorySortRank = (categoryName) => {
  const cat = String(categoryName || '').trim().toUpperCase();
  if (!cat) return 4;
  if (cat.includes('DRUG') || cat === 'D') return 1;
  if (cat.includes('CONSUM') || cat.includes('SURG') || cat.includes('SUTUR')) return 2;
  return 3;
};

const compareByItemLabel = (a, b) => {
  const aLabel = `${a.itemCode || ''}-${a.itemName || ''}`;
  const bLabel = `${b.itemCode || ''}-${b.itemName || ''}`;
  return aLabel.localeCompare(bLabel);
};

const sortRowsByCategory = (rows, sortOrder) => {
  if (!Array.isArray(rows) || rows.length <= 1) return rows;
  return [...rows].sort((a, b) => {
    const catA = String(a.categoryName || '').trim();
    const catB = String(b.categoryName || '').trim();

    if (sortOrder === 'default') {
      const rankDiff = getCategorySortRank(catA) - getCategorySortRank(catB);
      if (rankDiff !== 0) return rankDiff;
      const catCmp = catA.localeCompare(catB, undefined, { sensitivity: 'base' });
      if (catCmp !== 0) return catCmp;
      return compareByItemLabel(a, b);
    }

    if (!catA && !catB) return compareByItemLabel(a, b);
    if (!catA) return 1;
    if (!catB) return -1;

    const cmp = catA.localeCompare(catB, undefined, { sensitivity: 'base' });
    if (cmp !== 0) return sortOrder === 'asc' ? cmp : -cmp;
    return compareByItemLabel(a, b);
  });
};

const nextCategorySortOrder = (prev) => (prev === 'default' ? 'asc' : prev === 'asc' ? 'desc' : 'default');

const getCategorySortTitle = (sortOrder) =>
  sortOrder === 'asc'
    ? 'Sorted by Category (A-Z) — click to sort Z-A'
    : sortOrder === 'desc'
    ? 'Sorted by Category (Z-A) — click for default category order'
    : 'Sorted by Category — click to sort A-Z';

const renderCategorySortIcon = (sortOrder) => {
  if (sortOrder === 'asc') return <ChevronUpIcon className="w-3.5 h-3.5 text-blue-300" />;
  if (sortOrder === 'desc') return <ChevronDownIcon className="w-3.5 h-3.5 text-blue-300" />;
  return <ArrowsUpDownIcon className="w-3.5 h-3.5 text-slate-400" />;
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
  const [drugSearchInput, setDrugSearchInput] = useState('');
  const [loadingDrugs, setLoadingDrugs] = useState(false);
  const [approvalRows, setApprovalRows] = useState([]);
  const [categorySortOrder, setCategorySortOrder] = useState('default'); // 'default' | 'asc' | 'desc'
  const [loadingItemData, setLoadingItemData] = useState(false);
  const [selectedRowIds, setSelectedRowIds] = useState(() => new Set());
  const [savingRowId, setSavingRowId] = useState(null);
  const [savingBulk, setSavingBulk] = useState(false);
  const [dispatchNo, setDispatchNo] = useState('');
  const [dispatchDate, setDispatchDate] = useState('');
  const [isFrozen, setIsFrozen] = useState(false);
  const [savingDispatch, setSavingDispatch] = useState(false);
  const [freezing, setFreezing] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ text: '', isError: false });

  // Summary Report State (SummaryCMHOApprovalReport.aspx)
  const [summaryReportList, setSummaryReportList] = useState([]);
  const [summaryCategorySortOrder, setSummaryCategorySortOrder] = useState('default');
  const [loadingSummary, setLoadingSummary] = useState(false);

  const sortedSummaryReportList = useMemo(
    () => sortRowsByCategory(summaryReportList, summaryCategorySortOrder),
    [summaryReportList, summaryCategorySortOrder]
  );

  const totalSummaryApprovedValue = useMemo(() => {
    return summaryReportList.reduce(
      (sum, row) => sum + (Number(row.cmhoApprovedQty) || 0) * (Number(row.rate) || 0),
      0
    );
  }, [summaryReportList]);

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
          if (String(prev) === 'ALL') return 'ALL';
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
        setApprovalRows([]);
        setSelectedRowIds(new Set());
      }
    } catch (err) {
      console.error('Error fetching drugs:', err);
      setDrugs([]);
      setSelectedDrug('0');
      setApprovalRows([]);
      setSelectedRowIds(new Set());
    } finally {
      setLoadingDrugs(false);
    }
  }, [districtId, facilityId, selectedFinYear]);

  const allDrugOptions = useMemo(() => {
    const mapped = drugs.map(d => ({
      value: String(d.itemId),
      label: `${d.itemCode}-${d.itemName}`,
      itemCode: String(d.itemCode || ''),
      itemName: String(d.itemName || '')
    }));
    mapped.sort((a, b) => a.label.localeCompare(b.label));
    return [{ value: 'ALL', label: 'All', itemCode: '', itemName: 'All' }, ...mapped];
  }, [drugs]);

  const filteredSortedDrugOptions = useMemo(() => {
    const q = drugSearchInput.trim().toLowerCase();
    if (!q) return allDrugOptions;

    const allOpt = allDrugOptions[0];
    const rest = allDrugOptions.slice(1).filter(opt => opt.label.toLowerCase().includes(q));

    rest.sort((a, b) => {
      const aCodeStarts = a.itemCode.toLowerCase().startsWith(q) ? 0 : 1;
      const bCodeStarts = b.itemCode.toLowerCase().startsWith(q) ? 0 : 1;
      if (aCodeStarts !== bCodeStarts) return aCodeStarts - bCodeStarts;

      const aNameStarts = a.itemName.toLowerCase().startsWith(q) ? 0 : 1;
      const bNameStarts = b.itemName.toLowerCase().startsWith(q) ? 0 : 1;
      if (aNameStarts !== bNameStarts) return aNameStarts - bNameStarts;

      const aLabelStarts = a.label.toLowerCase().startsWith(q) ? 0 : 1;
      const bLabelStarts = b.label.toLowerCase().startsWith(q) ? 0 : 1;
      if (aLabelStarts !== bLabelStarts) return aLabelStarts - bLabelStarts;

      return a.label.localeCompare(b.label);
    });

    return 'all'.includes(q) ? [allOpt, ...rest] : rest;
  }, [allDrugOptions, drugSearchInput]);

  const currentDrugOption = useMemo(() => {
    return allDrugOptions.find(opt => opt.value === String(selectedDrug)) || null;
  }, [allDrugOptions, selectedDrug]);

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
  const openApprovalDetails = (finYearOverride, isCompletedRow) => {
    if (finYearOverride) {
      setSelectedFinYear(String(finYearOverride));
    }
    if (typeof isCompletedRow === 'boolean') {
      setIsFrozen(isCompletedRow);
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

  const buildApprovalRow = useCallback((itemId, itemCode, itemName, categoryName, strength, rate, categoryData) => {
    const cat = categoryData || { ...EMPTY_CATEGORY_DATA };
    const totalSum =
      (Number(cat.bmoApr) || 0) +
      (Number(cat.uphcApr) || 0) +
      (Number(cat.dhsApr) || 0) +
      (Number(cat.cmhoApr) || 0) +
      (Number(cat.chApr) || 0) +
      (Number(cat.uhwcApr) || 0);

    return {
      itemId: String(itemId),
      itemCode: itemCode || '',
      itemName: itemName || '',
      categoryName: categoryName || '',
      strength: strength || '',
      rate: Number(rate ?? cat.rate ?? 0) || 0,
      categoryData: cat,
      approvedQtyInput: Number(cat.cmhoApprovedQty) > 0 ? String(cat.cmhoApprovedQty) : String(totalSum),
      remarksInput: cat.remarks ?? ''
    };
  }, []);

  // Fetch Item Breakdown Data when Drug or 'ALL' is chosen (PopulateData)
  const fetchApprovalRows = useCallback(async (drugSelection, fyId = selectedFinYear) => {
    if (!drugSelection || drugSelection === '0' || !fyId) return;
    setLoadingItemData(true);
    try {
      if (drugSelection === 'ALL') {
        const res = await axios.get('/cmho-annual-indent/all-items-approval-data', {
          params: { districtId, facilityId, finYearId: fyId }
        });
        if (res.data?.success && Array.isArray(res.data.data)) {
          const rows = res.data.data.map(r =>
            buildApprovalRow(
              r.itemId,
              r.itemCode,
              r.itemName,
              r.categoryName || '',
              r.strength,
              r.rate ?? r.categoryData?.rate ?? 0,
              r.categoryData
            )
          );
          setApprovalRows(rows);
        } else {
          setApprovalRows([]);
        }
      } else {
        const res = await axios.get('/cmho-annual-indent/item-approval-data', {
          params: { districtId, facilityId, finYearId: fyId, itemId: drugSelection }
        });
        const drugMeta = drugs.find(d => String(d.itemId) === String(drugSelection));
        const itemMeta = res.data?.data?.itemMeta;
        if (res.data?.success && res.data.data?.categoryData) {
          setApprovalRows([
            buildApprovalRow(
              drugSelection,
              itemMeta?.itemCode || drugMeta?.itemCode || '',
              itemMeta?.itemName || drugMeta?.itemName || '',
              itemMeta?.categoryName || drugMeta?.categoryName || '',
              itemMeta?.strength || drugMeta?.strength || '',
              itemMeta?.rate ?? res.data.data.categoryData?.rate ?? drugMeta?.rate ?? 0,
              res.data.data.categoryData
            )
          ]);
        } else {
          setApprovalRows([
            buildApprovalRow(
              drugSelection,
              drugMeta?.itemCode || '',
              drugMeta?.itemName || '',
              drugMeta?.categoryName || '',
              drugMeta?.strength || '',
              drugMeta?.rate ?? 0,
              { ...EMPTY_CATEGORY_DATA }
            )
          ]);
        }
      }
      setSelectedRowIds(new Set());
    } catch (err) {
      console.error('Error fetching item approval data:', err);
      setApprovalRows([]);
      setSelectedRowIds(new Set());
    } finally {
      setLoadingItemData(false);
    }
  }, [districtId, facilityId, selectedFinYear, drugs, buildApprovalRow]);

  useEffect(() => {
    if (viewMode === 'approvalDetails' && selectedDrug && selectedDrug !== '0' && selectedFinYear) {
      fetchApprovalRows(selectedDrug, selectedFinYear);
    }
  }, [selectedDrug, viewMode, selectedFinYear, fetchApprovalRows]);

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

  const updateRowField = (itemId, field, value) => {
    setApprovalRows(prev =>
      prev.map(r => (r.itemId === String(itemId) ? { ...r, [field]: value } : r))
    );
  };

  const toggleRowSelection = (itemId) => {
    const idStr = String(itemId);
    setSelectedRowIds(prev => {
      const next = new Set(prev);
      if (next.has(idStr)) {
        next.delete(idStr);
      } else {
        next.add(idStr);
      }
      return next;
    });
  };

  const allRowsChecked = useMemo(() => {
    return approvalRows.length > 0 && approvalRows.every(r => selectedRowIds.has(r.itemId));
  }, [approvalRows, selectedRowIds]);

  const toggleSelectAllRows = () => {
    if (allRowsChecked) {
      setSelectedRowIds(new Set());
    } else {
      setSelectedRowIds(new Set(approvalRows.map(r => r.itemId)));
    }
  };

  const toggleCategorySort = () => {
    setCategorySortOrder(nextCategorySortOrder);
  };

  const toggleSummaryCategorySort = () => {
    setSummaryCategorySortOrder(nextCategorySortOrder);
  };

  const sortedApprovalRows = useMemo(
    () => sortRowsByCategory(approvalRows, categorySortOrder),
    [approvalRows, categorySortOrder]
  );

  const totalApprovalApprovedValue = useMemo(() => {
    return sortedApprovalRows.reduce(
      (sum, row) => sum + (Number(row.approvedQtyInput) || 0) * (Number(row.rate) || 0),
      0
    );
  }, [sortedApprovalRows]);

  // Approve Single Drug Row (imgBtnAdd_Click)
  const handleApproveSingleRow = async (row) => {
    if (!row?.itemId || row.itemId === '0') {
      Swal.fire('Warning', 'Please select a drug first', 'warning');
      return;
    }
    const qty = Number(row.approvedQtyInput);
    if (row.approvedQtyInput === '' || isNaN(qty) || qty < 0) {
      Swal.fire('Invalid Qty', 'Please enter a valid CMHO Approved Quantity', 'warning');
      return;
    }

    setSavingRowId(row.itemId);
    setStatusMsg({ text: '', isError: false });
    try {
      const res = await axios.post('/cmho-annual-indent/approve-item', {
        districtId,
        facilityId,
        finYearId: selectedFinYear,
        itemId: row.itemId,
        approveQty: qty,
        remarks: String(row.remarksInput || '').trim()
      });
      if (res.data?.success) {
        setStatusMsg({ text: `Approved successfully (${row.itemCode})`, isError: false });
        Swal.fire({
          icon: 'success',
          title: 'Approved successfully',
          timer: 1500,
          showConfirmButton: false
        });
        fetchApprovalRows(selectedDrug, selectedFinYear);
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to approve item';
      setStatusMsg({ text: msg, isError: true });
      Swal.fire('Error', msg, 'error');
    } finally {
      setSavingRowId(null);
    }
  };

  // Bulk Save Checked Rows
  const handleBulkSaveSelected = async () => {
    const checkedRows = approvalRows.filter(r => selectedRowIds.has(r.itemId));
    if (checkedRows.length === 0) {
      Swal.fire('No Rows Selected', 'Please check at least one row to save.', 'warning');
      return;
    }

    for (const r of checkedRows) {
      const qty = Number(r.approvedQtyInput);
      if (r.approvedQtyInput === '' || isNaN(qty) || qty < 0) {
        Swal.fire('Invalid Qty', `Please enter a valid CMHO Approved Quantity for item ${r.itemCode || r.itemId}.`, 'warning');
        return;
      }
    }

    setSavingBulk(true);
    setStatusMsg({ text: '', isError: false });
    try {
      const res = await axios.post('/cmho-annual-indent/approve-items-bulk', {
        districtId,
        facilityId,
        finYearId: selectedFinYear,
        items: checkedRows.map(r => ({
          itemId: r.itemId,
          approveQty: Number(r.approvedQtyInput),
          remarks: String(r.remarksInput || '').trim()
        }))
      });
      if (res.data?.success) {
        const count = res.data.result?.savedCount ?? checkedRows.length;
        setStatusMsg({ text: `${count} item(s) approved successfully`, isError: false });
        Swal.fire({
          icon: 'success',
          title: `${count} item(s) approved successfully`,
          timer: 1800,
          showConfirmButton: false
        });
        fetchApprovalRows(selectedDrug, selectedFinYear);
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save selected items';
      setStatusMsg({ text: msg, isError: true });
      Swal.fire('Error', msg, 'error');
    } finally {
      setSavingBulk(false);
    }
  };

  // Freeze All Indents (btnFreeze_Click)
  const handleFreeze = async () => {
    const confirm = await Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to Freeze and Finalize the CMHO Approval for all facilities in this district?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#2563eb',
      cancelButtonColor: '#64748b',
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
    <div className="flex flex-col h-screen bg-slate-50 font-sans">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden bg-slate-50">
          <main className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
            
            {/* ═════════════════════════════════════════════════════════════════ */}
            {/* VIEW 1: MAIN PAGE                                                 */}
            {/* ═════════════════════════════════════════════════════════════════ */}
            {viewMode === 'main' && (
              <div className="w-full space-y-3">
                
                {/* 1. Compact Navy-Blue Heading Banner with Financial Year */}
                <div className="w-full py-2.5 px-4 rounded-xl shadow-sm bg-gradient-to-r from-[#0f172a] via-[#172554] to-[#1e3a8a] text-white flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm sm:text-base font-bold tracking-wide">
                    CMHO Approval
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-blue-100">
                      Financial Year:
                    </span>
                    <select
                      value={selectedFinYear}
                      onChange={(e) => setSelectedFinYear(e.target.value)}
                      disabled={dropdownLoading}
                      className="px-2.5 py-1 text-xs bg-white/10 border border-white/25 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-white font-semibold cursor-pointer"
                      style={{ minWidth: '120px' }}
                    >
                      {dropdownLoading && <option value="" className="text-slate-900 bg-white">Loading...</option>}
                      {finYears.map((fy) => (
                        <option key={fy.accYrSetId} value={fy.accYrSetId} className="text-slate-900 bg-white">
                          {fy.accYear}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 2. Main Data Table Card */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">

                  {/* 3. Main Data Table */}
                  <div className="w-full overflow-x-auto">
                    <table className="w-full text-xs text-center border-collapse">
                      <thead>
                        <tr className="bg-[#0f172a] text-white font-semibold">
                          <th className="py-2.5 px-3 border-b border-slate-700" style={{ width: '70px' }}>Sl. No.</th>
                          <th className="py-2.5 px-4 border-b border-slate-700">Indent No.</th>
                          <th className="py-2.5 px-4 border-b border-slate-700">Dispatch No</th>
                          <th className="py-2.5 px-4 border-b border-slate-700">Dispatch Date</th>
                          <th className="py-2.5 px-4 border-b border-slate-700">Status</th>
                          <th className="py-2.5 px-4 border-b border-slate-700">Download Annual Indent</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-200 bg-white">
                        {loadingOverview ? (
                          <tr>
                            <td colSpan={6} className="py-10 text-slate-500">
                              <ArrowPathIcon className="w-5 h-5 animate-spin mx-auto text-blue-600 mb-1.5" />
                              Loading...
                            </td>
                          </tr>
                        ) : overviewList.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-8 text-slate-500">
                              No Item found
                            </td>
                          </tr>
                        ) : (
                          overviewList.map((row, idx) => (
                            <tr key={idx} className="hover:bg-blue-50/50 text-slate-800 transition-colors">
                              <td className="py-2.5 px-3 font-medium text-slate-600">
                                {idx + 1}
                              </td>
                              <td className="py-2.5 px-4 whitespace-nowrap font-medium">
                                {row.nocNumber || row.indentNo || '-'}
                              </td>
                              <td className="py-2.5 px-4 whitespace-nowrap">
                                {row.dispatchNo || '-'}
                              </td>
                              <td className="py-2.5 px-4 whitespace-nowrap">
                                {row.dispatchDate || '-'}
                              </td>
                              <td className="py-2.5 px-4 whitespace-nowrap">
                                {row.status === 'Completed' || row.status === 'C' ? (
                                  <button
                                    onClick={() => openApprovalDetails(row.accYrSetId, true)}
                                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition cursor-pointer"
                                    title="Click to view approved indents"
                                  >
                                    Completed
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => openApprovalDetails(row.accYrSetId, false)}
                                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition cursor-pointer"
                                    title="Click to review and approve forwarded indents"
                                  >
                                    Incomplete
                                  </button>
                                )}
                              </td>
                              <td className="py-2.5 px-4 whitespace-nowrap">
                                <button
                                  onClick={() => openSummaryReport(row.accYrSetId)}
                                  className="font-semibold text-blue-600 hover:text-blue-800 underline cursor-pointer"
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

              </div>
            )}

            {/* ═════════════════════════════════════════════════════════════════ */}
            {/* VIEW 2: DRUG-WISE APPROVAL (CMHOApproval.aspx)                    */}
            {/* ═════════════════════════════════════════════════════════════════ */}
            {viewMode === 'approvalDetails' && (
              <div className="w-full space-y-3">

                {/* 1. Compact Navy-Blue Page Heading with Back Button & Financial Year */}
                <div className="w-full py-2 px-3 sm:px-4 rounded-xl shadow-sm bg-gradient-to-r from-[#0f172a] via-[#172554] to-[#1e3a8a] text-white flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      onClick={() => setViewMode('main')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 transition cursor-pointer shrink-0"
                    >
                      <ArrowLeftIcon className="w-3.5 h-3.5 text-blue-200" />
                      <span>Back</span>
                    </button>
                    <span className="text-sm sm:text-base font-bold tracking-wide truncate">
                      Approval of Forwarded Indents from Parent CHCs
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <label className="text-xs font-medium text-blue-100 whitespace-nowrap">
                      Financial Year:
                    </label>
                    <select
                      value={selectedFinYear}
                      onChange={(e) => setSelectedFinYear(e.target.value)}
                      className="px-2.5 py-1 text-xs bg-white/10 border border-white/25 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-white font-semibold cursor-pointer"
                    >
                      {finYears.map(fy => (
                        <option key={fy.accYrSetId} value={fy.accYrSetId} className="text-slate-900 bg-white">
                          {fy.accYear}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 2. Compact Controls Bar (Select Drug, Dispatch No, Dispatch Date, Save, Freeze) */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                    {/* Select Drug */}
                    <div className="flex items-center gap-2 flex-1 min-w-[260px] max-w-[360px]">
                      <label className="font-semibold text-slate-700 whitespace-nowrap">
                        Select Drug:
                      </label>
                      <div className="flex-1 text-left">
                        <Select
                          isDisabled={loadingDrugs}
                          isLoading={loadingDrugs}
                          isSearchable
                          options={filteredSortedDrugOptions}
                          value={currentDrugOption}
                          inputValue={drugSearchInput}
                          filterOption={() => true}
                          onInputChange={(val, actionMeta) => {
                            if (actionMeta.action === 'input-change') {
                              setDrugSearchInput(val);
                            } else if (actionMeta.action === 'menu-close' || actionMeta.action === 'set-value') {
                              setDrugSearchInput('');
                            }
                          }}
                          onChange={(opt) => {
                            setSelectedDrug(opt ? opt.value : '0');
                            setDrugSearchInput('');
                          }}
                          placeholder={loadingDrugs ? 'Loading Drugs...' : 'Type or select drug...'}
                          noOptionsMessage={() => 'No Drugs Found'}
                          menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                          styles={{
                            control: (base, state) => ({
                              ...base,
                              minHeight: '30px',
                              height: '30px',
                              fontSize: '12px',
                              borderColor: state.isFocused ? '#2563eb' : '#cbd5e1',
                              borderRadius: '0.5rem',
                              boxShadow: state.isFocused ? '0 0 0 2px rgba(37, 99, 235, 0.2)' : 'none',
                              backgroundColor: '#fff',
                              '&:hover': { borderColor: '#2563eb' }
                            }),
                            valueContainer: (base) => ({
                              ...base,
                              height: '28px',
                              padding: '0 8px'
                            }),
                            input: (base) => ({
                              ...base,
                              margin: 0,
                              padding: 0,
                              color: '#1e293b'
                            }),
                            singleValue: (base) => ({
                              ...base,
                              color: '#1e293b',
                              fontWeight: 500
                            }),
                            indicatorsContainer: (base) => ({
                              ...base,
                              height: '28px'
                            }),
                            dropdownIndicator: (base) => ({
                              ...base,
                              padding: '3px 6px',
                              color: '#475569'
                            }),
                            option: (base, state) => ({
                              ...base,
                              fontSize: '12px',
                              padding: '6px 10px',
                              color: state.isSelected ? '#1e3a8a' : '#1e293b',
                              fontWeight: state.isSelected ? 600 : 400,
                              backgroundColor: state.isSelected ? '#dbeafe' : state.isFocused ? '#eff6ff' : '#fff'
                            }),
                            menuPortal: (base) => ({
                              ...base,
                              zIndex: 9999
                            })
                          }}
                        />
                      </div>
                    </div>

                    {/* Dispatch No. */}
                    <div className="flex items-center gap-2">
                      <label className="font-semibold text-slate-700 whitespace-nowrap">
                        Dispatch No.:
                      </label>
                      <input
                        type="text"
                        value={dispatchNo}
                        onChange={(e) => setDispatchNo(e.target.value)}
                        disabled={isFrozen}
                        placeholder="Enter Dispatch No."
                        className="w-36 px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                      />
                    </div>

                    {/* Dispatch Date */}
                    <div className="flex items-center gap-2">
                      <label className="font-semibold text-slate-700 whitespace-nowrap">
                        Dispatch Date:
                      </label>
                      <input
                        type="date"
                        value={dispatchDate}
                        onChange={(e) => setDispatchDate(e.target.value)}
                        disabled={isFrozen}
                        className="w-36 px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                      />
                    </div>

                    {/* Save Dispatch & Freeze Buttons */}
                    <div className="flex items-center gap-2">
                      {!isFrozen && (
                        <button
                          onClick={handleSaveDispatch}
                          disabled={savingDispatch}
                          className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer disabled:opacity-50 whitespace-nowrap"
                        >
                          {savingDispatch ? 'Saving...' : 'Save Dispatch'}
                        </button>
                      )}

                      <button
                        onClick={handleFreeze}
                        disabled={freezing || isFrozen}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-xs transition whitespace-nowrap ${
                          isFrozen
                            ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                            : 'bg-[#0f172a] hover:bg-slate-800 text-white cursor-pointer'
                        }`}
                      >
                        {freezing ? 'Freezing...' : isFrozen ? 'Frozen' : 'Freeze'}
                      </button>
                    </div>
                  </div>

                  {statusMsg.text && (
                    <div className="mt-2.5 text-center">
                      <span
                        className={`inline-block px-3 py-0.5 rounded-full text-xs font-semibold border ${
                          statusMsg.isError
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }`}
                      >
                        {statusMsg.text}
                      </span>
                    </div>
                  )}
                </div>

                {/* 3. Main Category Table Card */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  {/* Multi-Row Bulk Save Action Bar */}
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-700">
                      <span>
                        Showing <strong className="text-slate-900">{approvalRows.length}</strong> item(s)
                        {!isFrozen && (
                          <>
                            {' '}• <strong className="text-blue-700">{selectedRowIds.size}</strong> selected
                          </>
                        )}
                      </span>
                      <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-slate-600">
                        <span className="w-3 h-3 rounded-xs bg-green-200 border border-green-400 inline-block"></span>
                        Approved
                      </span>
                      <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-slate-600">
                        <span className="w-3 h-3 rounded-xs bg-red-200 border border-red-400 inline-block"></span>
                        Pending
                      </span>
                    </div>
                    {!isFrozen && (
                      <button
                        onClick={handleBulkSaveSelected}
                        disabled={savingBulk || selectedRowIds.size === 0}
                        className={`px-4 py-1.5 rounded-lg text-xs font-semibold shadow-xs transition ${
                          selectedRowIds.size > 0
                            ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {savingBulk ? 'Saving Selected...' : `Save Selected (${selectedRowIds.size})`}
                      </button>
                    )}
                  </div>

                  <div className="w-full overflow-x-auto">
                    <table className="w-full text-[11px] text-center border-collapse">
                      <thead>
                        <tr className="bg-[#0f172a] text-white font-semibold">
                          {!isFrozen && (
                            <th className="py-2.5 px-2 border border-slate-700" style={{ width: '38px' }}>
                              <input
                                type="checkbox"
                                checked={allRowsChecked}
                                onChange={toggleSelectAllRows}
                                disabled={approvalRows.length === 0}
                                title="Select / Deselect All"
                                className="cursor-pointer accent-blue-500 w-3.5 h-3.5"
                              />
                            </th>
                          )}
                          <th className="py-2.5 px-2 border border-slate-700" style={{ width: '40px' }}>Sl. No.</th>
                          <th className="py-2.5 px-2.5 border border-slate-700 whitespace-nowrap">Item Code</th>
                          <th className="py-2.5 px-2.5 border border-slate-700 whitespace-nowrap text-left">Item Name</th>
                          <th
                            onClick={toggleCategorySort}
                            className="py-2.5 px-2.5 border border-slate-700 whitespace-nowrap text-left cursor-pointer select-none hover:bg-slate-800 transition-colors"
                            title={getCategorySortTitle(categorySortOrder)}
                          >
                            <span className="inline-flex items-center gap-1">
                              <span>Category</span>
                              {renderCategorySortIcon(categorySortOrder)}
                            </span>
                          </th>
                          <th className="py-2.5 px-2.5 border border-slate-700 whitespace-nowrap text-left">Strength</th>
                          <th className="py-2.5 px-2.5 border border-slate-700 whitespace-nowrap">Rate</th>
                          <th className="py-2.5 px-2 border border-slate-700">CHC Current Stock</th>
                          <th className="py-2.5 px-2 border border-slate-700">CHC Estimated Consumption Qty</th>
                          <th className="py-2.5 px-2 border border-slate-700">CHC Approved Qty</th>
                          <th className="py-2.5 px-2 border border-slate-700">UPHC Current Stock</th>
                          <th className="py-2.5 px-2 border border-slate-700">UPHC Estimated Cosumption Qty</th>
                          <th className="py-2.5 px-2 border border-slate-700">UPHC Indent Qty</th>
                          <th className="py-2.5 px-2 border border-slate-700">DH Current Stock</th>
                          <th className="py-2.5 px-2 border border-slate-700">DH Estimated Consumption Qty</th>
                          <th className="py-2.5 px-2 border border-slate-700">DH Indent Qty</th>
                          <th className="py-2.5 px-2 border border-slate-700">CMHO Current Stock</th>
                          <th className="py-2.5 px-2 border border-slate-700">CMHO Estimated Consumption Qty</th>
                          <th className="py-2.5 px-2 border border-slate-700">CMHO Indent Qty</th>
                          <th className="py-2.5 px-2 border border-slate-700">CH Current Stock</th>
                          <th className="py-2.5 px-2 border border-slate-700">CH Estimated Cosumption Qty</th>
                          <th className="py-2.5 px-2 border border-slate-700">CH Indent Qty</th>
                          <th className="py-2.5 px-2 border border-slate-700">UHWC Current Stock</th>
                          <th className="py-2.5 px-2 border border-slate-700">UHWC Estimated Consumption Qty</th>
                          <th className="py-2.5 px-2 border border-slate-700">UHWC Indent Qty</th>
                          <th className="py-2.5 px-3 border border-slate-700 bg-blue-950">CMHO Approved Qty</th>
                          <th className="py-2.5 px-3 border border-slate-700 bg-blue-950 whitespace-nowrap">CMHO Approved Value</th>
                          {!isFrozen && (
                            <th className="py-2.5 px-2 border border-slate-700" style={{ width: '54px' }}>Actions</th>
                          )}
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-200">
                        {loadingItemData ? (
                          <tr>
                            <td colSpan={isFrozen ? 26 : 28} className="py-10 text-center text-slate-500 bg-white">
                              <ArrowPathIcon className="w-5 h-5 animate-spin mx-auto text-blue-600 mb-1.5" />
                              Loading...
                            </td>
                          </tr>
                        ) : sortedApprovalRows.length === 0 ? (
                          <tr>
                            <td colSpan={isFrozen ? 26 : 28} className="py-8 text-center text-slate-500 bg-white">
                              No Item found
                            </td>
                          </tr>
                        ) : (
                          sortedApprovalRows.map((row, idx) => {
                            const cat = row.categoryData || EMPTY_CATEGORY_DATA;
                            const isApproved = Number(cat.cmhoApprovedQty) > 0;
                            const isRowSaving = savingRowId === row.itemId;
                            const isChecked = !isFrozen && selectedRowIds.has(row.itemId);

                            return (
                              <tr
                                key={row.itemId}
                                className={`transition-colors text-slate-900 ${
                                  isApproved
                                    ? 'bg-green-100 hover:bg-green-200/80'
                                    : 'bg-red-100 hover:bg-red-200/80'
                                } ${isChecked ? 'ring-2 ring-inset ring-blue-600' : ''}`}
                              >
                                {!isFrozen && (
                                  <td className="py-1.5 px-2 border border-slate-200">
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={() => toggleRowSelection(row.itemId)}
                                      className="cursor-pointer accent-blue-600 w-3.5 h-3.5"
                                    />
                                  </td>
                                )}
                                <td className="py-1.5 px-2 border border-slate-200 font-medium text-slate-600">{idx + 1}</td>
                                <td className="py-1.5 px-2.5 border border-slate-200 whitespace-nowrap font-mono font-bold text-blue-800" title={row.itemName}>
                                  {row.itemCode || '-'}
                                </td>
                                <td className="py-1.5 px-2.5 border border-slate-200 whitespace-nowrap text-left font-medium text-slate-800">
                                  {row.itemName || '-'}
                                </td>
                                <td className="py-1.5 px-2.5 border border-slate-200 whitespace-nowrap text-left text-slate-700">
                                  {row.categoryName || '-'}
                                </td>
                                <td className="py-1.5 px-2.5 border border-slate-200 whitespace-nowrap text-left text-slate-700">
                                  {row.strength || '-'}
                                </td>
                                <td className="py-1.5 px-2.5 border border-slate-200 whitespace-nowrap font-medium text-slate-800">
                                  {formatRate(row.rate)}
                                </td>
                                <td className="py-1.5 px-2 border border-slate-200 whitespace-nowrap">{cat.bmoCurrentStock || 0}</td>
                                <td className="py-1.5 px-2 border border-slate-200 whitespace-nowrap">{cat.bmoConsumeQty || 0}</td>
                                <td className="py-1.5 px-2 border border-slate-200 whitespace-nowrap font-semibold">{cat.bmoApr || 0}</td>
                                <td className="py-1.5 px-2 border border-slate-200 whitespace-nowrap">{cat.uphcCurrentStock || 0}</td>
                                <td className="py-1.5 px-2 border border-slate-200 whitespace-nowrap">{cat.uphcConsumeQty || 0}</td>
                                <td className="py-1.5 px-2 border border-slate-200 whitespace-nowrap font-semibold">{cat.uphcApr || 0}</td>
                                <td className="py-1.5 px-2 border border-slate-200 whitespace-nowrap">{cat.dhsCurrentStock || 0}</td>
                                <td className="py-1.5 px-2 border border-slate-200 whitespace-nowrap">{cat.dhsConsumeQty || 0}</td>
                                <td className="py-1.5 px-2 border border-slate-200 whitespace-nowrap">{cat.dhsApr || 0}</td>
                                <td className="py-1.5 px-2 border border-slate-200 whitespace-nowrap">{cat.cmhoCurrentStock || 0}</td>
                                <td className="py-1.5 px-2 border border-slate-200 whitespace-nowrap">{cat.cmhoConsumeQty || 0}</td>
                                <td className="py-1.5 px-2 border border-slate-200 whitespace-nowrap">{cat.cmhoApr || 0}</td>
                                <td className="py-1.5 px-2 border border-slate-200 whitespace-nowrap">{cat.chCurrentStock || 0}</td>
                                <td className="py-1.5 px-2 border border-slate-200 whitespace-nowrap">{cat.chConsumeQty || 0}</td>
                                <td className="py-1.5 px-2 border border-slate-200 whitespace-nowrap">{cat.chApr || 0}</td>
                                <td className="py-1.5 px-2 border border-slate-200 whitespace-nowrap">{cat.uhwcCurrentStock || 0}</td>
                                <td className="py-1.5 px-2 border border-slate-200 whitespace-nowrap">{cat.uhwcConsumeQty || 0}</td>
                                <td className="py-1.5 px-2 border border-slate-200 whitespace-nowrap font-semibold">{cat.uhwcApr || 0}</td>
                                <td className="py-1.5 px-2 border border-slate-200 whitespace-nowrap font-semibold">
                                  {isFrozen ? (
                                    <span className="text-slate-900">{row.approvedQtyInput || 0}</span>
                                  ) : (
                                    <input
                                      type="number"
                                      min="0"
                                      value={row.approvedQtyInput}
                                      onChange={(e) => updateRowField(row.itemId, 'approvedQtyInput', e.target.value)}
                                      className="w-24 px-2 py-1 text-xs text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-left font-medium"
                                    />
                                  )}
                                </td>
                                <td className="py-1.5 px-2.5 border border-slate-200 whitespace-nowrap font-semibold text-slate-900">
                                  {((Number(row.approvedQtyInput) || 0) * (Number(row.rate) || 0)).toFixed(2)}
                                </td>
                                {!isFrozen && (
                                  <td className="py-1.5 px-2 border border-slate-200 whitespace-nowrap">
                                    <button
                                      onClick={() => handleApproveSingleRow(row)}
                                      disabled={isRowSaving || savingBulk}
                                      className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition cursor-pointer disabled:opacity-50"
                                      title="Approve / Save entered quantity"
                                      aria-label="Approve"
                                    >
                                      {isRowSaving ? (
                                        <ArrowPathIcon className="w-3.5 h-3.5 animate-spin" />
                                      ) : (
                                        <PlusIcon className="w-4 h-4 stroke-[2.5]" />
                                      )}
                                    </button>
                                  </td>
                                )}
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                      {!loadingItemData && sortedApprovalRows.length > 0 && (
                        <tfoot className="bg-slate-100 border-t-2 border-slate-300">
                          <tr className="bg-slate-100 font-bold text-slate-900">
                            <td
                              colSpan={isFrozen ? 25 : 26}
                              className="py-2 px-3 border border-slate-300 bg-slate-100 text-right uppercase tracking-wide"
                            >
                              Total
                            </td>
                            <td className="py-2 px-2.5 border border-slate-300 text-center text-blue-900 bg-blue-100 whitespace-nowrap">
                              {totalApprovalApprovedValue.toFixed(2)}
                            </td>
                            {!isFrozen && (
                              <td className="py-2 px-2 border border-slate-300 bg-slate-100"></td>
                            )}
                          </tr>
                        </tfoot>
                      )}
                    </table>
                  </div>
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
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg shadow-xs cursor-pointer"
                  >
                    <ArrowLeftIcon className="w-4 h-4 text-blue-600" />
                    <span>Back to List</span>
                  </button>

                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs cursor-pointer"
                  >
                    <PrinterIcon className="w-4 h-4" />
                    <span>PDF Download</span>
                  </button>
                </div>

                {/* Printable Report matching SummaryCMHOApprovalReport.aspx */}
                <div className="border border-slate-200 rounded-xl p-6 space-y-4 text-xs bg-white shadow-sm print:border-none print:shadow-none print:p-0">
                  <div className="border-b border-slate-200 pb-3 space-y-1">
                    <p><span className="font-bold text-slate-800">Health Facility:</span> CMHO Office Store</p>
                    <p><span className="font-bold text-slate-800">District Name:</span> District Health Office</p>
                    <p><span className="font-bold text-slate-800">Dispatch No :-</span> {dispatchNo} Dated :- {toDisplayDate(dispatchDate)}</p>
                  </div>

                  {loadingSummary ? (
                    <div className="py-8 text-center text-slate-500">
                      <ArrowPathIcon className="w-5 h-5 animate-spin mx-auto text-blue-600" />
                    </div>
                  ) : (
                    <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-320px)] border border-slate-300 rounded-lg print:max-h-none print:overflow-visible print:border-none">
                      <table className="w-full text-xs text-left border-collapse">
                        <thead className="sticky top-0 z-10 bg-[#0f172a] text-white shadow-xs print:static">
                          <tr className="bg-[#0f172a] text-white font-semibold border-b border-slate-700 text-center">
                            <th className="p-2 border border-slate-700 bg-[#0f172a]">Sl. No.</th>
                            <th className="p-2 border border-slate-700 bg-[#0f172a]">Item Code</th>
                            <th className="p-2 border border-slate-700 bg-[#0f172a] text-left">Item Name</th>
                            <th
                              onClick={toggleSummaryCategorySort}
                              className="p-2 border border-slate-700 bg-[#0f172a] text-left whitespace-nowrap cursor-pointer select-none hover:bg-slate-800 transition-colors print:cursor-default"
                              title={getCategorySortTitle(summaryCategorySortOrder)}
                            >
                              <span className="inline-flex items-center gap-1">
                                <span>Category</span>
                                <span className="print:hidden">{renderCategorySortIcon(summaryCategorySortOrder)}</span>
                              </span>
                            </th>
                            <th className="p-2 border border-slate-700 bg-[#0f172a]">Rate</th>
                            <th className="p-2 border border-slate-700 bg-[#0f172a]">CHC Approved</th>
                            <th className="p-2 border border-slate-700 bg-[#0f172a]">UPHC Indent</th>
                            <th className="p-2 border border-slate-700 bg-[#0f172a]">DH Indent</th>
                            <th className="p-2 border border-slate-700 bg-[#0f172a]">CMHO Indent</th>
                            <th className="p-2 border border-slate-700 bg-[#0f172a]">CH Indent</th>
                            <th className="p-2 border border-slate-700 bg-[#0f172a]">UHWC Indent</th>
                            <th className="p-2 border border-slate-700 bg-blue-900">CMHO Approved</th>
                            <th className="p-2 border border-slate-700 bg-blue-900">CMHO Approved Value</th>
                          </tr>
                        </thead>
                        <tbody>
                          {sortedSummaryReportList.map((row, idx) => {
                            const approvedVal = (Number(row.cmhoApprovedQty) || 0) * (Number(row.rate) || 0);
                            return (
                              <tr key={row.itemId || idx} className="border-b border-slate-200 text-center hover:bg-blue-50/50">
                                <td className="p-1.5 border border-slate-200">{idx + 1}</td>
                                <td className="p-1.5 border border-slate-200 font-bold text-blue-700">{row.itemCode}</td>
                                <td className="p-1.5 border border-slate-200 text-left font-medium">{row.itemName}</td>
                                <td className="p-1.5 border border-slate-200 text-left whitespace-nowrap text-slate-700">{row.categoryName || '-'}</td>
                                <td className="p-1.5 border border-slate-200 font-medium text-slate-800">{formatRate(row.rate)}</td>
                                <td className="p-1.5 border border-slate-200">{row.bmoApr}</td>
                                <td className="p-1.5 border border-slate-200">{row.uphcApr}</td>
                                <td className="p-1.5 border border-slate-200">{row.dhsApr}</td>
                                <td className="p-1.5 border border-slate-200">{row.cmhoApr}</td>
                                <td className="p-1.5 border border-slate-200">{row.chApr}</td>
                                <td className="p-1.5 border border-slate-200">{row.uhwcApr}</td>
                                <td className="p-1.5 border border-slate-200 font-bold text-blue-800 bg-blue-50">{row.cmhoApprovedQty}</td>
                                <td className="p-1.5 border border-slate-200 font-bold text-blue-900 bg-blue-50">{approvedVal.toFixed(2)}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                        {sortedSummaryReportList.length > 0 && (
                          <tfoot className="sticky bottom-0 z-10 bg-slate-100 shadow-[0_-1px_0_0_#cbd5e1] print:static">
                            <tr className="bg-slate-100 font-bold text-slate-900 border-t-2 border-slate-300">
                              <td colSpan={12} className="p-2 border border-slate-300 bg-slate-100 text-right uppercase tracking-wide">
                                Total
                              </td>
                              <td className="p-2 border border-slate-300 text-center text-blue-900 bg-blue-100">
                                {totalSummaryApprovedValue.toFixed(2)}
                              </td>
                            </tr>
                          </tfoot>
                        )}
                      </table>
                    </div>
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
