import React, { useState, useEffect, useMemo } from 'react';
import Header from '../components/layout/Header';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import Swal from 'sweetalert2';
import {
    getIndentHeader,
    getIndentItems,
    approveItem,
    completeIndent,
    getWhReceiptAndDeliveryStatus
} from '../api/shcIndentItemApi';
import {
    ArrowLeftIcon,
    CheckCircleIcon,
    ArrowPathIcon,
    TruckIcon
} from '@heroicons/react/24/outline';

function extractFacilityIdFromRequestNo(nocNumber, fallbackFacilityId) {
    const prefix = String(nocNumber || '').split('/')[0].trim();
    if (/^\d+$/.test(prefix)) return prefix;
    return fallbackFacilityId ? String(fallbackFacilityId) : '';
}

function formatApiDate(value) {
    if (!value) return '-';
    const str = String(value).trim();
    const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/);
    if (isoMatch) {
        return `${isoMatch[3]}-${isoMatch[2]}-${isoMatch[1]}`;
    }
    return str;
}

function displayValue(value) {
    if (value === null || value === undefined || value === '') return '-';
    return String(value);
}

function isIncompleteReceiptStatus(rstatus) {
    const s = String(rstatus ?? '').trim().toUpperCase();
    return s === 'I' || s === 'IN';
}

function getDeliveryDateValue(delivery) {
    if (!delivery) return '';
    return String(
        delivery.dropdatetime || delivery.dropdatE1 || delivery.dropdate || ''
    ).trim();
}

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export default function ShcIndentItemsFAC() {
    const { nocId } = useParams();
    const navigate = useNavigate();

    const [header, setHeader] = useState(null);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Warehouse Receipt & Delivery Status (AAMAPIMR) state
    const [whFacilityId, setWhFacilityId] = useState('');
    const [receiptMasters, setReceiptMasters] = useState([]);
    const [deliveryStatuses, setDeliveryStatuses] = useState([]);
    const [loadingWhStatus, setLoadingWhStatus] = useState(false);
    const [whStatusError, setWhStatusError] = useState('');

    useEffect(() => {
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [nocId]);

    const mergedWhRows = useMemo(() => {
        const deliveryByIndent = new Map();
        deliveryStatuses.forEach((d) => {
            const key = String(d?.indentid ?? '').trim();
            if (!key) return;
            if (!deliveryByIndent.has(key)) {
                deliveryByIndent.set(key, []);
            }
            deliveryByIndent.get(key).push(d);
        });

        const rows = [];
        receiptMasters.forEach((master) => {
            if (!isIncompleteReceiptStatus(master?.rstatus)) return;
            const key = String(master?.indentid ?? '').trim();
            const matches = key ? deliveryByIndent.get(key) : null;
            if (matches && matches.length > 0) {
                matches.forEach((delivery) => {
                    rows.push({ master, delivery });
                });
            } else {
                rows.push({ master, delivery: null });
            }
        });
        return rows;
    }, [receiptMasters, deliveryStatuses]);

    const pendingDeliveryReceipts = useMemo(() => {
        return mergedWhRows.filter(
            ({ master, delivery }) =>
                isIncompleteReceiptStatus(master?.rstatus) &&
                Boolean(getDeliveryDateValue(delivery))
        );
    }, [mergedWhRows]);

    const showPendingReceiptAlert = (pendingList) => {
        const facilityName = escapeHtml(header?.FACILITYNAME || 'this facility');
        const listHtml = pendingList
            .map((item) => {
                const indentId = escapeHtml(item.indentId || '-');
                const whIssue = escapeHtml(item.whIssueNo || '-');
                const dropDt = escapeHtml(item.dropDateTime || '-');
                return `<li>Indent ID: <b>${indentId}</b> | WH Issue No: <b>${whIssue}</b> | Delivery Date: <b>${dropDt}</b></li>`;
            })
            .join('');

        Swal.fire({
            icon: 'warning',
            title: 'Cannot Complete Indent',
            html: `
                <div class="text-left text-xs space-y-2.5">
                    <p class="font-semibold text-red-700 leading-relaxed">
                        The warehouse has already delivered the items to Facility <b>${facilityName}</b>. Please receive the pending delivery first. After receiving the items, the new indent can be approved.
                    </p>
                    <p class="font-semibold text-red-700 leading-relaxed">
                        वेयरहाउस द्वारा Facility <b>${facilityName}</b> को सामान पहले ही भेज दिया गया है। कृपया पहले भेजे गए Indent की Pending Receipt पूरी करें। सामान प्राप्त करने के बाद ही नया Indent Approve किया जाएगा।
                    </p>
                    ${
                        listHtml
                            ? `<div class="p-2.5 bg-amber-50 border border-amber-200 rounded text-amber-900">
                                 <div class="font-bold mb-1">Pending Receipt Issue(s) (Status I/IN with Delivery Date):</div>
                                 <ul class="list-disc pl-5 space-y-0.5">${listHtml}</ul>
                               </div>`
                            : ''
                    }
                </div>
            `,
            confirmButtonColor: '#4f46e5'
        });
    };

    const fetchWhReceiptDelivery = async (facId) => {
        if (!facId) return;
        setLoadingWhStatus(true);
        setWhStatusError('');
        try {
            const res = await getWhReceiptAndDeliveryStatus(facId, 'I');
            if (res?.success) {
                setReceiptMasters(Array.isArray(res.receiptMasters) ? res.receiptMasters : []);
                setDeliveryStatuses(Array.isArray(res.deliveryStatuses) ? res.deliveryStatuses : []);
            } else {
                setReceiptMasters([]);
                setDeliveryStatuses([]);
                setWhStatusError(res?.message || 'Failed to fetch receipt & delivery status.');
            }
        } catch (error) {
            setReceiptMasters([]);
            setDeliveryStatuses([]);
            setWhStatusError(
                error?.response?.data?.message ||
                error?.message ||
                'Failed to fetch receipt & delivery status.'
            );
        } finally {
            setLoadingWhStatus(false);
        }
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const [headerRes, itemsRes] = await Promise.all([
                getIndentHeader(nocId),
                getIndentItems(nocId)
            ]);
            
            if (headerRes.success) {
                setHeader(headerRes.data);
                const reqFacilityId = extractFacilityIdFromRequestNo(
                    headerRes.data?.NOCNUMBER,
                    headerRes.data?.FACILITYID
                );
                setWhFacilityId(reqFacilityId);
                if (reqFacilityId) {
                    fetchWhReceiptDelivery(reqFacilityId);
                }
            }
            if (itemsRes.success) {
                setItems(itemsRes.data);
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Error fetching data');
        } finally {
            setLoading(false);
        }
    };

    const handleCheckboxChange = (index) => {
        const newItems = [...items];
        newItems[index].isChecked = !newItems[index].isChecked;
        setItems(newItems);
    };

    const handleQtyChange = (index, value) => {
        const newItems = [...items];
        newItems[index].APPROVEDQTY = value;
        setItems(newItems);
    };

    const handleApproveSelected = async () => {
        const selectedItems = items.filter(i => i.isChecked && i.APRSTATUS !== 'Yes');
        if (selectedItems.length === 0) {
            toast.error('Please select at least one item to approve.');
            return;
        }

        const toastId = toast.loading(`Approving ${selectedItems.length} items...`);
        try {
            await Promise.all(selectedItems.map(item => approveItem({
                sr: item.SR,
                nocId: nocId,
                itemId: item.ITEMID,
                approvedQty: item.APPROVEDQTY
            })));

            toast.success('Selected items approved successfully', { id: toastId });
            
            const newItems = items.map(item => {
                if (item.isChecked && item.APRSTATUS !== 'Yes') {
                    return { ...item, APRSTATUS: 'Yes', isChecked: false };
                }
                return item;
            });
            setItems(newItems);
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Error approving items', { id: toastId });
        }
    };

    const handleComplete = async () => {
        if (loadingWhStatus) {
            toast.error('Please wait while Warehouse Receipt & Delivery Status is loading.');
            return;
        }

        if (pendingDeliveryReceipts.length > 0) {
            showPendingReceiptAlert(
                pendingDeliveryReceipts.map(({ master, delivery }) => ({
                    indentId: master.indentid,
                    whIssueNo: master.whissueno || delivery?.issuevoucher,
                    dropDateTime: getDeliveryDateValue(delivery)
                }))
            );
            return;
        }

        if (!confirm('Are you sure you want to complete this indent approval?')) return;
        setSubmitting(true);
        try {
            const res = await completeIndent(nocId);
            if (res.success) {
                toast.success(res.message);
                navigate('/indent/shc-approval');
            } else {
                toast.error(res.message);
            }
        } catch (error) {
            const respData = error?.response?.data;
            if (respData?.code === 'PENDING_DELIVERY_RECEIPT') {
                showPendingReceiptAlert(
                    (respData.pendingIssues || []).map((p) => ({
                        indentId: p.indentId,
                        whIssueNo: p.issueVoucher,
                        dropDateTime: p.dropDateTime
                    }))
                );
            } else {
                toast.error(respData?.message || 'Error completing indent');
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-full items-center justify-center bg-gray-50 p-8">
                <div className="text-indigo-600 font-semibold text-lg">Loading Indent Details...</div>
            </div>
        );
    }

    if (!header) {
        return (
            <div className="flex h-full flex-col items-center justify-center bg-gray-50 p-8">
                <div className="text-red-500 font-semibold mb-4">Indent Not Found</div>
                <button onClick={() => navigate('/indent/shc-approval')} className="text-indigo-600 hover:underline">
                    &larr; Back to Approvals
                </button>
            </div>
        );
    }

    const isCompleted = header.STATUS === 'C' || header.ISPFACAPPROVAL === 'Y';

    return (
    <div className="flex flex-col h-screen bg-slate-50 font-sans">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <main className="flex-1 overflow-y-auto p-4 sm:p-6">
            <div className="p-6 bg-gray-50 min-h-screen">
            {/* Top Navigation & Actions */}
            <div className="mb-6 flex items-center justify-between">
                <button 
                    onClick={() => navigate('/indent/shc-approval')}
                    className="flex items-center text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
                >
                    <ArrowLeftIcon className="h-4 w-4 mr-1" />
                    Back to Indent Approvals
                </button>

                {!isCompleted && (
                    <button
                        onClick={handleComplete}
                        disabled={submitting}
                        className="flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 transition-colors"
                    >
                        <CheckCircleIcon className="h-5 w-5 mr-2" />
                        {submitting ? 'Completing...' : 'Complete Indent'}
                    </button>
                )}
            </div>

            <div className="bg-white p-6 rounded-t-2xl shadow-sm border border-gray-100 flex flex-col lg:flex-row justify-between items-start lg:items-center">
                <div>
                    <h1 className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 tracking-tight">AAM/SHC Indent Review & Approval</h1>
                    <p className="text-sm text-gray-500 mt-1 font-medium">Review and approve items for this indent</p>
                </div>
            </div>

            {/* Header Details Table */}
            <div className="bg-white border border-t-0 border-gray-300 shadow-sm mb-6">
                <table className="w-full text-sm text-left">
                    <tbody>
                        <tr className="border-b border-gray-200">
                            <th className="px-4 py-3 bg-gray-50 w-1/4 text-gray-700 font-semibold">AAM/SHC Name</th>
                            <td className="px-4 py-3 w-1/4 border-r border-gray-200">{header.FACILITYNAME}</td>
                            <th className="px-4 py-3 bg-gray-50 w-1/4 text-gray-700 font-semibold">District Name</th>
                            <td className="px-4 py-3 w-1/4">{header.DISTRICTNAME || '-'}</td>
                        </tr>
                        <tr className="border-b border-gray-200">
                            <th className="px-4 py-3 bg-gray-50 w-1/4 text-gray-700 font-semibold">Request No</th>
                            <td className="px-4 py-3 w-1/4 border-r border-gray-200 font-mono">{header.NOCNUMBER}</td>
                            <th className="px-4 py-3 bg-gray-50 w-1/4 text-gray-700 font-semibold">Requested Date</th>
                            <td className="px-4 py-3 w-1/4">{header.NOCDATE}</td>
                        </tr>
                        <tr>
                            <th className="px-4 py-3 bg-gray-50 w-1/4 text-gray-700 font-semibold">Program</th>
                            <td className="px-4 py-3 border-r border-gray-200" colSpan={3}>{header.PROGRAM || 'Regular supply'}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* Bulk Actions */}
            {!isCompleted && (
                <div className="flex justify-end mb-4">
                    <button
                        onClick={handleApproveSelected}
                        disabled={!items.some(i => i.isChecked)}
                        className={`px-4 py-2 text-sm font-semibold rounded-md shadow-sm transition-colors ${
                            items.some(i => i.isChecked)
                                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                                : 'bg-slate-300 text-slate-500 cursor-not-allowed'
                        }`}
                    >
                        Approve Selected
                    </button>
                </div>
            )}

            {/* Data Table */}
            <div className="bg-white border border-gray-300 shadow-sm overflow-x-auto rounded-md overflow-y-auto max-h-[calc(100vh-260px)]">
                    <table className="min-w-full text-sm text-left">
                        <thead className="sticky top-0 z-10 shadow-xs bg-slate-50 border-b border-slate-200">
                            <tr className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">
                                <th className="px-5 py-3.5 text-center w-20">Sl. No</th>
                                <th className="px-5 py-3.5">Item Code</th>
                                <th className="px-5 py-3.5">Item Name</th>
                                <th className="px-5 py-3.5">Strength</th>
                                <th className="px-5 py-3.5">Unit</th>
                                <th className="px-5 py-3.5">Item Type</th>
                                <th className="px-5 py-3.5 text-right">Requested Qty</th>
                                <th className="px-5 py-3.5 text-right">To be Approved Qty</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {items.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-5 py-8 text-center text-gray-500">No items found for this indent.</td>
                                </tr>
                            ) : (
                                items.map((item, index) => (
                                    <tr key={item.SR} className="hover:bg-slate-50/50 align-middle bg-white transition-colors">
                                        <td className="px-5 py-4 text-center font-bold text-slate-400">
                                            <div className="flex items-center justify-center gap-2">
                                                {item.APRSTATUS !== 'Yes' && !isCompleted && (
                                                    <input 
                                                        type="checkbox" 
                                                        checked={item.isChecked || false}
                                                        onChange={() => handleCheckboxChange(index)}
                                                        className="w-4 h-4 text-indigo-600 bg-white border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                                                    />
                                                )}
                                                <span>{index + 1}</span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-slate-800 font-semibold">{item.ITEMCODE}</td>
                                        <td className="px-5 py-4 text-slate-800 whitespace-normal min-w-[250px]">{item.ITEMNAME}</td>
                                        <td className="px-5 py-4 text-slate-800">{item.STRENGTH1 || '-'}</td>
                                        <td className="px-5 py-4 text-slate-800">{item.UNIT || '-'}</td>
                                        <td className="px-5 py-4 text-slate-800">{item.ITEMTYPE || '-'}</td>
                                        <td className="px-5 py-4 text-right text-slate-800 font-medium">{item.REQUESTEDQTY}</td>
                                        <td className="px-5 py-4 text-right">
                                            {isCompleted || item.APRSTATUS === 'Yes' ? (
                                                <span className="font-semibold text-gray-900">{item.APPROVEDQTY}</span>
                                            ) : (
                                                <input 
                                                    type="number" 
                                                    value={item.APPROVEDQTY}
                                                    onChange={(e) => handleQtyChange(index, e.target.value)}
                                                    disabled={!item.isChecked}
                                                    className={`w-24 px-2 py-1 text-right border rounded-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 ${
                                                        item.isChecked 
                                                            ? 'bg-white border-slate-300' 
                                                            : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
                                                    }`}
                                                    min="0"
                                                />
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

            {/* Warehouse Receipt & Delivery Status Section */}
            <div className="mt-6 bg-white border border-gray-300 shadow-sm rounded-md overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <TruckIcon className="h-5 w-5 text-indigo-600" />
                        <div>
                            <h2 className="text-sm font-bold text-slate-800">
                                Warehouse Receipt &amp; Delivery Status
                            </h2>
                            <p className="text-xs text-slate-500">
                                Facility ID: <span className="font-mono font-semibold text-slate-700">{whFacilityId || '-'}</span> | Status Filter: <span className="font-mono font-semibold text-slate-700">I</span>
                            </p>
                        </div>
                    </div>

                    {whFacilityId && (
                        <button
                            type="button"
                            onClick={() => fetchWhReceiptDelivery(whFacilityId)}
                            disabled={loadingWhStatus}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 disabled:opacity-50 transition-colors"
                        >
                            <ArrowPathIcon className={`h-3.5 w-3.5 ${loadingWhStatus ? 'animate-spin text-indigo-600' : ''}`} />
                            <span>{loadingWhStatus ? 'Loading...' : 'Refresh'}</span>
                        </button>
                    )}
                </div>

                <div className="p-4">
                    {loadingWhStatus ? (
                        <div className="py-8 flex items-center justify-center gap-2 text-xs font-semibold text-indigo-600">
                            <ArrowPathIcon className="h-5 w-5 animate-spin" />
                            <span>Fetching warehouse receipt and delivery status...</span>
                        </div>
                    ) : whStatusError ? (
                        <div className="p-3 rounded bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                            {whStatusError}
                        </div>
                    ) : (
                        <div className="overflow-x-auto border border-gray-200 rounded">
                            <table className="min-w-full text-xs text-left">
                                <thead className="bg-slate-100 border-b border-gray-200 text-[10px] uppercase font-bold text-slate-600">
                                    <tr>
                                        <th className="px-3 py-2 text-center">Sl. No</th>
                                       
                                      
                                        <th className="px-3 py-2"> Indent No</th>
                                        <th className="px-3 py-2">Indent Date</th>
                                        <th className="px-3 py-2 text-right">Items Req</th>
                                        <th className="px-3 py-2">WH Issue No</th>
                                        <th className="px-3 py-2">WH Issue Date</th>
                                        <th className="px-3 py-2 text-right">Items Issued</th>
                                        <th className="px-3 py-2">Receipt No</th>
                                        <th className="px-3 py-2">Receipt Date</th>
                                        <th className="px-3 py-2">R. Status</th>
                                        <th className="px-3 py-2">Delivery Status</th>
                                        <th className="px-3 py-2">Delivery Receipt Status</th>
                                        <th className="px-3 py-2">Drop Date &amp; Time</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {mergedWhRows.length === 0 ? (
                                        <tr>
                                            <td colSpan={18} className="px-4 py-6 text-center text-gray-500">
                                                No pending warehouse receipt records found for facility ID {whFacilityId || '-'}.
                                            </td>
                                        </tr>
                                    ) : (
                                        mergedWhRows.map(({ master, delivery }, idx) => (
                                            <tr
                                                key={`${master.indentid}-${master.facreceiptid}-${delivery?.voucherid || 'none'}-${idx}`}
                                                className="hover:bg-slate-50"
                                            >
                                                <td className="px-3 py-2 text-center font-semibold text-slate-500">{idx + 1}</td>
                                                
                                                <td className="px-3 py-2 font-mono whitespace-nowrap">
                                                    {displayValue(master.reqno || delivery?.indentno)}
                                                </td>
                                                <td className="px-3 py-2 whitespace-nowrap">
                                                    {master.reqdate
                                                        ? formatApiDate(master.reqdate)
                                                        : displayValue(delivery?.indendT_DDMMYY || delivery?.indendt)}
                                                </td>
                                                <td className="px-3 py-2 text-right">{displayValue(master.nositemsreq)}</td>
                                                <td className="px-3 py-2 font-mono whitespace-nowrap">
                                                    {displayValue(master.whissueno || delivery?.issuevoucher)}
                                                </td>
                                                <td className="px-3 py-2 whitespace-nowrap">
                                                    {master.whissuedt
                                                        ? formatApiDate(master.whissuedt)
                                                        : displayValue(delivery?.whissuedT_DDMMYY || delivery?.whissuevoucherdt)}
                                                </td>
                                                <td className="px-3 py-2 text-right">{displayValue(master.nositemsissued)}</td>
                                                <td className="px-3 py-2 font-mono whitespace-nowrap">{displayValue(master.facreceiptno)}</td>
                                                <td className="px-3 py-2 whitespace-nowrap">{formatApiDate(master.facreceiptdate)}</td>
                                                <td className="px-3 py-2">
                                                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                                                        master.rstatus === 'C'
                                                            ? 'bg-emerald-100 text-emerald-800'
                                                            : 'bg-amber-100 text-amber-800'
                                                    }`}>
                                                        {displayValue(master.rstatus)}
                                                    </span>
                                                </td>
                                                <td className="px-3 py-2 whitespace-nowrap">
                                                    {delivery?.deliverystatus ? (
                                                        <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-800">
                                                            {delivery.deliverystatus}
                                                        </span>
                                                    ) : '-'}
                                                </td>
                                                <td className="px-3 py-2 whitespace-nowrap">
                                                    {delivery?.deliveryreceiptstatus ? (
                                                        <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                                                            String(delivery.deliveryreceiptstatus).toLowerCase() === 'received'
                                                                ? 'bg-emerald-100 text-emerald-800'
                                                                : 'bg-amber-100 text-amber-800'
                                                        }`}>
                                                            {delivery.deliveryreceiptstatus}
                                                        </span>
                                                    ) : '-'}
                                                </td>
                                                <td className="px-3 py-2 whitespace-nowrap">
                                                    {displayValue(delivery?.dropdatetime || delivery?.dropdatE1 || delivery?.dropdate)}
                                                </td>
                                               
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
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
