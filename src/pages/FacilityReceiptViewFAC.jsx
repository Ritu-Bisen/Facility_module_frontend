import React, { useState, useEffect } from 'react';
import Header from '../components/layout/Header';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';
import { useParams, useNavigate } from 'react-router-dom';
import { getReceiptDetails, getStockLocations, saveReceiptItemsBulk, getReceiptBatches, completeReceipt, deleteWarehouseReceipt } from '../api/warehouseReceiptApi';
import { 
    ArrowLeftIcon, 
    ArrowPathIcon,
    CheckCircleIcon,
    DocumentTextIcon,
    TrashIcon
} from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';

export default function FacilityReceiptViewFAC() {
    const { receiptId } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [details, setDetails] = useState(null);
    const [expandedRows, setExpandedRows] = useState({});
    const [locations, setLocations] = useState([]);
    const [itemInputs, setItemInputs] = useState({});
    const [loadedBatches, setLoadedBatches] = useState({});
    const [completing, setCompleting] = useState(false);
    const [savingAll, setSavingAll] = useState(false);
    const [itemFilter, setItemFilter] = useState('all'); // 'all' | 'saved' | 'pending'

    useEffect(() => {
        if (receiptId) {
            fetchReceiptDetails(receiptId);
            fetchLocations();
        }
    }, [receiptId]);

    const fetchLocations = async () => {
        try {
            const res = await getStockLocations();
            if (res.success) setLocations(res.data);
        } catch (err) {
            console.error('Failed to fetch locations', err);
        }
    };

    const fetchReceiptDetails = async (id) => {
        setLoading(true);
        try {
            const res = await getReceiptDetails(id);
            if (res.success) {
                setDetails(res.data);
                const initialInputs = {};
                const initialBatches = {};
                res.data.items.forEach(item => {
                    initialInputs[item.indentItemId] = {
                        receiptQty: item.facReceiptItemId ? item.receiptQty : (item.whIssueQty ?? ''),
                        stockLocation: item.stockLocation || ''
                    };
                    // Pre-load batches from server so expanding or saving never triggers extra requests
                    initialBatches[item.indentItemId] = Array.isArray(item.batches) ? item.batches : [];
                });
                setItemInputs(initialInputs);
                setLoadedBatches(prev => ({ ...prev, ...initialBatches }));
            }
        } catch (err) {
            toast.error('Failed to load receipt details');
        } finally {
            setLoading(false);
        }
    };

    const parseDateOnly = (dateStr) => {
        if (!dateStr || dateStr === '-') return null;
        const trimmed = String(dateStr).trim().split('T')[0].split(' ')[0];
        const dmyMatch = trimmed.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
        if (dmyMatch) {
            const [, dd, mm, yyyy] = dmyMatch;
            return new Date(Number(yyyy), Number(mm) - 1, Number(dd));
        }
        const ymdMatch = trimmed.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/);
        if (ymdMatch) {
            const [, yyyy, mm, dd] = ymdMatch;
            return new Date(Number(yyyy), Number(mm) - 1, Number(dd));
        }
        const parsed = new Date(trimmed);
        if (isNaN(parsed.getTime())) return null;
        return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
    };

    const getExpiredBatchesErrorMessage = (itemsToCheck, batchesByIndentItemId, receiptDateStr) => {
        const receiptDateObj = parseDateOnly(receiptDateStr);
        if (!receiptDateObj || !Array.isArray(itemsToCheck)) return null;

        const expiredErrors = [];
        for (const item of itemsToCheck) {
            const batches = batchesByIndentItemId[item.indentItemId] || item.batches || [];
            for (const batch of batches) {
                const expDateObj = parseDateOnly(batch?.expDate);
                if (expDateObj && expDateObj.getTime() <= receiptDateObj.getTime()) {
                    const itemLabel = item.itemCode
                        ? `${item.itemCode} - ${item.itemName || ''}`.trim()
                        : (item.itemName || 'Selected item');
                    expiredErrors.push(`${itemLabel} (Batch: ${batch.batchNo || '-'}, Expiry Date: ${batch.expDate})`);
                }
            }
        }

        if (expiredErrors.length === 0) return null;
        return `${expiredErrors.length > 1 ? 'Items' : 'Item'}: ${expiredErrors.join('; ')} | Receipt Date: ${receiptDateStr}. Please select a correct receipt date that is before the item's expiry date and try again.`;
    };

    const handleCompleteReceipt = async () => {
        if (completing) return;

        const expiredMsg = getExpiredBatchesErrorMessage(
            details?.items || [],
            loadedBatches,
            details?.header?.facReceiptDate
        );
        if (expiredMsg) {
            toast.error(expiredMsg, { duration: 7000 });
            return;
        }

        setCompleting(true);
        const toastId = toast.loading('Completing receipt...');
        try {
            const res = await completeReceipt(receiptId);
            if (res.success) {
                toast.success('Receipt completed successfully!', { id: toastId });
                fetchReceiptDetails(receiptId); // Reload to show updated status
            } else {
                toast.error(res.message || 'Failed to complete receipt.', { id: toastId });
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Error completing receipt.', { id: toastId, duration: 7000 });
        } finally {
            setCompleting(false);
        }
    };

    const handleDeleteReceipt = async () => {
        if (!window.confirm(`Are you sure you want to delete this incomplete receipt (${details?.header?.facReceiptNo || receiptId})? This will allow you to re-create the receipt.`)) {
            return;
        }
        const toastId = toast.loading('Deleting receipt...');
        try {
            const res = await deleteWarehouseReceipt(receiptId);
            if (res.success) {
                toast.success('Receipt deleted successfully!', { id: toastId });
                navigate('/indent/warehouse-receipts');
            } else {
                toast.error(res.message || 'Failed to delete receipt', { id: toastId });
            }
        } catch (error) {
            console.error('Error deleting receipt:', error);
            toast.error(error?.response?.data?.message || 'Failed to delete receipt', { id: toastId });
        }
    };

    const toggleRow = async (indentItemId) => {
        const willExpand = !expandedRows[indentItemId];
        setExpandedRows(prev => ({ ...prev, [indentItemId]: !prev[indentItemId] }));

        // Lazy-load batches on first expand if not already cached
        if (willExpand && !loadedBatches[indentItemId]) {
            try {
                const toastId = toast.loading('Loading batches...');
                const res = await getReceiptBatches(indentItemId);
                if (res.success) {
                    setLoadedBatches(prev => ({ ...prev, [indentItemId]: res.data }));
                    toast.dismiss(toastId);
                } else {
                    toast.error('Failed to load batches.', { id: toastId });
                }
            } catch (err) {
                toast.error('Failed to load batches.');
            }
        }
    };

    const handleInputChange = (indentItemId, field, value) => {
        setItemInputs(prev => ({
            ...prev,
            [indentItemId]: { ...prev[indentItemId], [field]: value }
        }));
    };

    const handleReceiptQtyChange = (item, rawValue) => {
        if (rawValue === '') {
            handleInputChange(item.indentItemId, 'receiptQty', '');
            return;
        }
        const maxQty = Number(item.whIssueQty || 0);
        const numericVal = Number(rawValue);
        if (!Number.isFinite(numericVal)) return;

        if (numericVal < 0) {
            toast.error('Receipt Qty cannot be less than 0.');
            handleInputChange(item.indentItemId, 'receiptQty', 0);
            return;
        }
        if (numericVal > maxQty) {
            toast.error(`Receipt Qty cannot be greater than Warehouse Issue Quantity (${maxQty}).`);
            handleInputChange(item.indentItemId, 'receiptQty', maxQty);
            return;
        }
        handleInputChange(item.indentItemId, 'receiptQty', rawValue);
    };

    const handleSaveAll = async () => {
        if (savingAll || completing) return;
        const allItems = details?.items || [];

        // Only consider items where user selected a Stock Location
        const itemsWithLocation = allItems.filter((item) => {
            const loc = itemInputs[item.indentItemId]?.stockLocation;
            return loc !== undefined && loc !== null && String(loc).trim() !== '';
        });

        if (itemsWithLocation.length === 0) {
            toast.error('Please select a Stock Location for at least one item.');
            return;
        }

        // Validate Receipt Qty <= Warehouse Issue Quantity for all selected items
        for (const item of itemsWithLocation) {
            const inputs = itemInputs[item.indentItemId];
            const rawQty = inputs?.receiptQty;
            const maxQty = Number(item.whIssueQty || 0);
            if (rawQty === '' || rawQty === undefined || rawQty === null || !Number.isFinite(Number(rawQty))) {
                toast.error(`Please enter a valid Receipt Qty for ${item.itemCode || item.itemName}.`);
                return;
            }
            const qtyNum = Number(rawQty);
            if (qtyNum < 0) {
                toast.error(`Receipt Qty for ${item.itemCode || item.itemName} cannot be negative.`);
                return;
            }
            if (qtyNum > maxQty) {
                toast.error(`Receipt Qty for ${item.itemCode || item.itemName} cannot be greater than Warehouse Issue Quantity (${maxQty}).`);
                return;
            }
        }

        // Save items that are unsaved or have modified qty / stock location
        const itemsToSave = itemsWithLocation.filter((item) => {
            const inputs = itemInputs[item.indentItemId];
            const isAlreadySaved = Boolean(item.facReceiptItemId && item.stockLocationName && item.stockLocationName !== '-');
            if (!isAlreadySaved) return true;
            const locChanged = String(inputs.stockLocation) !== String(item.stockLocation || '');
            const qtyChanged = Number(inputs.receiptQty) !== Number(item.receiptQty);
            return locChanged || qtyChanged;
        });

        if (itemsToSave.length === 0) {
            toast.success('All items with selected Stock Location are already saved.');
            return;
        }

        setSavingAll(true);
        const toastId = toast.loading(`Validating & saving ${itemsToSave.length} item(s)...`);
        try {
            const batchesByIndentItemId = {};
            const payloadItems = await Promise.all(
                itemsToSave.map(async (item) => {
                    const inputs = itemInputs[item.indentItemId];
                    let batchesToSave = loadedBatches[item.indentItemId];
                    if (!batchesToSave) {
                        try {
                            const bRes = await getReceiptBatches(item.indentItemId);
                            batchesToSave = bRes.success ? bRes.data : [];
                        } catch {
                            batchesToSave = [];
                        }
                    }
                    batchesByIndentItemId[item.indentItemId] = batchesToSave || [];

                    return {
                        facReceiptItemId: item.facReceiptItemId || null,
                        indentItemId: item.indentItemId,
                        itemId: item.itemId,
                        receiptQty: Number(inputs.receiptQty),
                        stockLocation: Number(inputs.stockLocation),
                        batches: batchesToSave || []
                    };
                })
            );

            const expiredMsg = getExpiredBatchesErrorMessage(
                itemsToSave,
                batchesByIndentItemId,
                details?.header?.facReceiptDate
            );
            if (expiredMsg) {
                toast.error(expiredMsg, { id: toastId, duration: 7000 });
                return;
            }

            const res = await saveReceiptItemsBulk(receiptId, payloadItems);
            if (res.success) {
                toast.success(res.message || `${payloadItems.length} item(s) saved successfully!`, { id: toastId });
                setLoadedBatches((prev) => {
                    const copy = { ...prev };
                    itemsToSave.forEach((it) => {
                        delete copy[it.indentItemId];
                    });
                    return copy;
                });
                fetchReceiptDetails(receiptId);
            } else {
                toast.error(res.message || 'Failed to save items.', { id: toastId });
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to save items.', { id: toastId });
        } finally {
            setSavingAll(false);
        }
    };

    // ── Loading / Error states ─────────────────────────────────────────────────
    if (loading) {
        return (
            <div className="flex flex-col justify-center items-center h-full py-32">
                <ArrowPathIcon className="w-10 h-10 text-emerald-500 animate-spin mb-4" />
                <span className="text-slate-500 font-medium text-lg">Loading Receipt Details...</span>
            </div>
        );
    }

    if (!details || !details.header) {
        return (
            <div className="flex flex-col justify-center items-center h-full py-32">
                <DocumentTextIcon className="w-16 h-16 text-slate-300 mb-4" />
                <span className="text-slate-500 font-medium text-lg">Receipt not found or unavailable.</span>
                <button
                    onClick={() => navigate('/indent/warehouse-receipts')}
                    className="mt-6 flex items-center gap-2 text-sm font-semibold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 px-4 py-2 rounded-lg transition-colors border border-emerald-200"
                >
                    <ArrowLeftIcon className="w-4 h-4" />
                    Back to Receipts
                </button>
            </div>
        );
    }

    const { header, items } = details;
    const isItemSaved = (item) => Boolean(item.facReceiptItemId && item.stockLocationName && item.stockLocationName !== '-');
    const pendingItems = items.filter((item) => !isItemSaved(item));
    const savedItems = items.filter(isItemSaved);
    const savedItemsCount = savedItems.length;
    const pendingItemsCount = pendingItems.length;
    const allItemsSaved = items.length > 0 && pendingItemsCount === 0;
    const displayedItems = itemFilter === 'saved'
        ? savedItems
        : itemFilter === 'pending'
            ? pendingItems
            : [...pendingItems, ...savedItems];

    return (
    <div className="flex flex-col h-screen bg-slate-50 font-sans">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <main className="flex-1 overflow-y-auto p-4 sm:p-6">
            <div className="p-6 space-y-6 max-w-7xl mx-auto bg-slate-50 min-h-screen">

            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden">
                <div className="absolute inset-0 bg-white/10 backdrop-blur-sm" />
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                        <button
                            onClick={() => navigate('/indent/warehouse-receipts')}
                            className="mt-1 p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors focus:outline-none"
                            title="Back to Receipts"
                        >
                            <ArrowLeftIcon className="w-6 h-6" />
                        </button>
                        <div>
                            <h1 className="text-3xl font-extrabold tracking-tight">Receipt Details</h1>
                            <div className="mt-2 text-emerald-50 font-medium flex flex-wrap gap-x-6 gap-y-2 text-sm">
                                <span className="bg-black/20 px-3 py-1 rounded-lg backdrop-blur-md">
                                    Fin. Year: <span className="font-bold text-white">{header.accYear}</span>
                                </span>
                                <span className={`px-3 py-1 rounded-lg backdrop-blur-md ${header.status === 'C' ? 'bg-emerald-900/40 text-emerald-100' : 'bg-amber-500/30 text-amber-100'}`}>
                                    Status: <span className="font-bold text-white">{header.status === 'C' ? 'Completed' : 'Incomplete'}</span>
                                </span>
                                {header.sourceName && (
                                    <span className="bg-black/20 px-3 py-1 rounded-lg backdrop-blur-md">
                                        Source: <span className="font-bold text-white">{header.sourceName}</span>
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {header.status !== 'C' && (
                        <div className="flex flex-wrap items-center gap-3 self-start sm:self-center">
                            <button
                                onClick={handleCompleteReceipt}
                                disabled={completing || !allItemsSaved}
                                className="flex items-center gap-1.5 px-4 py-2 bg-white text-emerald-700 hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all focus:outline-none"
                                title={allItemsSaved ? 'Complete this receipt' : 'Save stock location for all items first'}
                            >
                                {completing ? (
                                    <ArrowPathIcon className="w-4 h-4 animate-spin" />
                                ) : (
                                    <CheckCircleIcon className="w-4 h-4" />
                                )}
                                <span>{completing ? 'Completing...' : 'Complete Receipt'}</span>
                            </button>
                            <button
                                onClick={handleDeleteReceipt}
                                disabled={completing}
                                className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all focus:outline-none"
                                title="Delete this incomplete receipt"
                            >
                                <TrashIcon className="w-4 h-4" />
                                <span>Delete Receipt</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Indent Information</h3>
                    <div className="space-y-3">
                        <div className="flex justify-between">
                            <span className="text-slate-500 text-sm">Warehouse:</span>
                            <span className="text-slate-900 text-sm font-semibold">{header.warehouseName}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500 text-sm">Indent No:</span>
                            <span className="text-slate-900 text-sm font-semibold">{header.indentNo}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500 text-sm">Indent Date:</span>
                            <span className="text-slate-900 text-sm font-semibold">{header.indentDate}</span>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Receipt Information</h3>
                    <div className="space-y-3">
                        <div className="flex justify-between">
                            <span className="text-slate-500 text-sm">Receipt No:</span>
                            <span className="text-slate-900 text-sm font-semibold">{header.facReceiptNo}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500 text-sm">Receipt Date:</span>
                            <span className="text-slate-900 text-sm font-semibold">{header.facReceiptDate}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500 text-sm">Remarks:</span>
                            <span className="text-slate-900 text-sm font-medium">{header.remarks || '-'}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Items Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50 flex flex-wrap justify-between items-center gap-3">
                    <h3 className="text-lg font-bold text-slate-800">Received Items</h3>
                    <div className="flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() => setItemFilter('all')}
                            className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                                itemFilter === 'all'
                                    ? 'bg-slate-800 text-white border-slate-800'
                                    : 'text-emerald-600 bg-emerald-50 border-emerald-200 hover:bg-emerald-100'
                            }`}
                            title="Show all items"
                        >
                            Total Items: {items.length}
                        </button>
                        <button
                            type="button"
                            onClick={() => setItemFilter((prev) => (prev === 'saved' ? 'all' : 'saved'))}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all focus:outline-none ${
                                itemFilter === 'saved'
                                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                                    : 'bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-50'
                            }`}
                        >
                            <span>Saved ({savedItemsCount})</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setItemFilter((prev) => (prev === 'pending' ? 'all' : 'pending'))}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all focus:outline-none ${
                                itemFilter === 'pending'
                                    ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                                    : 'bg-white text-amber-700 border-amber-300 hover:bg-amber-50'
                            }`}
                        >
                            <span>Pending ({pendingItemsCount})</span>
                        </button>
                        {header.status !== 'C' && items.length > 0 && (
                            <button
                                type="button"
                                onClick={handleSaveAll}
                                disabled={savingAll || completing}
                                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-sm transition-all focus:outline-none"
                                title="Save all items where Stock Location is selected"
                            >
                                {savingAll && <ArrowPathIcon className="w-4 h-4 animate-spin" />}
                                <span>{savingAll ? 'Saving...' : 'Save All'}</span>
                            </button>
                        )}
                    </div>
                </div>
                <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-260px)]">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="sticky top-0 z-10 shadow-xs bg-slate-900 text-white">
                            <tr>
                                <th scope="col" className="px-4 py-3.5 text-left text-xs font-semibold tracking-wider">Sl. No.</th>
                                <th scope="col" className="px-4 py-3.5 text-left text-xs font-semibold tracking-wider">Item code &amp; description</th>
                                <th scope="col" className="px-4 py-3.5 text-right text-xs font-semibold tracking-wider">Indent Qty<br/>(in Nos)</th>
                                <th scope="col" className="px-4 py-3.5 text-right text-xs font-semibold tracking-wider">Warehouse Issue<br/>Quantity (in Nos)</th>
                                <th scope="col" className="px-4 py-3.5 text-center text-xs font-semibold tracking-wider">Receipt Qty<br/>(in Nos)</th>
                                <th scope="col" className="px-4 py-3.5 text-left text-xs font-semibold tracking-wider">Stock Location</th>
                                <th scope="col" className="px-4 py-3.5 text-center text-xs font-semibold tracking-wider">Batches</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 bg-white">
                            {displayedItems.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="px-4 py-8 text-center text-sm text-slate-500">
                                        {itemFilter === 'saved'
                                            ? 'No saved items yet.'
                                            : itemFilter === 'pending'
                                                ? 'No pending items remaining.'
                                                : 'No items found in this receipt.'}
                                    </td>
                                </tr>
                            ) : (
                                displayedItems.map((item, index) => {
                                    const batches = loadedBatches[item.indentItemId] || [];
                                    const isSaved = isItemSaved(item);

                                    return (
                                        <React.Fragment key={item.indentItemId || index}>
                                            <tr className={`transition-colors hover:bg-slate-50 ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}>
                                                <td className="whitespace-nowrap px-4 py-4 text-sm font-medium text-slate-900 text-center">{index + 1}</td>
                                                <td className="px-4 py-4">
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-bold text-indigo-700">{item.itemCode} - {item.itemName}</span>
                                                        <span className="text-xs text-slate-600 mt-1">Strength: <span className="text-blue-600">{item.strength || '-'}</span></span>
                                                        <span className="text-xs text-slate-600">SKU: <span className="text-blue-600">{item.sku || '-'}</span></span>
                                                        <span className="text-xs text-slate-600">Type: <span className="text-blue-600">{item.itemType || '-'}</span></span>
                                                        <span className="text-xs text-slate-600">Pack Qty: <span className="text-blue-600">{item.packQty || '1'}</span></span>
                                                        <span className="text-xs text-slate-600">EDL Type: <span className="text-blue-600">{item.edlType || 'EDL'}</span></span>
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-900 text-right">{item.indentQty}</td>
                                                <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-900 text-right">{item.whIssueQty}</td>

                                                {/* Receipt Qty — editable <= whIssueQty while incomplete */}
                                                <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-900 text-right">
                                                    {header.status === 'C' ? (
                                                        <span>{item.receiptQty}</span>
                                                    ) : (
                                                        <input
                                                            type="number"
                                                            min={0}
                                                            max={Number(item.whIssueQty || 0)}
                                                            value={itemInputs[item.indentItemId]?.receiptQty ?? ''}
                                                            onChange={(e) => handleReceiptQtyChange(item, e.target.value)}
                                                            className="w-24 px-2 py-1 border border-slate-300 rounded text-sm text-right font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
                                                        />
                                                    )}
                                                </td>

                                                {/* Stock Location — editable dropdown while incomplete, badge when completed */}
                                                <td className="whitespace-nowrap px-4 py-4 text-sm">
                                                    {header.status === 'C' ? (
                                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"></span>
                                                            {item.stockLocationName}
                                                        </span>
                                                    ) : (
                                                        <div className="flex items-center gap-2">
                                                            <select
                                                                className="w-40 px-2 py-1 border border-slate-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
                                                                value={itemInputs[item.indentItemId]?.stockLocation ?? ''}
                                                                onChange={(e) => handleInputChange(item.indentItemId, 'stockLocation', e.target.value)}
                                                            >
                                                                <option value="">-- Select Rack --</option>
                                                                {locations.map(loc => (
                                                                    <option key={loc.id} value={loc.id}>{loc.name}</option>
                                                                ))}
                                                            </select>
                                                            {isSaved && (
                                                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                                    Saved
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}
                                                </td>

                                                {/* SHOW/HIDE BATCHES */}
                                                <td className="whitespace-nowrap px-4 py-4 text-sm text-center">
                                                    <button
                                                        onClick={() => toggleRow(item.indentItemId)}
                                                        className="p-1 text-slate-500 hover:text-slate-700 transition-colors rounded hover:bg-slate-200 focus:outline-none font-bold text-xs underline"
                                                    >
                                                        {expandedRows[item.indentItemId] ? 'HIDE BATCHES' : 'SHOW BATCHES'}
                                                    </button>
                                                </td>
                                            </tr>

                                            {/* Expandable Batch Details */}
                                            {expandedRows[item.indentItemId] && (
                                                <tr>
                                                    <td colSpan="7" className="px-0 py-0 bg-slate-50 border-b border-slate-200">
                                                        <div className="px-8 py-5 bg-slate-100/50 border-t border-slate-200/60">
                                                            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Batches</h4>
                                                            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                                                                <table className="min-w-full divide-y divide-slate-200">
                                                                    <thead className="sticky top-0 z-10 shadow-xs bg-slate-800 text-slate-100">
                                                                        <tr>
                                                                            <th scope="col" className="px-4 py-2.5 text-left text-xs font-semibold">Sl. No.</th>
                                                                            <th scope="col" className="px-4 py-2.5 text-left text-xs font-semibold">Batch No.</th>
                                                                            <th scope="col" className="px-4 py-2.5 text-left text-xs font-semibold">Mfg date</th>
                                                                            <th scope="col" className="px-4 py-2.5 text-left text-xs font-semibold">Exp Date</th>
                                                                            <th scope="col" className="px-4 py-2.5 text-left text-xs font-semibold">Stock Location</th>
                                                                            <th scope="col" className="px-4 py-2.5 text-right text-xs font-semibold">Quantity (in Nos)</th>
                                                                        </tr>
                                                                    </thead>
                                                                    <tbody className="divide-y divide-slate-100">
                                                                        {batches.length > 0 ? (
                                                                            batches.map((batch, bIndex) => {
                                                                                // Show saved location from DB; if not set yet, preview from dropdown
                                                                                let displayLocation = batch.locationno && batch.locationno !== '-' ? batch.locationno : null;
                                                                                if (!displayLocation) {
                                                                                    const selId = (itemInputs[item.indentItemId] || {}).stockLocation;
                                                                                    if (selId) {
                                                                                        const loc = locations.find(l => l.id.toString() === selId.toString());
                                                                                        if (loc) displayLocation = loc.name;
                                                                                    }
                                                                                }
                                                                                return (
                                                                                    <tr key={bIndex} className="hover:bg-slate-50 transition-colors">
                                                                                        <td className="whitespace-nowrap px-4 py-2.5 text-sm font-medium text-slate-900">{bIndex + 1}</td>
                                                                                        <td className="whitespace-nowrap px-4 py-2.5 text-sm font-bold text-slate-900">{batch.batchNo}</td>
                                                                                        <td className="whitespace-nowrap px-4 py-2.5 text-sm text-slate-600">{batch.mfgDate}</td>
                                                                                        <td className="whitespace-nowrap px-4 py-2.5 text-sm text-slate-600">{batch.expDate}</td>
                                                                                        <td className="whitespace-nowrap px-4 py-2.5 text-sm text-slate-600 text-center">
                                                                                            {displayLocation || '-'}
                                                                                        </td>
                                                                                        <td className="whitespace-nowrap px-4 py-2.5 text-sm font-semibold text-slate-900 text-right">{batch.issueQty}</td>
                                                                                    </tr>
                                                                                );
                                                                            })
                                                                        ) : (
                                                                            <tr>
                                                                                <td colSpan="6" className="px-4 py-4 text-center text-sm text-slate-500 italic">No batches recorded.</td>
                                                                            </tr>
                                                                        )}
                                                                    </tbody>
                                                                </table>
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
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
