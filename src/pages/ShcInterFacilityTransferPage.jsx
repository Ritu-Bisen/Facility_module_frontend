import { getDefaultFinYearId } from '../utils/indentYearHelper';
import Header from '../components/layout/Header';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../api/axios';
import { generateWardIssuePDF } from '../utils/wardIssuePdfGenerator';
import { usePdfPrint } from '../hooks/usePdfPrint';
import {
  PlusCircleIcon
} from '@heroicons/react/24/outline';

export default function ShcInterFacilityTransferPage() {
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user);
  const facilityId = user?.facilityId;

  // Filters
  const [accYears, setAccYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState('');
  const [statusFilter, setStatusFilter] = useState('0'); // '0' (All), 'I' (Incomplete), 'C' (Completed)

  // Data
  const [indents, setIndents] = useState([]);
  const [loadingFilters, setLoadingFilters] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const { isPrinting, handlePrint } = usePdfPrint(generateWardIssuePDF);

  useEffect(() => {
    if (facilityId) {
      loadFilters();
    }
  }, [facilityId]);

  useEffect(() => {
    if (facilityId && selectedYear) {
      loadIndents();
    }
  }, [facilityId, selectedYear, statusFilter]);

  const loadFilters = async () => {
    setLoadingFilters(true);
    try {
      const res = await api.get('/shc-inter-facility-transfers/fin-years');
      const mappedYears = (res.data.data || []).map(y => 
        Array.isArray(y) ? { AccYrSetID: y[0], SHAccYear: y[1] } : { AccYrSetID: y.id || y.ACCYRSETID, SHAccYear: y.year || y.AccYear }
      );
      setAccYears(mappedYears);
      if (mappedYears.length > 0) {
        setSelectedYear(getDefaultFinYearId(mappedYears, 'AccYrSetID', 'SHAccYear'));
      }
    } catch (e) {
      console.error('Failed to load financial years:', e);
    } finally {
      setLoadingFilters(false);
    }
  };

  const loadIndents = async () => {
    setLoadingData(true);
    try {
      const res = await api.get('/shc-inter-facility-transfers', {
        params: {
          accYrSetId: selectedYear,
          status: statusFilter
        }
      });
      setIndents(res.data.data || []);
    } catch (e) {
      console.error('Failed to load SHC transfers:', e);
    } finally {
      setLoadingData(false);
    }
  };

  const handleIssueIndent = (indent) => {
    navigate(`/inter-facility-shc-transfer/add/${indent.NOCID}`);
  };

  const handleEditIssue = (indent, issue) => {
    const targetIssueId = issue?.IssueID || indent.issueid;
    const targetIssueNo = issue?.ISSUENO || indent.ISSUENO;
    if (!indent.NOCID || indent.NOCID === 0) {
      localStorage.setItem('currentInFacIssueId', targetIssueId);
      localStorage.setItem('currentInFacIssueNo', targetIssueNo);
      localStorage.setItem('currentInFacIssueHeaderSaved', 'true');
      navigate('/inter-facility-shc-transfer/direct-add');
    } else {
      navigate(`/inter-facility-shc-transfer/edit/${targetIssueId}?nocId=${indent.NOCID}`);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden">
      <Header />
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Sidebar />
        
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative">
          <main className="flex-1 overflow-y-auto p-6 md:p-8">
            <div className="max-w-7xl mx-auto space-y-6">
              
              {/* Header Title Banner */}
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div>
                  <h1 className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 tracking-tight">
                    Inter Facility Transfer Against Online Indent
                  </h1>
                  <p className="text-sm text-gray-500 mt-1 font-medium">
                    Issue and Transfer items to SHC facilities against online indents
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">Fin. Year:</span>
                    <select
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(e.target.value)}
                      disabled={loadingFilters}
                      className="h-10 px-3 border border-slate-200 rounded-xl text-xs bg-slate-50/50 hover:bg-white focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all font-semibold text-slate-700 w-36"
                    >
                      {accYears.map(y => (
                        <option key={y.AccYrSetID} value={y.AccYrSetID}>{y.SHAccYear}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">Status:</span>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="h-10 px-3 border border-slate-200 rounded-xl text-xs bg-slate-50/50 hover:bg-white focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all font-semibold text-slate-700 w-36"
                    >
                      <option value="0">All</option>
                      <option value="I">Incomplete</option>
                      <option value="C">Completed</option>
                    </select>
                  </div>
                  <button
                    onClick={() => {
                      localStorage.removeItem('currentInFacIssueNo');
                      localStorage.removeItem('currentInFacIssueId');
                      localStorage.removeItem('currentInFacIssueHeaderSaved');
                      navigate('/inter-facility-shc-transfer/direct-add');
                    }}
                    title="Add a Inter Facility Issue"
                    className="group relative inline-flex items-center justify-center px-6 py-2.5 text-sm font-semibold text-white transition-all duration-200 bg-gradient-to-r from-blue-600 to-indigo-600 border border-transparent rounded-full hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 shadow-md hover:shadow-lg hover:-translate-y-0.5"
                  >
                    <PlusCircleIcon className="w-5 h-5 mr-2 transition-transform group-hover:rotate-90" />
                    Add Inter Facility Issue
                  </button>
                </div>
              </div>

              {/* Table wrapper */}
              {(loadingData || loadingFilters) ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm">
                  <svg className="animate-spin w-8 h-8 text-indigo-600 mb-3" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  <p className="text-xs font-semibold text-slate-400">Loading...</p>
                </div>
              ) : (
                <div>
                  <div className="inline-block bg-white border border-b-0 border-slate-300 rounded-t px-3 py-1 text-xs font-semibold text-slate-700 -mb-px relative z-10">
                    Facility Transfer
                  </div>
                  <div className="bg-white border border-slate-300 p-2 shadow-sm">
                    <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-260px)]">
                      <table className="w-full text-[11px] text-left border-collapse border border-slate-400">
                        <thead className="sticky top-0 z-10">
                          <tr className="bg-[#1e40af] text-white font-bold">
                            <th className="px-2.5 py-2 text-center border border-slate-400 w-14">SL NO</th>
                            <th className="px-2.5 py-2 text-center border border-slate-400">Facility</th>
                            <th className="px-2.5 py-2 text-center border border-slate-400">Indent No</th>
                            <th className="px-2.5 py-2 text-center border border-slate-400">Indent Date</th>
                            <th className="px-2.5 py-2 text-center border border-slate-400 w-20">Status</th>
                            <th className="px-2.5 py-2 text-center border border-slate-400 w-[38%]">Issue Details</th>
                          </tr>
                        </thead>
                        <tbody>
                          {indents.length === 0 ? (
                            <tr>
                              <td colSpan="6" className="px-4 py-8 text-center text-slate-600 border border-slate-400 bg-white">
                                No data found for selected filter conditions
                              </td>
                            </tr>
                          ) : (
                            indents.map((indent, idx) => {
                              const issuesList = Array.isArray(indent.issues) && indent.issues.length > 0
                                ? indent.issues
                                : (indent.issueid && Number(indent.issueid) !== 0
                                    ? [{
                                        IssueID: indent.issueid,
                                        NOCID: indent.NOCID,
                                        ISSUENO: indent.ISSUENO,
                                        ISSUEDATE: indent.ISSUEDATE,
                                        Status: indent.IssueStatus || 'IN'
                                      }]
                                    : []);
                              const hasIssue = Number(indent.issueid || 0) !== 0 || issuesList.length > 0;
                              return (
                                <tr
                                  key={`${indent.NOCID}-${indent.issueid}-${idx}`}
                                  className={`${idx % 2 === 0 ? 'bg-white' : 'bg-[#eef2ff]'} hover:bg-blue-50/70 align-middle`}
                                >
                                  <td className="px-2.5 py-1.5 text-left text-slate-700 border border-slate-400">{idx + 1}</td>
                                  <td className="px-2.5 py-1.5 text-left text-slate-800 border border-slate-400">{indent.facilityname || '—'}</td>
                                  <td className="px-2.5 py-1.5 text-center text-slate-800 border border-slate-400">{indent.NOCNumber || '—'}</td>
                                  <td className="px-2.5 py-1.5 text-center text-slate-800 border border-slate-400">{indent.NOCDATE || '—'}</td>
                                  <td className="px-2.5 py-1.5 text-center border border-slate-400">
                                    {!hasIssue ? (
                                      <button
                                        onClick={() => handleIssueIndent(indent)}
                                        className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 rounded-full w-5 h-5 text-white shadow-2xs focus:outline-none"
                                        title="Create Inter Facility Transfer"
                                      >
                                        <span className="text-sm font-bold leading-none">+</span>
                                      </button>
                                    ) : null}
                                  </td>
                                  <td className="p-1 text-center border border-slate-400">
                                    {issuesList.length === 0 ? (
                                      <div className="bg-white border border-slate-400 px-2 py-1 text-left text-slate-700">
                                        No data found for selected filter conditions
                                      </div>
                                    ) : (
                                      <table className="w-full text-[11px] border-collapse border border-slate-400 bg-white">
                                        <thead>
                                          <tr className="bg-[#1e40af] text-white font-bold">
                                            <th className="px-2 py-1.5 text-center border border-slate-400">Issue No</th>
                                            <th className="px-2 py-1.5 text-center border border-slate-400">Issue Date</th>
                                            <th className="px-2 py-1.5 text-center border border-slate-400">Status</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {issuesList.map((issue) => (
                                            <tr key={issue.IssueID} className="bg-white">
                                              <td className="px-2 py-1 text-center text-slate-800 border border-slate-400">{issue.ISSUENO}</td>
                                              <td className="px-2 py-1 text-center text-slate-800 border border-slate-400">{issue.ISSUEDATE}</td>
                                              <td className="px-2 py-1 text-center border border-slate-400">
                                                {issue.Status === 'C' ? (
                                                  <button
                                                    onClick={() => handlePrint(issue.IssueID, 'shc')}
                                                    disabled={isPrinting(issue.IssueID)}
                                                    className="text-green-700 hover:text-green-800 underline cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                                                  >
                                                    {isPrinting(issue.IssueID) ? 'Printing...' : 'Issued'}
                                                  </button>
                                                ) : (
                                                  <button
                                                    onClick={() => handleEditIssue(indent, issue)}
                                                    className="text-red-600 hover:text-red-700 underline cursor-pointer"
                                                  >
                                                    Incomplete
                                                  </button>
                                                )}
                                              </td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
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
              )}

            </div>
          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
}
