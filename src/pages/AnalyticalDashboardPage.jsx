import React, { useState, useEffect, useMemo } from 'react';
import Header from '../components/layout/Header';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axios';
import { ANALYTICAL_DASHBOARD_BY_KEY } from '../config/analyticalDashboards';
import {
  ChartBarIcon,
  ArrowPathIcon,
  BuildingOffice2Icon
} from '@heroicons/react/24/outline';

const PARAM_LABELS = {
  PARAM_FACILITYID: 'Facility ID',
  PARAM_DISTRICTID: 'District ID',
  PARAM_WHID: 'Warehouse ID'
};

function readStoredValue(keys) {
  for (const key of keys) {
    try {
      const sVal = sessionStorage.getItem(key);
      if (sVal && sVal !== 'null' && sVal !== 'undefined') return String(sVal).trim();
    } catch (e) {}
    try {
      const lVal = localStorage.getItem(key);
      if (lVal && lVal !== 'null' && lVal !== 'undefined') return String(lVal).trim();
    } catch (e) {}
  }
  return '';
}

function persistValues(storageKeys, val) {
  const cleanVal = String(val || '').trim();
  if (!cleanVal) return;
  storageKeys.forEach((key) => {
    try {
      sessionStorage.setItem(key, cleanVal);
    } catch (e) {}
    try {
      localStorage.setItem(key, cleanVal);
    } catch (e) {}
  });
}

export default function AnalyticalDashboardPage({ dashboardKey }) {
  const config = ANALYTICAL_DASHBOARD_BY_KEY[dashboardKey];
  const { user } = useAuth();

  const initialFacility = String(
    user?.facilityId ||
    user?.facilityid ||
    readStoredValue(['facilityid', 'facilityId']) ||
    ''
  ).trim();

  const initialDistrict = String(
    user?.districtId ||
    user?.districtid ||
    readStoredValue(['districtid', 'districtId']) ||
    (user?.facilityId ? '' : '2194')
  ).trim();

  const initialWhid = String(
    user?.warehouseId ||
    user?.whid ||
    readStoredValue(['whid', 'warehouseId', 'warehouseid']) ||
    ''
  ).trim();

  const needsDistrict = Boolean(config?.params?.includes('PARAM_DISTRICTID'));
  const needsWhid = Boolean(config?.params?.includes('PARAM_WHID'));

  const [loading, setLoading] = useState(true);
  const [iframeKey, setIframeKey] = useState(0);
  const [paramsReady, setParamsReady] = useState(() => {
    if (!user?.facilityId) return true;
    if (needsDistrict && !initialDistrict) return false;
    if (needsWhid && !initialWhid) return false;
    return true;
  });

  const [paramValues, setParamValues] = useState({
    PARAM_FACILITYID: initialFacility,
    PARAM_DISTRICTID: initialDistrict,
    PARAM_WHID: initialWhid
  });

  const [paramInputs, setParamInputs] = useState({
    PARAM_FACILITYID: initialFacility,
    PARAM_DISTRICTID: initialDistrict,
    PARAM_WHID: initialWhid
  });

  useEffect(() => {
    persistValues(['facilityid', 'facilityId'], paramValues.PARAM_FACILITYID);
    persistValues(['districtid', 'districtId'], paramValues.PARAM_DISTRICTID);
    persistValues(['whid', 'warehouseId', 'warehouseid'], paramValues.PARAM_WHID);
  }, [paramValues]);

  // Resolve districtId and warehouseId from backend using logged-in facilityId
  useEffect(() => {
    let isMounted = true;
    const facId = user?.facilityId || user?.facilityid;

    if (!facId) {
      setParamsReady(true);
      return () => { isMounted = false; };
    }

    const resolveFacilityContext = async () => {
      try {
        const res = await api.get(`/facility/district/${facId}`);
        if (!isMounted) return;

        let fetchedDistrict = res.data?.districtId ? String(res.data.districtId).trim() : '';
        let fetchedWhid = res.data?.warehouseId ? String(res.data.warehouseId).trim() : '';

        if (!fetchedWhid && needsWhid) {
          try {
            const whRes = await api.get('/return-to-warehouse/warehouses', {
              params: { facilityId: facId }
            });
            const whList = Array.isArray(whRes.data) ? whRes.data : [];
            const firstWh = whList[0]?.WAREHOUSEID || whList[0]?.warehouseId;
            if (firstWh) {
              fetchedWhid = String(firstWh).trim();
            }
          } catch (whErr) {}
        }

        if (!isMounted) return;

        setParamValues((prev) => ({
          PARAM_FACILITYID: prev.PARAM_FACILITYID || String(facId).trim(),
          PARAM_DISTRICTID: fetchedDistrict || prev.PARAM_DISTRICTID || '2194',
          PARAM_WHID: fetchedWhid || prev.PARAM_WHID
        }));
        setParamInputs((prev) => ({
          PARAM_FACILITYID: prev.PARAM_FACILITYID || String(facId).trim(),
          PARAM_DISTRICTID: fetchedDistrict || prev.PARAM_DISTRICTID || '2194',
          PARAM_WHID: fetchedWhid || prev.PARAM_WHID
        }));
      } catch (err) {
        if (!isMounted) return;
      } finally {
        if (isMounted) {
          setParamsReady(true);
        }
      }
    };

    resolveFacilityContext();

    return () => {
      isMounted = false;
    };
  }, [user?.facilityId, user?.facilityid, needsWhid]);

  // Listen for OAC_LOADED message from iframe
  useEffect(() => {
    if (!paramsReady) return;
    const handleMessage = (event) => {
      if (event.data === 'OAC_LOADED' || event.data === 'OAC_ERROR') {
        setLoading(false);
      }
    };

    window.addEventListener('message', handleMessage);

    const timer = setTimeout(() => {
      setLoading(false);
    }, 7000);

    return () => {
      window.removeEventListener('message', handleMessage);
      clearTimeout(timer);
    };
  }, [iframeKey, paramsReady, dashboardKey]);

  const handleApplyParams = () => {
    setParamValues((prev) => {
      const next = { ...prev };
      (config?.params || []).forEach((paramName) => {
        const val = String(paramInputs[paramName] ?? '').trim();
        if (val) {
          next[paramName] = val;
        }
      });
      return next;
    });
    setLoading(true);
    setIframeKey((prev) => prev + 1);
  };

  const handleRefresh = () => {
    setLoading(true);
    setIframeKey((prev) => prev + 1);
  };

  const paramSignature = (config?.params || [])
    .map((p) => `${p}:${paramValues[p] || ''}`)
    .join('|');

  const srcDocHtml = useMemo(() => {
    if (!config) return '';

    const activeParams = config.params || [];
    const hasParams = activeParams.length > 0;
    const parametersObj = {};

    activeParams.forEach((paramName, idx) => {
      parametersObj[`p${idx + 1}n`] = paramName;
      parametersObj[`p${idx + 1}v`] = String(paramValues[paramName] ?? '').trim() || '0';
    });

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="referrer" content="no-referrer">

<script>
  function handleScriptError() {
    console.warn('[OAC] Direct script load failed, retrying with no-referrer...');
    var s = document.createElement('script');
    s.src = "https://cgmscanalyticspro-cgmscee-t1-bo.analytics.ocp.oraclecloud.com/public/dv/v1/embedding/standalone/embedding.js?t=" + Date.now();
    s.type = "application/javascript";
    s.referrerPolicy = "no-referrer";
    s.onload = function() {
      console.log('[OAC] embedding.js loaded on retry');
      if (typeof fetchAndSetToken === 'function') fetchAndSetToken();
    };
    s.onerror = function(e) {
      console.error('[OAC] Failed to load embedding.js', e);
      try { window.parent.postMessage("OAC_ERROR", "*"); } catch(err) {}
    };
    document.head.appendChild(s);
  }
</script>

<script
  src="https://cgmscanalyticspro-cgmscee-t1-bo.analytics.ocp.oraclecloud.com/public/dv/v1/embedding/standalone/embedding.js"
  type="application/javascript"
  referrerpolicy="no-referrer"
  onerror="handleScriptError()">
</script>

<script>
var token = "";
var tokenFetchStarted = false;

function fetchAndSetToken() {
  if (tokenFetchStarted) return;
  tokenFetchStarted = true;

  fetch("https://kcthepe5e6xwemxr36bzoz4xgq.apigateway.ap-mumbai-1.oci.customer-oci.com/oac/auth_token")
  .then(function(response) {
      if (!response.ok) {
          throw new Error("HTTP Error : " + response.status);
      }
      return response.json();
  })
  .then(function(data) {
      token = data.access_token;

      function waitForRequire(callback) {
        var req = window.requirejs || window.require;
        if (typeof req !== "undefined") {
          callback(req);
        } else {
          setTimeout(function() { waitForRequire(callback); }, 150);
        }
      }

      waitForRequire(function(req) {
        req([
            "knockout",
            "ojs/ojcore",
            "ojs/ojknockout",
            "ojs/ojcomposite",
            "jet-composites/oracle-dv/loader",
            "obitech-application/application"
        ],
        function(ko, oj, ok1, ok2, ok3, application) {
            application.setSecurityConfig("token", {
                tokenAuthFunction: function() {
                    return token;
                }
            });

            if (!window.bindingsApplied) {
                function DashboardVM() {
                    var self = this;
                    self.projectPath = ko.observable(${JSON.stringify(config.projectPath)});
                    ${hasParams ? `
                    var paramsPayload = ${JSON.stringify(parametersObj)};
                    console.log("[OAC Embedding] Applying parameters:", paramsPayload);
                    self.parameters = ko.observable(paramsPayload);
                    ` : ''}
                }

                try {
                  ko.applyBindings(new DashboardVM());
                  window.bindingsApplied = true;
                  setTimeout(function () {
                      try { window.parent.postMessage("OAC_LOADED", "*"); } catch(e) {}
                  }, 2500);
                } catch(bindErr) {
                  console.error('[OAC] Binding error:', bindErr);
                }
            }
        });
      });
  })
  .catch(function(error) {
      console.error("Token Fetch Error :", error);
      try { window.parent.postMessage("OAC_LOADED", "*"); } catch(e) {}
  });
}

if (typeof require !== 'undefined' || window.require) {
  fetchAndSetToken();
} else {
  setTimeout(fetchAndSetToken, 300);
}

setInterval(function() {
  tokenFetchStarted = false;
  fetchAndSetToken();
}, 45 * 60 * 1000);
</script>
</head>

<body style="margin:0;padding:0;overflow:hidden;background-color:#ffffff;">
<div style="width:100%;height:100vh;">
<oracle-dv
    project-path="[[projectPath]]"
    active-page="insight"
    active-tab-id="${config.activeTabId}"${hasParams ? '\n    parameters="[[parameters]]"' : ''}
    project-options='{"bShowFilterBar":false}'>
</oracle-dv>
</div>
</body>
</html>`;
  }, [config, paramSignature]);

  if (!config) {
    return null;
  }

  const activeParams = config.params || [];
  const activeParamSummary = activeParams
    .map((p) => `${PARAM_LABELS[p] || p}: ${paramValues[p] || '0'}`)
    .join(', ');

  return (
    <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-900 font-sans">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50 dark:bg-slate-900">
            <div className="w-full mx-auto space-y-4">
              {/* Heading Section */}
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 md:p-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-inner">
                    <ChartBarIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <h1 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-white tracking-tight">
                      {config.title}
                    </h1>
                    <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                      {config.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {activeParams.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-600 shadow-xs">
                      <BuildingOffice2Icon className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      {activeParams.map((paramName) => (
                        <div key={paramName} className="flex items-center gap-1.5">
                          <span>{PARAM_LABELS[paramName] || paramName}:</span>
                          <input
                            type="text"
                            value={paramInputs[paramName] || ''}
                            onChange={(e) =>
                              setParamInputs((prev) => ({
                                ...prev,
                                [paramName]: e.target.value
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleApplyParams();
                            }}
                            className="w-20 px-2 py-0.5 text-xs font-mono font-bold bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 border border-slate-300 dark:border-slate-600 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500 shadow-inner"
                            placeholder={PARAM_LABELS[paramName] || paramName}
                            title={`Enter ${PARAM_LABELS[paramName] || paramName} to filter dashboard parameter`}
                          />
                        </div>
                      ))}
                      <button
                        onClick={handleApplyParams}
                        className="px-2.5 py-0.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-medium transition text-xs shadow-xs"
                        title="Apply parameters to dashboard"
                      >
                        Apply
                      </button>
                    </div>
                  )}

                  <button
                    onClick={handleRefresh}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-300 dark:border-slate-600 transition-colors shadow-sm focus:outline-none"
                    title="Reload Dashboard"
                  >
                    <ArrowPathIcon className={`w-3.5 h-3.5 ${loading || !paramsReady ? 'animate-spin' : ''}`} />
                    <span>Reload</span>
                  </button>
                </div>
              </div>

              {/* Oracle Dashboard Section */}
              <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden" style={{ minHeight: 'calc(100vh - 210px)' }}>
                {(loading || !paramsReady) && (
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/90 dark:bg-slate-800/90 backdrop-blur-xs">
                    <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="mt-4 text-sm font-medium text-slate-600 dark:text-slate-300">
                      Loading {config.title}...
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      Connecting to Oracle Analytics Cloud{activeParamSummary ? ` (${activeParamSummary})` : ''}
                    </p>
                  </div>
                )}

                {paramsReady && (
                  <iframe
                    key={`${dashboardKey}-${iframeKey}-${paramSignature}`}
                    title={config.title}
                    srcDoc={srcDocHtml}
                    className="w-full h-full border-0 oac_embedding_iframe"
                    style={{
                      width: '100%',
                      height: 'calc(100vh - 210px)',
                      minHeight: '650px',
                      border: 'none',
                      display: 'block'
                    }}
                  />
                )}
              </div>
            </div>
          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
}
