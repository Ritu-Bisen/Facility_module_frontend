import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../../components/layout/Header';
import Sidebar from '../../components/layout/Sidebar';
import Footer from '../../components/layout/Footer';
import axios from '../../api/axios';
import { useAuth } from '../../hooks/useAuth';
import * as XLSX from 'xlsx';
import {
  ArrowLeftIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  TrashIcon,
  PencilSquareIcon,
  XMarkIcon,
  CheckIcon,
  LockClosedIcon,
  ArrowUpTrayIcon,
  DocumentArrowDownIcon,
  DocumentChartBarIcon,
  CurrencyRupeeIcon,
  MagnifyingGlassIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';

export default function CreateAnnualIndentAyushPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlFinYear = searchParams.get('finYearId');
  const urlIndentId = searchParams.get('indentId');

  const { user } = useAuth();
  const [finYears, setFinYears] = useState([]);
  const [selectedFinYear, setSelectedFinYear] = useState(urlFinYear || '548');

  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('0');
  const [categoryError, setCategoryError] = useState('');

  const [headerInfo, setHeaderInfo] = useState({
    indentId: urlIndentId ? Number(urlIndentId) : 0,
    indentNo: '',
    indentDate: 'System Generated',
    status: 'N',
    categoryId: 0,
    categoryName: '',
    exists: false
  });

  const [headerEditMode, setHeaderEditMode] = useState(!urlIndentId);
  const [generating, setGenerating] = useState(false);

  const [items, setItems] = useState([]);
  const [noOfItems, setNoOfItems] = useState(0);
  const [aproxIndentValue, setAproxIndentValue] = useState('0.00');

  // Filter & Search states
  const [itemSearchQuery, setItemSearchQuery] = useState('');
  const [itemGroupFilter, setItemGroupFilter] = useState('ALL');

  // Available groups for filter
  const availableItemGroups = useMemo(() => {
    const set = new Set();
    items.forEach(item => {
      const g = String(item.groupName || item.categoryName || '').trim();
      if (g) set.add(g);
    });
    return Array.from(set).sort();
  }, [items]);

  // Filtered items
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const q = itemSearchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (item.itemCode && String(item.itemCode).toLowerCase().includes(q)) ||
        (item.itemName && String(item.itemName).toLowerCase().includes(q)) ||
        (item.groupName && String(item.groupName).toLowerCase().includes(q));

      const g = String(item.groupName || item.categoryName || '').trim();
      const matchesGroup = itemGroupFilter === 'ALL' || g === itemGroupFilter;

      return matchesSearch && matchesGroup;
    });
  }, [items, itemSearchQuery, itemGroupFilter]);

  // Compute summary count and total value dynamically from loaded items
  const calculatedNoOfItems = useMemo(() => {
    const valid = items.filter(r => Number(r.facilityIndentQty || 0) > 0);
    return valid.length > 0 ? valid.length : (noOfItems || 0);
  }, [items, noOfItems]);

  const calculatedAproxIndentValue = useMemo(() => {
    const totalRupees = items.reduce((sum, r) => {
      const qty = Number(r.facilityIndentQty) || 0;
      const rate = Number(r.rate) || 0;
      return sum + (qty * rate);
    }, 0);

    if (totalRupees <= 0) return aproxIndentValue || '0.00';

    const crVal = totalRupees / 10000000;
    if (crVal >= 0.01) {
      return crVal.toFixed(2);
    } else {
      return crVal.toFixed(4);
    }
  }, [items, aproxIndentValue]);

  const [loading, setLoading] = useState(false);
  const [dropdownLoading, setDropdownLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  // Editing row state
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    consumption: 0,
    actualConsumption: 0,
    projectedConsumption: 0,
    currentStock: 0,
    facilityIndentQty: 0,
    rate: 0
  });

  // Excel upload file state
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const DEFAULT_AYUSH_CATEGORIES = [
    { subcatId: 1, categoryId: 58, categoryName: 'AYUSH CLASSICAL (AYUSH-AYURVEDIC)' },
    { subcatId: 2, categoryId: 58, categoryName: 'AYUSH PATENT (AYUSH-AYURVEDIC)' },
    { subcatId: 3, categoryId: 59, categoryName: 'HOMEO CLASSICAL (AYUSH-HOMEO)' },
    { subcatId: 4, categoryId: 59, categoryName: 'HOMEO PATENT (AYUSH-HOMEO)' },
    { subcatId: 5, categoryId: 60, categoryName: 'UNANI CLASSICAL (AYUSH-UNANI)' },
    { subcatId: 6, categoryId: 60, categoryName: 'UNANI PATENT (AYUSH-UNANI)' },
    { subcatId: 8, categoryId: 54, categoryName: 'Dressing Material (CONSUMABLE AND SURGICAL)' }
  ];

  // Fetch Financial Years & Categories on Mount
  useEffect(() => {
    async function loadDropdowns() {
      setDropdownLoading(true);
      try {
        const [fyRes, catRes] = await Promise.all([
          axios.get('/ayush-annual-indent/upload-forward/fin-years').catch(() => ({ data: { success: false } })),
          axios.get('/ayush-annual-indent/categories').catch(() => ({ data: { success: false } }))
        ]);

        if (fyRes.data?.success && Array.isArray(fyRes.data.data)) {
          setFinYears(fyRes.data.data);
          if (fyRes.data.data.length > 0) {
            const currentIndex = fyRes.data.data.findIndex(fy => fy.isCurrent);
            let defaultFy = null;
            if (currentIndex > 0) {
              defaultFy = fyRes.data.data[currentIndex - 1]; // Future year (e.g. 2027-2028)
            } else if (currentIndex === 0) {
              defaultFy = fyRes.data.data[0];
            } else {
              defaultFy = fyRes.data.data[0];
            }
            setSelectedFinYear(urlFinYear || String(defaultFy.accYrSetId));
          }
        }

        if (catRes.data?.success && Array.isArray(catRes.data.data) && catRes.data.data.length > 0) {
          setCategories(catRes.data.data);
        } else {
          setCategories(DEFAULT_AYUSH_CATEGORIES);
        }
      } catch (err) {
        console.error('Failed to load initial page dropdowns:', err);
        setCategories(DEFAULT_AYUSH_CATEGORIES);
      } finally {
        setDropdownLoading(false);
      }
    }

    loadDropdowns();
  }, [urlFinYear]);

  // Load Header and Items when Selected Financial Year or IndentId changes
  useEffect(() => {
    if (!selectedFinYear) return;
    if (urlIndentId) {
      loadIndentData(urlIndentId);
    } else {
      // Add New Indent mode: do not auto-load previous indents!
      setHeaderInfo({
        indentId: 0,
        indentNo: 'AUTO GENERATED',
        indentDate: 'System Generated',
        status: 'N',
        categoryId: 0,
        categoryName: '',
        exists: false
      });
      setHeaderEditMode(true);
      setSelectedCategory('0');
      setItems([]);
      setNoOfItems(0);
      setAproxIndentValue('0.00');
      setError('');
    }
  }, [selectedFinYear, urlIndentId]);

  const loadIndentData = async (targetIndentId) => {
    const idToLoad = targetIndentId || urlIndentId;
    if (!idToLoad) return;
    setLoading(true);
    setError('');
    try {
      // 1. Fetch Header Info
      const headRes = await axios.get('/ayush-annual-indent/create/header', {
        params: {
          finYearId: selectedFinYear,
          indentId: idToLoad
        }
      });

      if (headRes.data?.success && headRes.data.data) {
        const hData = headRes.data.data;
        setHeaderInfo(hData);
        setHeaderEditMode(!hData.exists);
        if (hData.categoryId) {
          setSelectedCategory(String(hData.categoryId));
        }

        // 2. If Indent exists, load items
        if (hData.indentId && hData.indentId !== 0) {
          const itemsRes = await axios.get('/ayush-annual-indent/create/items', {
            params: {
              finYearId: selectedFinYear,
              indentId: hData.indentId
            }
          });

          if (itemsRes.data?.success && itemsRes.data.data) {
            setItems(itemsRes.data.data.items || []);
            setNoOfItems(itemsRes.data.data.noOfItems || 0);
            setAproxIndentValue(itemsRes.data.data.aproxIndentValue || '0.00');
          } else {
            setItems([]);
            setNoOfItems(0);
            setAproxIndentValue('0.00');
          }
        } else {
          setItems([]);
          setNoOfItems(0);
          setAproxIndentValue('0.00');
        }
      }
    } catch (err) {
      console.error('Failed to load AYUSH Annual Indent data:', err);
      setError('Failed to fetch indent header and items');
    } finally {
      setLoading(false);
    }
  };

  // Generate Indent Header Handler (lbtnUpdateSOInfo_Click)
  const handleGenerateHeader = async () => {
    if (!selectedCategory || selectedCategory === '0') {
      setCategoryError('Please select AI Type');
      return;
    }
    setCategoryError('');
    setGenerating(true);
    setError('');

    try {
      const currentFacId = user?.facilityId || localStorage.getItem('facilityId') || undefined;
      const res = await axios.post('/ayush-annual-indent/create/generate-header', {
        facilityId: currentFacId,
        finYearId: selectedFinYear,
        categoryId: selectedCategory
      });

      if (res.data?.success && res.data.data) {
        setHeaderInfo(res.data.data);
        setHeaderEditMode(false);
        setMsg('Saved Successfully');
        setTimeout(() => setMsg(''), 4000);
        if (res.data.data.indentId) {
          setSearchParams({ finYearId: selectedFinYear, indentId: String(res.data.data.indentId) }, { replace: true });
        }
      } else {
        setError(res.data?.error || 'Failed to generate indent header');
      }
    } catch (err) {
      console.error('Error generating header:', err);
      setError(err.response?.data?.error || err.response?.data?.message || err.message || 'Error creating annual indent');
    } finally {
      setGenerating(false);
    }
  };

  // Cancel Edit Header (lbtnCancelSOInfo_Click)
  const handleCancelHeader = () => {
    if (headerInfo.exists) {
      setHeaderEditMode(false);
    }
    setCategoryError('');
  };

  // Upload Excel File Handler (btnupload_Click)
  const handleUploadExcel = async () => {
    if (!selectedFile) {
      setError('Please browse file');
      setTimeout(() => setError(''), 4000);
      return;
    }

    setUploading(true);
    setError('');
    setMsg('');

    try {
      const dataBuffer = await selectedFile.arrayBuffer();
      const workbook = XLSX.read(dataBuffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const rawRows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

      if (rawRows.length < 2) {
        alert('The uploaded Excel sheet contains no data rows.');
        setUploading(false);
        return;
      }

      // Find header index
      let headerRowIndex = 0;
      for (let i = 0; i < Math.min(10, rawRows.length); i++) {
        const row = rawRows[i].map(c => String(c || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '_'));
        if (row.some(c => c.includes('ITEMCODE') || c.includes('ITEM_CODE') || c.includes('DRUGCODE') || c.includes('DRUG_CODE'))) {
          headerRowIndex = i;
          break;
        }
      }

      const rawHeaderStrings = rawRows[headerRowIndex].map(h => String(h || '').trim());
      const headers = rawHeaderStrings.map(h => h.toUpperCase());
      const normHeaders = headers.map(h => h.replace(/[^A-Z0-9]/g, '_'));

      const itemCodeIdx = headers.findIndex((h, i) =>
        h.includes('ITEMCODE') || h.includes('ITEM CODE') || h.includes('DRUGCODE') ||
        normHeaders[i].includes('ITEM_CODE') || normHeaders[i].includes('ITEMCODE') || normHeaders[i].includes('DRUG_CODE')
      );

      // AYUSH Consumption column: e.g. COSUMPTION_From_1APR_26 / CONSUMPTION_From_1APR_26 / COSUMPTION
      const ayushConsIdx = headers.findIndex((h, i) =>
        (normHeaders[i].startsWith('COSUMPTION_FROM') ||
         normHeaders[i].startsWith('CONSUMPTION_FROM') ||
         normHeaders[i].includes('COSUMPTION_FROM') ||
         normHeaders[i].includes('CONSUMPTION_FROM') ||
         normHeaders[i] === 'COSUMPTION' ||
         normHeaders[i] === 'CONSUMPTION') &&
        !normHeaders[i].includes('ACTUAL') &&
        !normHeaders[i].includes('ESTIMATED') &&
        !normHeaders[i].includes('PROJECTED')
      );

      // Actual Consumption: e.g. Actual_Consumption_From_01_April_26_to_31st_Oct_26
      const actConIdx = headers.findIndex((h, i) =>
        normHeaders[i].includes('ACTUAL_CONSUMPTION') ||
        normHeaders[i].includes('ACTUALCONSUMPTION') ||
        (normHeaders[i].includes('ACTUAL') && normHeaders[i].includes('CONS'))
      );

      // Issued From Warehouse: e.g. Issued_From_WH_01_Apr_26_to_31st_Oct_26 or WH_ISSUE
      const whIssuedIdx = headers.findIndex((h, i) =>
        normHeaders[i].includes('ISSUED_FROM_WH') ||
        normHeaders[i].includes('ISSUED_FROM') ||
        normHeaders[i].includes('WH_ISSUE') ||
        normHeaders[i].includes('WHISSUE') ||
        (normHeaders[i].includes('ISSUED') && (normHeaders[i].includes('WH') || normHeaders[i].includes('WAREHOUSE')))
      );

      // Estimated Consumption: e.g. Estimated_Consumption_For_One_Year_From_01_April_26_to_31st_March_27
      const estConIdx = headers.findIndex((h, i) =>
        normHeaders[i].includes('ESTIMATED_CONSUMPTION') ||
        normHeaders[i].includes('ESTIMATEDCONSUMPTION') ||
        (normHeaders[i].includes('ESTIMATED') && normHeaders[i].includes('CONS')) ||
        normHeaders[i].includes('PROJECTED_CONSUMPTION') ||
        normHeaders[i].includes('PROJECTEDCONSUMPTION') ||
        (normHeaders[i].includes('PROJECTED') && normHeaders[i].includes('CONS')) ||
        normHeaders[i] === 'EST_CONS' ||
        normHeaders[i].includes('EST_CONS')
      );

      // Generic Consumption (fallback if specific estimated column not found)
      const genConIdx = headers.findIndex((h, i) =>
        (normHeaders[i].includes('CONSUMPTION') || normHeaders[i].includes('COSUMPTION')) &&
        !normHeaders[i].includes('ACTUAL') &&
        !normHeaders[i].includes('ESTIMATED') &&
        !normHeaders[i].includes('PROJECTED') &&
        !normHeaders[i].includes('ISSUED') &&
        !normHeaders[i].includes('WH')
      );

      // Current stock
      const curStockIdx = headers.findIndex((h, i) =>
        normHeaders[i].includes('CURRENT_STOCK') ||
        normHeaders[i].includes('CURRENTSTOCK') ||
        normHeaders[i].includes('CUR_STOCK') ||
        (normHeaders[i].includes('STOCK') && !normHeaders[i].includes('OPENING'))
      );

      // Indent quantity column - ignore any column containing EDL or TYPE
      const indQtyIdx = headers.findIndex((h, i) =>
        (normHeaders[i].includes('ANNUAL_INDENT') || normHeaders[i].includes('ANNUALINDENT') || normHeaders[i].includes('INDENT') || normHeaders[i].includes('QTY')) &&
        !normHeaders[i].includes('EDL') && !normHeaders[i].includes('TYPE')
      );

      const rateIdx = headers.findIndex((h, i) =>
        (normHeaders[i].includes('RATE') || normHeaders[i].includes('PRICE')) &&
        !normHeaders[i].includes('EDL') && !normHeaders[i].includes('TYPE')
      );

      if (itemCodeIdx === -1) {
        alert('Could not find ITEMCODE column in the Excel file.');
        setUploading(false);
        return;
      }

      const parsedItems = [];
      for (let r = headerRowIndex + 1; r < rawRows.length; r++) {
        const row = rawRows[r];
        if (!row || row.length === 0) continue;

        const itemCode = String(row[itemCodeIdx] || '').trim();
        if (!itemCode) continue;

        // Post COSUMPTION_From_1APR_26 column data into CONSUMPTION column of anualindent
        let consumption = 0;
        if (ayushConsIdx !== -1 && row[ayushConsIdx] !== undefined && row[ayushConsIdx] !== '') {
          consumption = Number(row[ayushConsIdx]) || 0;
        } else if (genConIdx !== -1 && row[genConIdx] !== undefined && row[genConIdx] !== '') {
          consumption = Number(row[genConIdx]) || 0;
        } else if (whIssuedIdx !== -1 && row[whIssuedIdx] !== undefined && row[whIssuedIdx] !== '') {
          consumption = Number(row[whIssuedIdx]) || 0;
        }

        const whIssued = whIssuedIdx !== -1 ? Number(row[whIssuedIdx]) || 0 : 0;
        const actualConsumption = actConIdx !== -1 ? Number(row[actConIdx]) || 0 : 0;
        const estimatedConsumption = estConIdx !== -1 ? Number(row[estConIdx]) || 0 : 0;
        const projectedConsumption = estimatedConsumption;
        const currentStock = curStockIdx !== -1 ? Number(row[curStockIdx]) || 0 : (row[8] ? Number(row[8]) || 0 : 0);
        const facilityIndentQty = indQtyIdx !== -1 ? Number(row[indQtyIdx]) || 0 : (row[9] ? Number(row[9]) || 0 : 0);
        const rate = rateIdx !== -1 ? Number(row[rateIdx]) || 0 : (row[10] ? Number(row[10]) || 0 : 0);

        parsedItems.push({
          itemCode,
          consumption,
          cosumptionFrom1Apr26: consumption,
          whIssued,
          actualConsumption,
          projectedConsumption,
          estimatedConsumption,
          currentStock,
          facilityIndentQty,
          rate
        });
      }

      if (parsedItems.length === 0) {
        alert('No valid item records found in the Excel file.');
        setUploading(false);
        return;
      }

      // Ensure Header exists before uploading items
      let activeIndentId = headerInfo.indentId;
      if (!activeIndentId || activeIndentId === 0) {
        if (!selectedCategory || selectedCategory === '0') {
          alert('Please select AI Type and generate indent header first.');
          setUploading(false);
          return;
        }

        const genRes = await axios.post('/ayush-annual-indent/create/generate-header', {
          finYearId: selectedFinYear,
          categoryId: selectedCategory
        });

        if (genRes.data?.success && genRes.data.data) {
          activeIndentId = genRes.data.data.indentId;
          setHeaderInfo(genRes.data.data);
          setHeaderEditMode(false);
          if (activeIndentId) {
            setSearchParams({ finYearId: selectedFinYear, indentId: String(activeIndentId) }, { replace: true });
          }
        } else {
          alert('Failed to automatically create indent header for upload.');
          setUploading(false);
          return;
        }
      }

      // Send parsed items to backend API
      const uploadRes = await axios.post('/ayush-annual-indent/create/upload-excel', {
        finYearId: selectedFinYear,
        indentId: activeIndentId,
        items: parsedItems
      });

      if (uploadRes.data?.success) {
        setMsg('Added Successfully');
        setTimeout(() => setMsg(''), 4000);

        // Reload Header & Items Grid
        const headRes = await axios.get('/ayush-annual-indent/create/header', {
          params: { finYearId: selectedFinYear, indentId: activeIndentId }
        });
        if (headRes.data?.success && headRes.data.data) {
          setHeaderInfo(headRes.data.data);
        }

        const itemsRes = await axios.get('/ayush-annual-indent/create/items', {
          params: { finYearId: selectedFinYear, indentId: activeIndentId }
        });
        if (itemsRes.data?.success && itemsRes.data.data) {
          setItems(itemsRes.data.data.items || []);
          setNoOfItems(itemsRes.data.data.noOfItems || 0);
          setAproxIndentValue(itemsRes.data.data.aproxIndentValue || '0.00');
        }
      } else {
        setError(uploadRes.data?.error || uploadRes.data?.message || 'Failed to process Excel file on server');
      }
    } catch (err) {
      console.error('Error uploading Excel file:', err);
      const serverMsg = err.response?.data?.error || err.response?.data?.message || err.message;
      setError(serverMsg ? `Error: ${serverMsg}` : 'Error parsing or processing Excel file');
    } finally {
      setUploading(false);
    }
  };

  // Freeze / Finalize Handler (btnFreez_Click)
  const handleFreeze = async () => {
    if (!headerInfo.indentId || headerInfo.indentId === 0) {
      alert('Please generate Indent No first');
      return;
    }
    const validItemCount = items.filter(r => Number(r.facilityIndentQty || 0) > 0).length;
    if (items.length === 0 || validItemCount === 0) {
      const errMsg = 'Cannot freeze an empty indent. Please upload or add at least one item in the items table before freezing.';
      setError(errMsg);
      alert(errMsg);
      return;
    }
    if (window.confirm('Are you sure you want to Freeze and finalize this Annual Indent?')) {
      try {
        setError('');
        await axios.post('/ayush-annual-indent/create/freeze', {
          finYearId: selectedFinYear,
          indentId: headerInfo.indentId
        });
        setHeaderInfo(prev => ({ ...prev, status: 'C' }));
        setMsg('Indent Finalized Successfully');
        setTimeout(() => {
          navigate('/annual-indent/upload-forward');
        }, 1200);
      } catch (err) {
        console.error('Failed to freeze indent:', err);
        const serverMsg = err.response?.data?.error || err.response?.data?.message || 'Failed to freeze annual indent';
        setError(serverMsg);
        alert(serverMsg);
      }
    }
  };

  // Delete Whole Indent Handler (btndelete_Click)
  const handleDeleteWholeIndent = async () => {
    if (!headerInfo.indentId || headerInfo.indentId === 0) {
      alert('No indent to delete');
      return;
    }
    if (window.confirm('Are you sure you want to delete this complete Annual Indent?')) {
      try {
        await axios.delete('/ayush-annual-indent/create/indent', {
          params: {
            finYearId: selectedFinYear,
            indentId: headerInfo.indentId
          }
        });
        setMsg('Deleted Successfully');
        setTimeout(() => {
          navigate('/annual-indent/upload-forward');
        }, 1000);
      } catch (err) {
        console.error('Failed to delete indent:', err);
        alert('Failed to delete annual indent');
      }
    }
  };

  // Download Sample Excel Handler (lnkDownload_Click)
  const handleDownloadSampleFile = async () => {
    try {
      const res = await axios.get('/ayush-annual-indent/download-format', {
        params: {
          subCatId: selectedCategory || headerInfo.categoryId,
          facilityId: user?.facilityId || '29609'
        }
      });
      if (res.data?.success && Array.isArray(res.data.data)) {
        const rows = res.data.data;
        let tableHtml = `
          <table border="1">
            <thead className="sticky top-0 z-10 shadow-xs bg-slate-50">
              <tr style="background-color: #1e3a8a; color: #ffffff; font-weight: bold;">
                <th>SlNo</th>
                <th>ItemCode</th>
                <th>ItemName</th>
                <th>Formulation</th>
                <th>Strength</th>
                <th>GroupName</th>
                <th>Cosumption_1pr_17_30_ctu</th>
                <th>Current_Stock_at_the_time</th>
                <th>Indntr_18_19_Regular_silly</th>
              </tr>
            </thead>
            <tbody>
        `;
        rows.forEach((r, idx) => {
          tableHtml += `
            <tr>
              <td>${idx + 1}</td>
              <td>${r.itemCode || ''}</td>
              <td>${r.itemName || ''}</td>
              <td>${r.itemType || ''}</td>
              <td>${r.strength || ''}</td>
              <td>${r.groupName || ''}</td>
              <td>${r.consumptionFrom1Apr25 || 0}</td>
              <td>${r.currentStock || 0}</td>
              <td>${r.annualIndent2627 || 0}</td>
            </tr>
          `;
        });
        tableHtml += `</tbody></table>`;
        const blob = new Blob([tableHtml], { type: 'application/vnd.ms-excel' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ItemIndent${user?.facilityId || 'AYUSH'}.xls`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error('Failed to download sample file:', err);
      alert('Error downloading sample Excel file');
    }
  };

  // Export Current Grid to Excel (imgbtnExport_Click)
  const handleExportToExcel = () => {
    if (items.length === 0) {
      alert('No items to export.');
      return;
    }
    const currentFyText = finYears.find(fy => String(fy.accYrSetId) === String(selectedFinYear))?.accYear || '';
    let tableHtml = `
      <table border="1">
        <thead className="sticky top-0 z-10 shadow-xs bg-slate-50">
          <tr>
            <th colspan="7" style="font-weight: bold; text-align: center;">CHHATTISGARH MEDICAL SERVICES CORPORATION</th>
          </tr>
          <tr>
            <th colspan="7" style="font-weight: bold; text-align: center;">Item(s) Indent For Financial Year: ${currentFyText}</th>
          </tr>
          <tr style="background-color: #0f172a; color: #ffffff; font-weight: bold;">
            <th>SlNo</th>
            <th>ItemCode</th>
            <th>ItemName</th>
            <th>GroupName</th>
            <th>Cosumption</th>
            <th>CurrentStock</th>
            <th>Rate</th>
            <th>AnualIndent</th>
            <th>IndentValue</th>
          </tr>
        </thead>
        <tbody>
    `;

    items.forEach((r, idx) => {
      tableHtml += `
        <tr>
          <td style="text-align: center;">${idx + 1}</td>
          <td>${r.itemCode || ''}</td>
          <td>${r.itemName || ''} ${r.strength || ''}</td>
          <td>${r.groupName || ''}</td>
          <td style="text-align: right;">${r.consumption || 0}</td>
          <td style="text-align: right;">${r.currentStock || 0}</td>
          <td style="text-align: right;">${Number(r.rate || 0).toFixed(2)}</td>
          <td style="text-align: right;">${r.facilityIndentQty || 0}</td>
          <td style="text-align: right;">${Number(r.indAprVal || (r.facilityIndentQty * r.rate) || 0).toFixed(2)}</td>
        </tr>
      `;
    });

    tableHtml += `</tbody></table>`;
    const blob = new Blob([tableHtml], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ItemIndentList_${currentFyText.replace(/\s+/g, '_')}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Start Row Edit (gv_RowEditing)
  const handleStartEdit = (row) => {
    setEditingId(row.anualIndentId);
    setEditForm({
      consumption: row.consumption,
      actualConsumption: row.actualConsumption || 0,
      projectedConsumption: row.projectedConsumption || 0,
      currentStock: row.currentStock,
      facilityIndentQty: row.facilityIndentQty,
      rate: row.rate
    });
  };

  // Save Row Edit (gv_RowUpdating)
  const handleSaveEdit = async (row) => {
    try {
      await axios.put('/ayush-annual-indent/create/item', {
        anualIndentId: row.anualIndentId,
        ...editForm
      });
      setEditingId(null);
      setMsg('Updated Successfully');
      setTimeout(() => setMsg(''), 4000);
      loadIndentData(headerInfo.indentId);
    } catch (err) {
      console.error('Failed to update item:', err);
      alert('Failed to update item');
    }
  };

  // Delete Row (gv_RowDeleting)
  const handleDeleteRow = async (row) => {
    if (!window.confirm('Are you sure, you want to delete?')) return;
    try {
      await axios.delete(`/ayush-annual-indent/create/item/${row.anualIndentId}`);
      setMsg('Deleted Successfully');
      setTimeout(() => setMsg(''), 4000);
      loadIndentData(headerInfo.indentId);
    } catch (err) {
      console.error('Failed to delete item:', err);
      alert('Delete not allowed, references found');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#f8fafc] dark:bg-[#0f172a] font-sans">
      <Header />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-6 space-y-5">
            <div className="max-w-7xl mx-auto space-y-5">

              {/* Title Header Banner (Matching ASPX lblTitle & lbtnBack) */}
              <div className="relative overflow-hidden bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 rounded-2xl shadow-lg p-5 text-white border border-blue-700/40 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-blue-700/40 text-blue-200 text-xs font-semibold uppercase tracking-widest border border-blue-500/30">
                    <span>AYUSH ANNUAL INDENT</span>
                  </div>
                  <h1 className="text-xl md:text-2xl font-extrabold text-white tracking-tight text-center md:text-left">
                    Upload Annual Indent Excel Document
                  </h1>
                </div>

                <button
                  onClick={() => navigate('/annual-indent/upload-forward')}
                  className="px-4 py-2 bg-blue-700/60 hover:bg-blue-600 text-blue-100 font-bold text-xs rounded-xl border border-blue-500/40 shadow-sm transition-all flex items-center gap-1.5 shrink-0"
                >
                  <ArrowLeftIcon className="w-4 h-4" />
                  <span>Back</span>
                </button>
              </div>

              {/* Form Controls Card matching ASP.NET WebForm AYUSHAnualItemIndent.aspx (pnlHeader2) */}
              <div className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 space-y-6">
                
                {headerEditMode ? (
                  /* Edit Header Panel (pnlEdit) */
                  <div className="space-y-4">
                    {/* Row 1: Fin Year, Annual Indent No, Indent Date */}
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      
                      <div className="flex items-center gap-2">
                        <label className="text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                          Fin Year:
                        </label>
                        <select
                          value={selectedFinYear}
                          onChange={(e) => setSelectedFinYear(e.target.value)}
                          disabled={dropdownLoading}
                          className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0f172a] text-slate-900 dark:text-slate-100 text-xs font-bold focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all outline-none shadow-sm min-w-[140px]"
                        >
                          {finYears.map(fy => (
                            <option key={fy.accYrSetId} value={fy.accYrSetId}>
                              {fy.accYear}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                          Annual Indent No:
                        </label>
                        <input
                          type="text"
                          readOnly
                          value={headerInfo.indentNo || ''}
                          placeholder="Click Generate to create Indent No"
                          className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-blue-900 dark:text-blue-300 text-xs font-extrabold outline-none shadow-sm min-w-[220px]"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                          Indent Date:
                        </label>
                        <input
                          type="text"
                          readOnly
                          value={headerInfo.indentDate}
                          className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-red-600 dark:text-red-400 text-xs font-extrabold outline-none shadow-sm w-36"
                        />
                      </div>

                    </div>

                    {/* Row 2: Select Annual Indent Category (ddlAIType) matching Image 2 */}
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <label className="text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        Select Annual Indent Category
                      </label>
                      <div className="flex items-center gap-3 flex-wrap">
                        <select
                          value={selectedCategory}
                          onChange={(e) => {
                            setSelectedCategory(e.target.value);
                            setCategoryError('');
                          }}
                          className={`px-3 py-2 rounded-xl border bg-slate-50 dark:bg-[#0f172a] text-slate-900 dark:text-slate-100 text-xs font-bold focus:ring-2 focus:ring-blue-500/20 transition-all outline-none shadow-sm min-w-[320px] ${
                            categoryError ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'
                          }`}
                        >
                          <option value="0">Select Category</option>
                          {categories.map(cat => (
                            <option key={cat.subcatId || cat.categoryId} value={String(cat.subcatId || cat.categoryId)}>
                              {cat.categoryName}
                            </option>
                          ))}
                        </select>
                        {categoryError && (
                          <span className="text-red-500 text-xs font-bold whitespace-nowrap animate-pulse">
                            {categoryError}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Row 3: Buttons (Generate & Cancel) */}
                    <div className="flex items-center justify-center gap-3 pt-4">
                      <button
                        onClick={handleGenerateHeader}
                        disabled={generating}
                        className="px-6 py-2 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2"
                      >
                        {generating ? (
                          <>
                            <ArrowPathIcon className="w-4 h-4 animate-spin" />
                            <span>Generating...</span>
                          </>
                        ) : (
                          <span>Generate</span>
                        )}
                      </button>
                      <button
                        onClick={handleCancelHeader}
                        className="px-6 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition-all"
                      >
                        Cancel
                      </button>
                    </div>

                  </div>
                ) : (
                  /* View Header Panel (pnlView) */
                  <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 w-full text-xs">
                      <div>
                        <span className="text-slate-500 font-semibold block">Fin Year:</span>
                        <span className="font-extrabold text-slate-900 dark:text-slate-100 text-sm">
                          {finYears.find(fy => String(fy.accYrSetId) === String(selectedFinYear))?.accYear || selectedFinYear}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 font-semibold block">Annual Indent No:</span>
                        <span className="font-extrabold text-blue-700 dark:text-blue-400 text-sm">
                          {headerInfo.indentNo}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 font-semibold block">Indent Date:</span>
                        <span className="font-extrabold text-slate-900 dark:text-slate-100 text-sm">
                          {headerInfo.indentDate}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 font-semibold block">Annual Indent Type:</span>
                        <span className="font-extrabold text-blue-700 dark:text-blue-400 text-sm">
                          {headerInfo.categoryName || categories.find(c => String(c.categoryId) === String(selectedCategory))?.categoryName || 'General'}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => setHeaderEditMode(true)}
                      className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-800 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-blue-300 rounded-xl transition-all shadow-sm shrink-0"
                      title="Edit Header Info"
                    >
                      <PencilSquareIcon className="w-5 h-5" />
                    </button>
                  </div>
                )}

                {/* Upload & Action Bar Row (FileUpload1, btnupload, btndelete, btnFreez) */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Upload Excel:
                    </span>
                    <input
                      type="file"
                      accept=".xls,.xlsx"
                      onChange={(e) => setSelectedFile(e.target.files[0])}
                      className="text-xs text-slate-600 dark:text-slate-400 file:mr-2 file:py-1 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                    />
                    <button
                      onClick={handleUploadExcel}
                      disabled={uploading}
                      className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-xl shadow transition-all flex items-center gap-1.5"
                    >
                      {uploading ? (
                        <ArrowPathIcon className="w-4 h-4 animate-spin" />
                      ) : (
                        <ArrowUpTrayIcon className="w-4 h-4" />
                      )}
                      <span>Upload</span>
                    </button>
                    <button
                      onClick={handleDeleteWholeIndent}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow transition-all flex items-center gap-1.5"
                    >
                      <TrashIcon className="w-4 h-4" />
                      <span>Delete</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                      Click on Freeze button to finalize Indent for selected Fin Year:
                    </span>
                    <button
                      onClick={handleFreeze}
                      disabled={headerInfo.status === 'C'}
                      className={`px-4 py-2 rounded-xl text-xs font-bold text-white shadow transition-all flex items-center gap-1.5 ${
                        headerInfo.status === 'C'
                          ? 'bg-slate-400 cursor-not-allowed'
                          : 'bg-indigo-900 hover:bg-indigo-950'
                      }`}
                    >
                      <LockClosedIcon className="w-4 h-4" />
                      <span>{headerInfo.status === 'C' ? 'Freezed' : 'Freeze'}</span>
                    </button>
                  </div>
                </div>

                {/* Status Badges Row (No of Item, Indent Value, Download Sample File & Excel Export) */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <div className="flex flex-wrap items-center gap-4">
                    {/* No of Item */}
                    <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800 shadow-sm">
                      <div className="p-1.5 bg-blue-700 text-white rounded-lg">
                        <DocumentChartBarIcon className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                          No of Item
                        </span>
                        <span className="text-base font-black text-blue-900 dark:text-blue-300">
                          {calculatedNoOfItems}
                        </span>
                      </div>
                    </div>

                    {/* Aprox Indent Value */}
                    <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800 shadow-sm">
                      <div className="p-1.5 bg-indigo-700 text-white rounded-lg">
                        <CurrencyRupeeIcon className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                          Aprox Indent Value (Cr.)
                        </span>
                        <span className="text-base font-black text-indigo-900 dark:text-indigo-300">
                          ₹ {calculatedAproxIndentValue}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <button
                      onClick={handleDownloadSampleFile}
                      className="text-xs font-bold text-blue-700 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 underline flex items-center gap-1"
                    >
                      <DocumentArrowDownIcon className="w-4 h-4" />
                      <span>Download Sample File</span>
                    </button>

                    <button
                      onClick={handleExportToExcel}
                      className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5"
                      title="To download click on excel button"
                    >
                      <DocumentArrowDownIcon className="w-4 h-4" />
                      <span>Export to Excel</span>
                    </button>
                  </div>
                </div>

              </div>

              {/* Success / Error Messages matching lblMsg */}
              {msg && (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2 shadow-sm">
                  <CheckCircleIcon className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>{msg}</span>
                </div>
              )}

              {error && (
                <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-bold shadow-sm">
                  {error}
                </div>
              )}

              {/* Items GridView Table matching gv1 */}
              <div className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm whitespace-nowrap">
                      Item Indent Details ({filteredItems.length !== items.length ? `${filteredItems.length} of ${items.length}` : items.length})
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {/* Search Bar */}
                    <div className="relative w-full sm:w-64">
                      <MagnifyingGlassIcon className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
                      <input
                        type="text"
                        placeholder="Search item code, name..."
                        value={itemSearchQuery}
                        onChange={(e) => setItemSearchQuery(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* Group Filter */}
                    {availableItemGroups.length > 0 && (
                      <div className="flex items-center gap-1.5">
                        <FunnelIcon className="w-4 h-4 text-slate-400 shrink-0" />
                        <select
                          value={itemGroupFilter}
                          onChange={(e) => setItemGroupFilter(e.target.value)}
                          className="bg-white dark:bg-slate-900 border-2 border-blue-500 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none shadow-xs cursor-pointer"
                        >
                          <option value="ALL">All Groups</option>
                          {availableItemGroups.map(grp => (
                            <option key={grp} value={grp}>{grp}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    <span className="text-[11px] text-blue-600 font-semibold shrink-0">
                      To download click on excel button
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-260px)]">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="sticky top-0 z-10 shadow-xs bg-slate-50">
                      <tr className="bg-blue-950 text-white font-bold text-center border-b border-blue-900">
                        <th className="py-3 px-3 border-r border-blue-900 w-12 text-center uppercase tracking-wider">Sl. No.</th>
                        <th className="py-3 px-3 border-r border-blue-900 text-center uppercase tracking-wider">ItemCode & Description</th>
                        <th className="py-3 px-3 border-r border-blue-900 text-center uppercase tracking-wider">Group Name</th>
                        <th className="py-3 px-3 border-r border-blue-900 text-center uppercase tracking-wider">Facility Code</th>
                        <th className="py-3 px-3 border-r border-blue-900 text-center uppercase tracking-wider">Cosumption</th>
                        <th className="py-3 px-3 border-r border-blue-900 text-center uppercase tracking-wider">Current Stock</th>
                        <th className="py-3 px-3 border-r border-blue-900 text-center uppercase tracking-wider">Rate</th>
                        <th className="py-3 px-3 border-r border-blue-900 text-center uppercase tracking-wider">Anual Indent</th>
                        <th className="py-3 px-3 border-r border-blue-900 text-center uppercase tracking-wider">Indent Value</th>
                        <th className="py-3 px-3 text-center uppercase tracking-wider w-24">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {loading ? (
                        <tr>
                          <td colSpan="10" className="py-12 text-center text-slate-500">
                            <div className="flex flex-col items-center justify-center gap-2">
                              <ArrowPathIcon className="w-7 h-7 animate-spin text-blue-600" />
                              <span className="text-xs font-semibold">Loading items...</span>
                            </div>
                          </td>
                        </tr>
                      ) : items.length === 0 ? (
                        <tr>
                          <td colSpan="10" className="py-12 text-center text-slate-500 dark:text-slate-400 font-bold">
                            No Item found for selected Financial Year
                          </td>
                        </tr>
                      ) : filteredItems.length === 0 ? (
                        <tr>
                          <td colSpan="10" className="py-12 text-center text-slate-500 dark:text-slate-400 font-bold">
                            No matching items found for the selected filter.
                          </td>
                        </tr>
                      ) : (
                        filteredItems.map((row, idx) => {
                          const isEditing = editingId === row.anualIndentId;
                          const indVal = Number(row.indAprVal || ((row.facilityIndentQty || 0) * (row.rate || 0))).toFixed(2);

                          return (
                            <tr
                              key={row.anualIndentId || idx}
                              className={`hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors ${
                                isEditing ? 'bg-amber-50/50 dark:bg-amber-950/20' : 'bg-white dark:bg-[#1e293b]'
                              }`}
                            >
                              {/* Sl. No. */}
                              <td className="py-2.5 px-3 text-center font-semibold text-slate-500 border-r border-slate-100 dark:border-slate-800">
                                {idx + 1}
                              </td>

                              {/* ItemCode & Description */}
                              <td className="py-2.5 px-3 border-r border-slate-100 dark:border-slate-800">
                                <div className="font-bold text-slate-900 dark:text-slate-100">
                                  [{row.itemCode}] {row.itemName}
                                </div>
                                {row.strength && row.strength !== '-' && (
                                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                    {row.strength}
                                  </div>
                                )}
                              </td>

                              {/* Group Name */}
                              <td className="py-2.5 px-3 text-center border-r border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                                {row.groupName}
                              </td>

                              {/* Facility Code */}
                              <td className="py-2.5 px-3 text-center border-r border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                                {user?.facilityCode || user?.facilityId || '-'}
                              </td>

                              {/* Cosumption */}
                              <td className="py-2.5 px-3 text-center border-r border-slate-100 dark:border-slate-800 font-semibold">
                                {isEditing ? (
                                  <input
                                    type="number"
                                    value={editForm.consumption}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, consumption: e.target.value }))}
                                    className="w-16 px-2 py-1 text-center border border-blue-400 rounded outline-none"
                                  />
                                ) : (
                                  row.consumption || 0
                                )}
                              </td>

                              {/* Current Stock */}
                              <td className="py-2.5 px-3 text-center border-r border-slate-100 dark:border-slate-800 font-semibold">
                                {isEditing ? (
                                  <input
                                    type="number"
                                    value={editForm.currentStock}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, currentStock: e.target.value }))}
                                    className="w-16 px-2 py-1 text-center border border-blue-400 rounded outline-none"
                                  />
                                ) : (
                                  row.currentStock || 0
                                )}
                              </td>

                              {/* Rate */}
                              <td className="py-2.5 px-3 text-center border-r border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                                {isEditing ? (
                                  <input
                                    type="number"
                                    step="0.01"
                                    value={editForm.rate}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, rate: e.target.value }))}
                                    className="w-16 px-2 py-1 text-center border border-blue-400 rounded outline-none"
                                  />
                                ) : (
                                  Number(row.rate || 0).toFixed(2)
                                )}
                              </td>

                              {/* Anual Indent */}
                              <td className="py-2.5 px-3 text-center border-r border-slate-100 dark:border-slate-800 font-extrabold text-blue-700 dark:text-blue-400">
                                {isEditing ? (
                                  <input
                                    type="number"
                                    value={editForm.facilityIndentQty}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, facilityIndentQty: e.target.value }))}
                                    className="w-16 px-2 py-1 text-center border border-blue-400 rounded outline-none font-bold"
                                  />
                                ) : (
                                  row.facilityIndentQty || 0
                                )}
                              </td>

                              {/* Indent Value */}
                              <td className="py-2.5 px-3 text-center border-r border-slate-100 dark:border-slate-800 font-bold text-slate-900 dark:text-slate-100">
                                {indVal}
                              </td>

                              {/* Actions */}
                              <td className="py-2.5 px-3 text-center">
                                {headerInfo.status !== 'C' ? (
                                  isEditing ? (
                                    <div className="flex items-center justify-center gap-1.5">
                                      <button
                                        onClick={() => handleSaveEdit(row)}
                                        className="p-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded shadow"
                                        title="Update"
                                      >
                                        <CheckIcon className="w-4 h-4" />
                                      </button>
                                      <button
                                        onClick={() => setEditingId(null)}
                                        className="p-1 bg-slate-300 hover:bg-slate-400 text-slate-700 rounded shadow"
                                        title="Cancel"
                                      >
                                        <XMarkIcon className="w-4 h-4" />
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex items-center justify-center gap-2">
                                      <button
                                        onClick={() => handleStartEdit(row)}
                                        className="p-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:hover:bg-slate-800 rounded transition-all"
                                        title="Edit"
                                      >
                                        <PencilSquareIcon className="w-4 h-4" />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteRow(row)}
                                        className="p-1 text-rose-600 hover:text-rose-800 hover:bg-rose-50 dark:hover:bg-slate-800 rounded transition-all"
                                        title="Delete"
                                      >
                                        <TrashIcon className="w-4 h-4" />
                                      </button>
                                    </div>
                                  )
                                ) : (
                                  <span className="text-slate-400 font-semibold text-[11px]">Freezed</span>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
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
