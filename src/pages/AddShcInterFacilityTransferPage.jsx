import Header from '../components/layout/Header';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../api/axios';
import {
  TrashIcon,
  PencilSquareIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline';

const getTodayIso = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatDateDDMMYYYY = (dStr) => {
  if (!dStr) return '—';
  const trimmed = String(dStr).trim();
  if (/^\d{2}-\d{2}-\d{4}$/.test(trimmed)) return trimmed;
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    const [y, m, d] = trimmed.substring(0, 10).split('-');
    return `${d}-${m}-${y}`;
  }
  return trimmed;
};

export default function AddShcInterFacilityTransferPage() {
  const navigate = useNavigate();
  const { nocId: routeNocId, issueId: routeIssueId } = useParams();
  const [searchParams] = useSearchParams();

  // Either coming from /add/:nocId OR /edit/:issueId?nocId=...
  const nocId = routeNocId || searchParams.get('nocId');
  const issueId = routeIssueId;

  const user = useSelector((s) => s.auth.user);
  const facilityId = user?.facilityId;
  const todayIso = getTodayIso();

  // Header Data
  const [headerInfo, setHeaderInfo] = useState(null);
  const [issueHeader, setIssueHeader] = useState(null);

  // Form Data (Editable Header)
  const [issueNo, setIssueNo] = useState('Auto generated');
  const [issueDate, setIssueDate] = useState(todayIso);
  const [requestBy, setRequestBy] = useState('');
  const [issueEdl, setIssueEdl] = useState(1);
  const [headerSaved, setHeaderSaved] = useState(false);
  const [activeIssueId, setActiveIssueId] = useState(issueId || null);
  const [savingHeader, setSavingHeader] = useState(false);

  // Items Data
  const [items, setItems] = useState([]);
  const [qtyInputs, setQtyInputs] = useState({});
  const [savingItemId, setSavingItemId] = useState(null);
  const [deletingItemId, setDeletingItemId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [deletingWhole, setDeletingWhole] = useState(false);

  // Message state (lblMsg)
  const [statusMsg, setStatusMsg] = useState({ text: '', type: '' });

  useEffect(() => {
    if (facilityId && nocId) {
      loadHeaderInfo();
    }
  }, [facilityId, nocId]);

  useEffect(() => {
    if (facilityId && nocId) {
      loadItems(activeIssueId);
    }
  }, [facilityId, nocId, activeIssueId]);

  const loadHeaderInfo = async () => {
    try {
      const res = await api.get(`/shc-inter-facility-transfers/${nocId}/header`);
      if (res.data.success) {
        setHeaderInfo(res.data.data.indent);
        const ih = res.data.data.issueHeader;
        if (ih) {
          setIssueHeader(ih);
          setIssueNo(ih.issueNo || 'Auto generated');
          setIssueDate(ih.issueDate ? String(ih.issueDate).substring(0, 10) : todayIso);
          setRequestBy(ih.requestBy || '');
          setIssueEdl(ih.issueEdl ?? 1);
          setHeaderSaved(true);
          setActiveIssueId(ih.issueId);
        } else {
          setIssueNo('Auto generated');
          setIssueDate(todayIso);
          setRequestBy('');
          setIssueEdl(1);
          setHeaderSaved(false);
        }
      }
    } catch (e) {
      console.error('Failed to load header:', e);
      setStatusMsg({ text: 'Failed to load indent details', type: 'error' });
    }
  };

  const loadItems = async (currentIssueId) => {
    setLoading(true);
    try {
      const issueParam = currentIssueId ? `?issueId=${currentIssueId}` : '';
      const res = await api.get(`/shc-inter-facility-transfers/${nocId}/items${issueParam}`);
      if (res.data.success) {
        const list = res.data.data || [];
        setItems(list);
        const nextInputs = {};
        for (const it of list) {
          nextInputs[it.ItemID] = it.IssueQty != null ? String(it.IssueQty) : '0';
        }
        setQtyInputs(nextInputs);
      }
    } catch (e) {
      console.error('Failed to load items:', e);
      setStatusMsg({ text: 'Failed to load items', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateHeader = async () => {
    setStatusMsg({ text: '', type: '' });
    if (!issueDate) {
      setStatusMsg({ text: 'Issue date is required.', type: 'error' });
      return;
    }
    if (issueDate > todayIso) {
      setStatusMsg({ text: 'Issue date cannot be greater than today.', type: 'error' });
      return;
    }
    if (!requestBy.trim()) {
      setStatusMsg({ text: 'Remarks is required.', type: 'error' });
      return;
    }
    if (!headerInfo?.facilityid) {
      setStatusMsg({ text: 'To Facility is required.', type: 'error' });
      return;
    }

    setSavingHeader(true);
    try {
      const res = await api.post(`/shc-inter-facility-transfers/${nocId}/issues`, {
        issueId: activeIssueId || 0,
        issueNo,
        issueDate,
        requestBy: requestBy.trim(),
        toFacilityId: headerInfo.facilityid
      });
      if (res.data.success) {
        const savedId = res.data.data.issueId;
        const savedNo = res.data.data.issueNo;
        setIssueNo(savedNo);
        setActiveIssueId(savedId);
        setIssueHeader({
          issueId: savedId,
          issueNo: savedNo,
          issueDate,
          requestBy: requestBy.trim(),
          issueEdl: 1
        });
        setHeaderSaved(true);
        setStatusMsg({ text: 'Updated Successfully', type: 'success' });
        await loadItems(savedId);
      }
    } catch (e) {
      console.error('Failed to save header:', e);
      setStatusMsg({ text: e.response?.data?.message || 'Failed to save header details', type: 'error' });
    } finally {
      setSavingHeader(false);
    }
  };

  const handleCancelHeader = () => {
    if (activeIssueId && issueHeader) {
      setIssueNo(issueHeader.issueNo || 'Auto generated');
      setIssueDate(issueHeader.issueDate ? String(issueHeader.issueDate).substring(0, 10) : todayIso);
      setRequestBy(issueHeader.requestBy || '');
      setHeaderSaved(true);
      setStatusMsg({ text: '', type: '' });
    }
  };

  const handleAddItem = async (item) => {
    setStatusMsg({ text: '', type: '' });
    if (!activeIssueId) {
      setStatusMsg({ text: 'Please save header information first.', type: 'error' });
      return;
    }

    const rawQty = qtyInputs[item.ItemID] ?? '0';
    const qtyNum = Number(rawQty);
    if (!rawQty || isNaN(qtyNum) || qtyNum <= 0) {
      setStatusMsg({ text: 'Please enter a valid Issue Quantity greater than 0.', type: 'error' });
      return;
    }
    if (qtyNum > Number(item.CurStock || 0)) {
      setStatusMsg({ text: 'Allotted Stock should not be Greater Than Current Stock.', type: 'error' });
      return;
    }

    setSavingItemId(item.ItemID);
    try {
      const res = await api.post(`/shc-inter-facility-transfers/issues/${activeIssueId}/items`, {
        issueItemId: item.IssueItemID || 0,
        itemId: item.ItemID,
        curStock: Number(item.CurStock || 0),
        allotted: Number(item.requestedqty || 0),
        issueQty: qtyNum
      });

      if (res.data.success) {
        setStatusMsg({ text: 'Added Successfully', type: 'success' });
        await loadItems(activeIssueId);
      }
    } catch (e) {
      console.error('Failed to save item:', e);
      setStatusMsg({ text: e.response?.data?.message || 'Failed to save item', type: 'error' });
    } finally {
      setSavingItemId(null);
    }
  };

  const handleDeleteItem = async (item) => {
    if (!item.IssueItemID) return;
    if (!window.confirm('Are you sure, you want to delete?')) return;

    setStatusMsg({ text: '', type: '' });
    setDeletingItemId(item.IssueItemID);
    try {
      const res = await api.delete(`/shc-inter-facility-transfers/issues/items/${item.IssueItemID}`);
      if (res.data.success) {
        setStatusMsg({ text: 'Deleted successfully', type: 'success' });
        await loadItems(activeIssueId);
      }
    } catch (e) {
      console.error('Failed to delete item:', e);
      setStatusMsg({ text: 'Delete not allowed, references found', type: 'error' });
    } finally {
      setDeletingItemId(null);
    }
  };

  const handleCompleteIssue = async () => {
    setStatusMsg({ text: '', type: '' });
    if (!activeIssueId) {
      setStatusMsg({ text: 'Please save header information first.', type: 'error' });
      return;
    }
    const issuedItems = items.filter((i) => i.IssueItemID && Number(i.IssueQty) > 0);
    if (issuedItems.length === 0) {
      setStatusMsg({ text: 'Add atleast one item under items tab. Status cannot be changed.', type: 'error' });
      return;
    }

    setCompleting(true);
    try {
      const res = await api.post(`/shc-inter-facility-transfers/issues/${activeIssueId}/complete`);
      if (res.data.success) {
        alert('Status changed successfully');
        navigate('/inter-facility-shc-transfer');
      }
    } catch (e) {
      console.error('Failed to complete issue:', e);
      setStatusMsg({ text: e.response?.data?.message || 'Failed to complete issue', type: 'error' });
    } finally {
      setCompleting(false);
    }
  };

  const handleDeleteWholeIssue = async () => {
    if (!activeIssueId) return;
    if (!window.confirm('Are you sure to delete this whole indent?')) return;

    setStatusMsg({ text: '', type: '' });
    setDeletingWhole(true);
    try {
      const res = await api.delete(`/shc-inter-facility-transfers/issues/${activeIssueId}`);
      if (res.data.success) {
        alert('Deleted successfully');
        navigate('/inter-facility-shc-transfer');
      }
    } catch (e) {
      console.error('Failed to delete whole issue:', e);
      setStatusMsg({ text: e.response?.data?.message || 'Failed to delete issue', type: 'error' });
    } finally {
      setDeletingWhole(false);
    }
  };

  const handleSuggestList = () => {
    const issuedItems = items.filter((i) => i.IssueItemID && Number(i.IssueQty) > 0);
    if (issuedItems.length === 0) {
      setStatusMsg({ text: 'No allocated items to show in suggestion list.', type: 'error' });
      return;
    }
    window.print();
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden">
      <Header />
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Sidebar />

        <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative">
          <main className="flex-1 overflow-y-auto p-4 md:p-6">
            <div className="max-w-7xl mx-auto space-y-3">

              {/* Title & Back */}
              <div className="flex items-center justify-between bg-white border border-slate-300 px-4 py-2 rounded-sm shadow-2xs">
                <button
                  onClick={() => navigate('/inter-facility-shc-transfer')}
                  className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-900 hover:underline"
                >
                  <ArrowLeftIcon className="w-3.5 h-3.5" />
                  Back
                </button>
                <h1 className="text-sm font-bold text-slate-800">Inter Facility Transfer</h1>
                <div className="w-12" />
              </div>

              {statusMsg.text && (
                <div
                  className={`px-3 py-2 text-xs font-bold rounded-sm border ${
                    statusMsg.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-red-50 border-red-200 text-red-700'
                  }`}
                >
                  {statusMsg.text}
                </div>
              )}

              {/* Header Panels (pnlView1 + pnlEdit / pnlView) */}
              {headerInfo && (
                <div className="space-y-2">
                  {/* pnlView1: To Facility / Requested No / Requested Date */}
                  <div className="bg-[#f8fafc] border border-slate-300 rounded-sm px-4 py-2.5 text-xs">
                    <div className="max-w-2xl mx-auto space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-slate-600 w-28">To Facility:</span>
                        <span className="font-bold text-slate-900">{headerInfo.facilityname || '—'}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-8">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-600 w-28">Requested No:</span>
                          <span className="font-bold text-slate-900">{headerInfo.NOCNumber || '—'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-600">Requested Date:</span>
                          <span className="font-bold text-slate-900">{headerInfo.NOCDATE || '—'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* pnlEdit or pnlView */}
                  {!headerSaved ? (
                    <div className="bg-[#f8fafc] border border-slate-300 rounded-sm px-4 py-3 text-xs">
                      <div className="max-w-2xl mx-auto space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                          <div className="flex items-center gap-3">
                            <span className="text-slate-700 w-24">Issue No:</span>
                            <span className="font-bold text-slate-900">{issueNo}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-slate-700 w-24">Issue Date:</span>
                            <input
                              type="date"
                              value={issueDate}
                              max={todayIso}
                              onChange={(e) => setIssueDate(e.target.value)}
                              className="border border-slate-300 bg-white rounded-sm px-2 py-1 text-xs focus:outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <span className="text-slate-700 w-24 pt-1">Remarks:</span>
                          <textarea
                            rows={2}
                            value={requestBy}
                            onChange={(e) => setRequestBy(e.target.value)}
                            className="w-64 border border-slate-300 bg-white rounded-sm px-2 py-1 text-xs focus:outline-none focus:border-blue-500"
                            placeholder="Enter remarks..."
                          />
                        </div>

                        <div className="flex items-center justify-center gap-3 pt-1">
                          <button
                            onClick={handleUpdateHeader}
                            disabled={savingHeader}
                            className="px-4 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-sm border border-blue-700 disabled:opacity-60"
                          >
                            {savingHeader ? 'Updating...' : 'Update'}
                          </button>
                          {activeIssueId && (
                            <button
                              onClick={handleCancelHeader}
                              disabled={savingHeader}
                              className="px-4 py-1 bg-slate-500 hover:bg-slate-600 text-white font-bold text-xs rounded-sm"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-[#f8fafc] border border-slate-300 rounded-sm px-4 py-2.5 text-xs">
                      <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-8">
                            <div>
                              <span className="text-slate-600">Issue No: </span>
                              <span className="font-bold text-slate-900">{issueNo}</span>
                            </div>
                            <div>
                              <span className="text-slate-600">Issue Date: </span>
                              <span className="font-bold text-slate-900">{formatDateDDMMYYYY(issueDate)}</span>
                            </div>
                          </div>
                          <div>
                            <span className="text-slate-600">Issue Higher Category :- </span>
                            <span className="font-bold text-slate-900">
                              {Number(issueEdl) === 2 ? 'Yes' : 'No'}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => setHeaderSaved(false)}
                          title="Edit"
                          className="p-1.5 text-blue-700 hover:bg-blue-50 border border-blue-200 rounded-sm"
                        >
                          <PencilSquareIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Items Tab (Tabs.Enabled = headerSaved) */}
              <div className={!headerSaved ? 'opacity-50 pointer-events-none select-none' : ''}>
                <div className="inline-block bg-white border border-b-0 border-slate-300 rounded-t px-3 py-1 text-xs font-semibold text-slate-700 -mb-px relative z-10">
                  Items
                </div>
                <div className="bg-white border border-slate-300 p-2 shadow-2xs space-y-3">
                  <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-300px)]">
                    <table className="w-full text-[11px] text-left border-collapse border border-slate-400">
                      <thead className="sticky top-0 z-10">
                        <tr className="bg-[#1e40af] text-white font-bold">
                          <th className="px-2 py-2 border border-slate-400 text-center w-12">Sl. No.</th>
                          <th className="px-2 py-2 border border-slate-400 text-center w-24">Item code</th>
                          <th className="px-2 py-2 border border-slate-400 text-left">Item Name</th>
                          <th className="px-2 py-2 border border-slate-400 text-left w-24">Strength</th>
                          <th className="px-2 py-2 border border-slate-400 text-left w-20">Unit</th>
                          <th className="px-2 py-2 border border-slate-400 text-left w-44">Issue Info</th>
                          <th className="px-2 py-2 border border-slate-400 text-center w-24">Quantity</th>
                          <th className="px-2 py-2 border border-slate-400 text-center w-20">Actions</th>
                          <th className="px-2 py-2 border border-slate-400 text-center w-[34%]">Batches</th>
                        </tr>
                      </thead>
                      <tbody>
                        {loading ? (
                          <tr>
                            <td colSpan="9" className="px-4 py-8 text-center text-slate-500 border border-slate-400 bg-white">
                              Loading...
                            </td>
                          </tr>
                        ) : items.length === 0 ? (
                          <tr>
                            <td colSpan="9" className="px-4 py-8 text-center text-slate-500 border border-slate-400 bg-white">
                              No items found in this indent.
                            </td>
                          </tr>
                        ) : (
                          items.map((item, idx) => {
                            const isSaved = Boolean(item.IssueItemID);
                            const isBusySave = savingItemId === item.ItemID;
                            const isBusyDelete = deletingItemId === item.IssueItemID;
                            const batches = Array.isArray(item.batches) ? item.batches : [];

                            return (
                              <tr
                                key={item.ItemID}
                                className={`${idx % 2 === 0 ? 'bg-white' : 'bg-[#eef2ff]'} align-top`}
                              >
                                <td className="px-2 py-1.5 border border-slate-400 text-center">{idx + 1}</td>
                                <td className="px-2 py-1.5 border border-slate-400 text-center font-mono">{item.ItemCode}</td>
                                <td className="px-2 py-1.5 border border-slate-400 text-left font-medium text-slate-800">{item.ItemName}</td>
                                <td className="px-2 py-1.5 border border-slate-400 text-left">{item.Strength || '—'}</td>
                                <td className="px-2 py-1.5 border border-slate-400 text-left">{item.SKU || '—'}</td>
                                <td className="px-2 py-1.5 border border-slate-400 text-left">
                                  <table className="w-full text-[11px]">
                                    <tbody>
                                      <tr>
                                        <td className="pr-2 text-slate-600">Facility Stock:</td>
                                        <td className="font-bold text-slate-900">{item.CurStock ?? 0}</td>
                                      </tr>
                                      <tr>
                                        <td className="pr-2 text-slate-600">Requested Qty in No.:</td>
                                        <td className="font-bold text-slate-900">{item.requestedqty ?? 0}</td>
                                      </tr>
                                    </tbody>
                                  </table>
                                </td>
                                <td className="px-2 py-1.5 border border-slate-400 text-center">
                                  <input
                                    type="number"
                                    min="0"
                                    disabled={isSaved}
                                    value={isSaved ? (item.IssueQty ?? 0) : (qtyInputs[item.ItemID] ?? '0')}
                                    onChange={(e) =>
                                      setQtyInputs((prev) => ({ ...prev, [item.ItemID]: e.target.value }))
                                    }
                                    className="w-20 px-1.5 py-0.5 border border-slate-400 bg-white text-right text-xs rounded-sm focus:outline-none focus:border-blue-500 disabled:bg-slate-100 disabled:text-slate-800"
                                  />
                                </td>
                                <td className="px-2 py-1.5 border border-slate-400 text-center">
                                  {!isSaved ? (
                                    <button
                                      onClick={() => handleAddItem(item)}
                                      disabled={isBusySave}
                                      title="Add"
                                      className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 rounded-full w-5 h-5 text-white shadow-2xs disabled:opacity-50"
                                    >
                                      <span className="text-sm font-bold leading-none">{isBusySave ? '…' : '+'}</span>
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => handleDeleteItem(item)}
                                      disabled={isBusyDelete}
                                      title="Delete"
                                      className="p-1 text-red-600 hover:text-red-800 disabled:opacity-50"
                                    >
                                      <TrashIcon className="w-4 h-4" />
                                    </button>
                                  )}
                                </td>
                                <td className="p-1 border border-slate-400">
                                  {batches.length > 0 ? (
                                    <table className="w-full text-[10px] border-collapse border border-slate-400 bg-white">
                                      <thead>
                                        <tr className="bg-[#1e40af] text-white font-bold">
                                          <th className="px-1.5 py-1 border border-slate-400 text-center">Sl. No.</th>
                                          <th className="px-1.5 py-1 border border-slate-400 text-left">Batch No.</th>
                                          <th className="px-1.5 py-1 border border-slate-400 text-center">Mfg date</th>
                                          <th className="px-1.5 py-1 border border-slate-400 text-center">Exp Date</th>
                                          <th className="px-1.5 py-1 border border-slate-400 text-right">Quantity<br />(in No.s)</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {batches.map((b, bIdx) => (
                                          <tr key={bIdx} className="bg-white">
                                            <td className="px-1.5 py-0.5 border border-slate-400 text-center">{bIdx + 1}</td>
                                            <td className="px-1.5 py-0.5 border border-slate-400 text-left font-semibold">{b.BatchNo}</td>
                                            <td className="px-1.5 py-0.5 border border-slate-400 text-center">{formatDateDDMMYYYY(b.MfgDate)}</td>
                                            <td className="px-1.5 py-0.5 border border-slate-400 text-center">{formatDateDDMMYYYY(b.ExpDate)}</td>
                                            <td className="px-1.5 py-0.5 border border-slate-400 text-right font-semibold">{b.IssueQty ?? 0}</td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  ) : null}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Bottom Buttons (btnSuggest, btnComplete, btnDelete) */}
                  <div className="flex items-center justify-center gap-3 pt-2 bg-white">
                    <button
                      type="button"
                      onClick={handleSuggestList}
                      className="px-4 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-sm border border-blue-700"
                    >
                      Suggestion list
                    </button>
                    <button
                      type="button"
                      onClick={handleCompleteIssue}
                      disabled={completing}
                      className="px-4 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-sm border border-blue-700 disabled:opacity-60"
                    >
                      {completing ? 'Issuing...' : 'Issue'}
                    </button>
                    {activeIssueId && (
                      <button
                        type="button"
                        onClick={handleDeleteWholeIssue}
                        disabled={deletingWhole}
                        className="px-4 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-sm border border-blue-700 disabled:opacity-60"
                      >
                        {deletingWhole ? 'Deleting...' : 'Delete'}
                      </button>
                    )}
                  </div>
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
