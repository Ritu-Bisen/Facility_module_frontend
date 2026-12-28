import { useState, useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyMenus } from '../../features/menu/menuSlice';
import {
  HomeIcon,
  ClipboardDocumentListIcon,
  ArrowLeftStartOnRectangleIcon,
  ArrowRightStartOnRectangleIcon,
  Cog6ToothIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import { isMedicalCollegeOrDmeFacility } from '../../utils/reagentIndentHelper';
import { isPhcFacility, isDhFacility } from '../../utils/facilityRoleHelper';
// import { ANALYTICAL_DASHBOARDS } from '../../config/analyticalDashboards';

export default function Sidebar() {
  const { user } = useAuth();
  const location = useLocation();
  const dispatch = useDispatch();
  const { menus, loading, isLoaded, facilityType } = useSelector((state) => state.menu);
  const [collapsed, setCollapsed] = useState(false);
  const [openMenus, setOpenMenus] = useState({});

  useEffect(() => {
    if (user && !isLoaded && !loading) {
      dispatch(fetchMyMenus());
    }
  }, [user, isLoaded, loading, dispatch]);

  const userFacTypeCode = (user?.facilityTypeCode || '').trim().toUpperCase();
  const userFacTypeName = (user?.facilityTypeName || user?.facilityType || '').trim().toUpperCase();
  const userRoleName = (user?.roleName || '').trim().toUpperCase();
  const reduxFacType = (facilityType || '').trim().toUpperCase();

  const localFacType = (userFacTypeCode || userFacTypeName || localStorage.getItem('facilityType') || '').trim().toUpperCase();
  const localFacTypeId = String(user?.facilityTypeId || user?.facilityTypeID || localStorage.getItem('facilityTypeId') || '').trim();
  const localRoleName = (userRoleName || localStorage.getItem('roleName') || '').trim().toUpperCase();

  // Facility check for DH, DME, DME MC / MC logins
  const isDhDmeMcFacility = 
    ['DH', 'DME', 'DME MC', 'MC', '364', '378'].includes(localFacType) ||
    ['DH', 'DME', 'DME MC', 'MC', '364', '378'].includes(userFacTypeCode) ||
    localFacType.includes('DH') || localFacType.includes('DME') || localFacType.includes('MEDICAL COLLEGE') ||
    userFacTypeName.includes('DH') || userFacTypeName.includes('DME') || userFacTypeName.includes('MEDICAL COLLEGE') ||
    localRoleName.includes('DH') || localRoleName.includes('DME') || localRoleName.includes('CME') || localRoleName.includes('MC') ||
    userRoleName.includes('DH') || userRoleName.includes('DME') || userRoleName.includes('CME') || userRoleName.includes('MC') ||
    ['364', '378'].includes(localFacTypeId) || ['364', '378'].includes(user?.facilityTypeId) || ['364', '378'].includes(user?.facilityTypeID) ||
    user?.emailId === 'admink@gnail.com';

  const isMcFacility = isMedicalCollegeOrDmeFacility(user);
  const isCmeUser = isDhDmeMcFacility;

  const userRoleId = Number(user?.roleId || user?.roleID || localStorage.getItem('roleId') || 0);
  const isDaoAyushFac = 
    userRoleId === 475 ||
    userRoleName === 'DAO AYUSH FAC' ||
    localRoleName === 'DAO AYUSH FAC' ||
    userRoleName.includes('DAO AYUSH FAC') ||
    localRoleName.includes('DAO AYUSH FAC') ||
    (userRoleName.includes('DAO') && userRoleName.includes('AYUSH')) ||
    (localRoleName.includes('DAO') && localRoleName.includes('AYUSH'));

  const isAyushUser = (userRoleName.includes('AYUSH') || 
                      localRoleName.includes('AYUSH') || 
                      userFacTypeName.includes('AYUSH') || 
                      localFacType.includes('AYUSH')) && !isDaoAyushFac;

  // CMHO role or facility check
  const isCmhoUser = userRoleName.includes('CMHO') || 
                     localRoleName.includes('CMHO') || 
                     userFacTypeCode.includes('CMHO') || 
                     localFacType.includes('CMHO') || 
                     userFacTypeName.includes('CHIEF MEDICAL') || 
                     localFacTypeId === '353' || 
                     String(user?.facilityTypeId) === '353' ||
                     user?.emailId === 'admink@gnail.com';

  // CHC / CH Facility check (Community Health Centre / Civil Hospital)
  const isChcFacility = 
    userFacTypeCode === 'CHC' || 
    userFacTypeCode === 'CH' || 
    localFacType === 'CHC' || 
    localFacType === 'CH' || 
    reduxFacType === 'CHC' || 
    reduxFacType === 'CH' || 
    userFacTypeName === 'CH' || 
    userFacTypeName.includes('CHC') || 
    localFacType.includes('CHC') || 
    reduxFacType.includes('CHC') || 
    userFacTypeName.includes('COMMUNITY HEALTH') || 
    userFacTypeName.includes('CIVIL HOSPITAL') || 
    localRoleName.includes('CHC') || 
    userRoleName.includes('CHC') || 
    localRoleName === 'CH' || 
    userRoleName === 'CH' || 
    localRoleName.includes('CIVIL HOSPITAL') || 
    userRoleName.includes('CIVIL HOSPITAL') || 
    /\bCH\b/i.test(userFacTypeCode) || 
    /\bCH\b/i.test(localFacType) || 
    /\bCH\b/i.test(reduxFacType) || 
    /\bCH\b/i.test(userFacTypeName) || 
    /\bCH\b/i.test(userRoleName) || 
    /\bCH\b/i.test(localRoleName);

  // HOD ID check:
  // In MASHODS: 2 = DHS, 3 = DME, 7 = AYUSH (or 3 as requested for AYUSH)
  const rawHodId = localStorage.getItem('hodId') || localStorage.getItem('hodid') || user?.hodId || user?.hodid;
  const currentHodId = rawHodId !== null && rawHodId !== undefined && rawHodId !== '' ? Number(rawHodId) : null;
  const isAyushHod = currentHodId === 7 || currentHodId === 3 || isAyushUser;
  const isDmeHod = currentHodId === 3 || currentHodId === 2;
  const isHod2Or3 = currentHodId === 2 || currentHodId === 3 || currentHodId === 7 || isAyushUser;
  const isPhc = isPhcFacility(user, facilityType);
  const isDh = isDhFacility(user, facilityType);
  const canViewApprovedIndentReport = isChcFacility || isCmhoUser || isPhc || isDh;

  const receiptInwardUrls = new Set([
    '/opening-stock',
    '/indent/warehouse-receipts',
    '/special-receipt',
    '/inter-facility-receipt'
  ]);

  const issueOutwardsUrls = new Set([
    '/ward-issues',
    '/ward-issue-backlogs',
    '/inter-facility-issue',
    '/inter-facility-issue-against-online-indent',
    '/inter-facility-shc-transfer',
    '/breakage-voucher',
    '/expiry-voucher',
    '/return-to-warehouse'
  ]);

  const masterUrls = new Set([
    '/masters/facility-wards'
  ]);

  const stockReportUrls = new Set([
    '/facility/reports/facholdbatchreport.aspx',
    '/facility/reports/whbatchblockrport.aspx'
  ]);

  const normalizeScreenMapping = (s) => {
    if (!s) return s;
    const sUrl = (s.screenUrl || '').toLowerCase().trim();
    const sName = (s.screenName || '').toLowerCase().trim();

    if (
      sUrl === '/opening-stock' ||
      sUrl.includes('manualreceiptsfac') ||
      sUrl.includes('facilityreceiptmanual') ||
      sUrl.includes('opstock') ||
      sName === 'opening stock'
    ) {
      return { ...s, screenName: 'Opening Stock', screenUrl: '/opening-stock' };
    }
    if (
      sUrl === '/indent/warehouse-receipts' ||
      sUrl.includes('warehouse-receipts') ||
      sUrl.includes('warehousereceipt') ||
      sName === 'receipt from warehouse' ||
      sName === 'receipts from warehouse' ||
      sName === 'warehouse receipt' ||
      sName === 'warehouse receipts'
    ) {
      return { ...s, screenName: 'Receipt From Warehouse', screenUrl: '/indent/warehouse-receipts' };
    }
    if (
      sUrl === '/special-receipt' ||
      sUrl.includes('spfacilityreceiptsother') ||
      sUrl.includes('spfacilityreceiptother') ||
      sName === 'special receipt'
    ) {
      return { ...s, screenName: 'Special Receipt', screenUrl: '/special-receipt' };
    }
    if (
      sUrl === '/inter-facility-receipt' ||
      sUrl.includes('inter-facility-receipt') ||
      sUrl.includes('interfacilityreceipt') ||
      sName === 'inter facility receipt' ||
      sName === 'inter facility receipts'
    ) {
      return { ...s, screenName: 'Inter Facility Receipt', screenUrl: '/inter-facility-receipt' };
    }
    if (
      sUrl === '/ward-issue-backlogs' ||
      sUrl.includes('/ward-issue-backlogs/') ||
      sUrl.includes('wardissuebacklog') ||
      sName === 'ward issue backlog' ||
      sName === 'ward issue backlogs'
    ) {
      return { ...s, screenName: 'Ward Issue Backlogs', screenUrl: '/ward-issue-backlogs' };
    }
    if (
      sUrl === '/ward-issues' ||
      sUrl.includes('/ward-issues/') ||
      (sUrl.includes('wardissue') && !sUrl.includes('ayush') && !sUrl.includes('backlog')) ||
      sName === 'ward issue' ||
      sName === 'ward issues'
    ) {
      return { ...s, screenName: 'Ward Issue', screenUrl: '/ward-issues' };
    }
    if (
      sUrl === '/inter-facility-issue' ||
      sUrl.includes('interfacilityissuefac') ||
      sName === 'inter facility issue' ||
      sName === 'inter facility transfer'
    ) {
      return { ...s, screenName: 'Inter Facility Issue', screenUrl: '/inter-facility-issue' };
    }
    if (
      sUrl === '/inter-facility-issue-against-online-indent' ||
      sUrl.includes('inter-facility-issue-against-online-indent') ||
      sUrl.includes('interfacilityissueagainstonlineindent') ||
      sName.includes('issue against facility indent') ||
      sName.includes('inter facility transfer against online indent') ||
      sName.includes('inter facility vs indent')
    ) {
      return { ...s, screenName: 'Issue Against Facility Indent', screenUrl: '/inter-facility-issue-against-online-indent' };
    }
    if (
      sUrl === '/inter-facility-shc-transfer' ||
      sUrl.includes('inter-facility-shc-transfer') ||
      sUrl.includes('shcinterfacilitytransfer') ||
      sName.includes('issue against shc') ||
      sName.includes('shc inter facility transfer') ||
      sName.includes('shc indent issue')
    ) {
      return { ...s, screenName: 'Issue Against SHC/AAM Indent', screenUrl: '/inter-facility-shc-transfer' };
    }
    if (
      sUrl === '/masters/facility-wards' ||
      sUrl.includes('/masters/facility-wards') ||
      sUrl.includes('facility-wards') ||
      sUrl.includes('facilitywards') ||
      (sUrl.includes('facilityward') && !sUrl.includes('issue')) ||
      ((sName === 'facility ward' || sName === 'facility wards') && !sName.includes('issue'))
    ) {
      return { ...s, screenName: 'Facility Wards', screenUrl: '/masters/facility-wards' };
    }
    if (
      sUrl === '/breakage-voucher' ||
      sUrl.includes('breakage-voucher') ||
      sUrl.includes('breakagevoucher') ||
      sName.includes('breakage')
    ) {
      return { ...s, screenName: 'Breakage/Damage Issue', screenUrl: '/breakage-voucher' };
    }
    if (
      sUrl === '/expiry-voucher' ||
      sUrl.includes('expiresfac') ||
      sUrl.includes('expirefac') ||
      sName.includes('expire items list') ||
      sName.includes('expiry voucher') ||
      sName.includes('expiry & condemnation') ||
      sName === 'expired'
    ) {
      return { ...s, screenName: 'Expiry & Condemnation', screenUrl: '/expiry-voucher' };
    }
    if (
      sUrl === '/return-to-warehouse' ||
      sUrl.includes('returntowarehouse') ||
      sName.includes('return to warehouse')
    ) {
      return { ...s, screenName: 'Return to Warehouse', screenUrl: '/return-to-warehouse' };
    }
    if (
      sUrl === '/facility/reports/facholdbatchreport.aspx' ||
      sUrl === '/facility/reports/whbatchblockrport.aspx' ||
      sUrl.includes('facholdbatchreport') ||
      sUrl.includes('whbatchblockrport') ||
      sName.includes('hold batch')
    ) {
      return { ...s, screenName: 'Hold Batches Report', screenUrl: '/Facility/Reports/FacHoldBatchReport.aspx' };
    }
    return s;
  };

  const hardcodedModules = [
    {
      moduleId: 'master_module',
      moduleName: 'Master',
      Icon: Cog6ToothIcon,
      screens: [
        { screenId: 'master_facility_wards', screenUrl: '/masters/facility-wards', screenName: 'Facility Wards', canView: true }
      ]
    },
    {
      moduleId: 'receipt_inward_module',
      moduleName: 'Receipt/Inward',
      screens: [
        { screenId: 'ri_opening_stock', screenUrl: '/opening-stock', screenName: 'Opening Stock', canView: true, alwaysShow: true },
        { screenId: 'ri_warehouse_receipt', screenUrl: '/indent/warehouse-receipts', screenName: 'Receipt From Warehouse', canView: true },
        { screenId: 'ri_special_receipt', screenUrl: '/special-receipt', screenName: 'Special Receipt', canView: true, alwaysShow: true },
        { screenId: 'ri_inter_facility_receipt', screenUrl: '/inter-facility-receipt', screenName: 'Inter Facility Receipt', canView: true }
      ]
    },
    {
      moduleId: 'issue_outwards_module',
      moduleName: 'Issue/Outwards',
      screens: [
        { screenId: 'io_ward_issue', screenUrl: '/ward-issues', screenName: 'Ward Issue', canView: true },
        { screenId: 'io_ward_issue_backlogs', screenUrl: '/ward-issue-backlogs', screenName: 'Ward Issue Backlogs', canView: true, alwaysShow: true },
        { screenId: 'io_inter_facility_issue', screenUrl: '/inter-facility-issue', screenName: 'Inter Facility Issue', canView: true },
        { screenId: 'io_inter_facility_vs_indent', screenUrl: '/inter-facility-issue-against-online-indent', screenName: 'Issue Against Facility Indent', canView: true },
        { screenId: 'io_shc_indent_issue', screenUrl: '/inter-facility-shc-transfer', screenName: 'Issue Against SHC/AAM Indent', canView: true },
        { screenId: 'io_breakage_damage_issue', screenUrl: '/breakage-voucher', screenName: 'Breakage/Damage Issue', canView: true },
        { screenId: 'io_expiry_condemnation', screenUrl: '/expiry-voucher', screenName: 'Expiry & Condemnation', canView: true, alwaysShow: true },
        { screenId: 'io_return_to_warehouse', screenUrl: '/return-to-warehouse', screenName: 'Return to Warehouse', canView: true, alwaysShow: true }
      ]
    },
    // ...(isCmhoUser ? [{
    //   moduleId: 'analytical_dashboard_module',
    //   moduleName: 'Analytical Dashboard',
    //   Icon: ChartBarIcon,
    //   screens: ANALYTICAL_DASHBOARDS.map((dash) => ({
    //     screenId: dash.screenId,
    //     screenUrl: dash.path,
    //     screenName: dash.title,
    //     canView: true
    //   }))
    // }] : []),
    ...(isAyushUser ? [
      {
        moduleId: 'ayush_issue_module',
        moduleName: 'Issue',
        screens: [
          { screenId: 'ayush_ward_issue', screenUrl: '/ayush-ward-issue', screenName: 'Ayush Ward Issue', canView: true }
        ]
      },
      {
        moduleId: 'program_indent_module',
        moduleName: 'Indent',
        screens: [
          { screenId: 'program_indent_list', screenUrl: '/program-indent/list', screenName: 'Program Indent', canView: true }
        ]
      }
    ] : []),
    {
      moduleId: 'local_purchase_module',
      moduleName: 'Local Purchase',
      screens: [
        { screenId: 'lp_mas_budget', screenUrl: '/local-purchase/mas-budget', screenName: 'LP Fund Receipt', canView: true },
        { screenId: 'lp_supplier_master', screenUrl: '/local-purchase/supplier-master', screenName: 'Local Supplier Master', canView: true },
        { screenId: 'lp_tender_entry', screenUrl: '/local-purchase/tenders', screenName: 'Tender/Quotation Entry', canView: true },
        { screenId: 'lp_contracts', screenUrl: '/local-purchase/contracts', screenName: 'Contracts', canView: true },
        { screenId: 'lp_supply_orders', screenUrl: '/local-purchase/supply-orders', screenName: 'Supply Orders', canView: true },
        { screenId: 'lp_ayush_local_purchase', screenUrl: '/local-purchase/ayush-local-purchase', screenName: 'Ayush Local Purchase', canView: true },
        { screenId: 'lp_receipts_from_supplier', screenUrl: '/local-purchase/receipts-from-supplier', screenName: 'Receipts from Supplier', canView: true },
        { screenId: 'lp_local_items', screenUrl: '/local-purchase/local-items', screenName: 'Local Items Master', canView: true },
        { screenId: 'lp_noc_cancellation', screenUrl: '/local-purchase/noc-cancellation', screenName: 'NOC Cancellation', canView: true },
        { screenId: 'lp_noc_details', screenUrl: '/local-purchase/noc-lp-details', screenName: 'NOC/LP Details', canView: true },
        { screenId: 'lp_po_against_noc', screenUrl: '/local-purchase/po-against-noc', screenName: 'PO Against NOC', canView: true }
      ]
    },
    {
      moduleId: 'annual_indent_module',
      moduleName: 'Annual Indent',
      screens: [
        ...(isDaoAyushFac ? [
          {
            screenId: 'ai_dao_approval',
            screenUrl: '/annual-indent/dao-approval',
            screenName: 'Approval Of Forwarded Indent(DAO)',
            canView: true
          },
          {
            screenId: 'ai_dao_status_report',
            screenUrl: '/annual-indent/dao-status-report',
            screenName: 'Status Report for Uploaded and Forwarded Indents(Only for DAO)',
            canView: true
          },
          {
            screenId: 'ai_dao_item_wise_ai',
            screenUrl: '/annual-indent/dao-item-wise-ai',
            screenName: 'Item Wise AI Details(DAO)',
            canView: true
          }
        ] : [
          ...(isAyushUser || currentHodId === 7 ? [
            { screenId: 'ai_upload_forward', screenUrl: '/annual-indent/upload-forward', screenName: 'Ayush Upload and Forward Indent for Approval', canView: true }
          ] : [
            { screenId: 'ai_download_format', screenUrl: '/annual-indent/download-format', screenName: 'Download AI Format', canView: true }
          ]),
          ...(isHod2Or3 && !isAyushUser && currentHodId !== 7 ? [
            { screenId: 'ai_upload_forward_dh', screenUrl: '/annual-indent/upload-forward-dh', screenName: 'Upload and Forward Annual/Revise Indent', canView: true }
          ] : []),
          ...(isChcFacility ? [
            { screenId: 'ai_chc_approval', screenUrl: '/annual-indent/chc-approval', screenName: 'Approval of Forwarded Indents(Only For Parent CHC/CH)', canView: true },
            { screenId: 'ai_chc_status_report', screenUrl: '/annual-indent/chc-status-report', screenName: 'Status Report of Uploaded and Forwarded Indent(Only for Parent CHC/CH)', canView: true },
            { screenId: 'ai_chc_preapproval_report', screenUrl: '/annual-indent/chc-preapproval-report', screenName: 'CHC Preapproval Report', canView: true }
          ] : []),
          ...(isCmhoUser ? [
            { screenId: 'ai_cmho_approval', screenUrl: '/annual-indent/cmho-approval', screenName: 'Approval of forwarded indents', canView: true },
            { screenId: 'ai_cmho_status_report', screenUrl: '/annual-indent/cmho-status-report', screenName: 'Status Report for Uploaded and Forwarded Indents(Only for CMHO)', canView: true },
            { screenId: 'ai_bmo_approved_status', screenUrl: '/annual-indent/bmo-approved-status', screenName: 'BMO approved status', canView: true },
            { screenId: 'ai_cmho_preapproval_report', screenUrl: '/annual-indent/cmho-preapproval-report', screenName: 'CMHO Preapproval Report', canView: true }
          ] : []),
          ...(canViewApprovedIndentReport ? [
            { screenId: 'ai_approved_indent_report', screenUrl: '/annual-indent/approved-indent-report', screenName: 'Approved Indent Report', canView: true }
          ] : []),
          ...(isMcFacility ? [
            { screenId: 'ai_mc_ai', screenUrl: '/annual-indent/medical-college-ai', screenName: 'Medical College AI', canView: true },
            { screenId: 'ai_mc_vs_issuance', screenUrl: '/annual-indent/mc-hospital-ai-vs-issuance', screenName: 'Medical College/Hospital AI vs Issuance', canView: true }
          ] : [])
        ])
      ]
    },
    ...(isMcFacility ? [{
      moduleId: 'non_edl_annual_indent_module',
      moduleName: 'NON EDL Annual Indent',
      screens: [
        {
          screenId: 'non_edl_download_format',
          screenUrl: '/non-edl-annual-indent/download-format',
          screenName: 'Download Non EDL Indent Format',
          canView: true
        },
        {
          screenId: 'non_edl_upload_forward',
          screenUrl: '/non-edl-annual-indent/upload-forward',
          screenName: 'Upload and forward NON EDL/Revise indent for approval',
          canView: true
        },
        {
          screenId: 'non_edl_download_reagent_format',
          screenUrl: '/non-edl-annual-indent/download-reagent-format',
          screenName: 'Download Reagent/Non EDL Consumables and Kits Format',
          canView: true
        },
        {
          screenId: 'non_edl_upload_forward_reagent',
          screenUrl: '/non-edl-annual-indent/upload-forward-reagent',
          screenName: 'Upload and forward Reagent/Non EDL Consumables and Kits',
          canView: true
        }
      ]
    }] : []),
    ...(isMcFacility ? [{
      moduleId: 'reagent_indent_module',
      moduleName: 'Reagent Indent',
      screens: [
        { screenId: 'reagent_indent_wh', screenUrl: '/reagent-indent/warehouse-indent', screenName: 'Reagent Indent(Proprietary)', canView: true },
        { screenId: 'reagent_freez_rc', screenUrl: '/reagent-indent/freez-rc-details', screenName: 'Proprietary Reagent Freez RC Details', canView: true }
      ]
    }] : []),
    {
      moduleId: 'reports_module',
      moduleName: 'Reports',
      screens: [
        { screenId: 'rpt_cgmsc_drug_wise', screenUrl: '/reports/cgmsc-receipt-drug-wise', screenName: 'Receipt from CGMSC - Drug wise', canView: true },
        { screenId: 'rpt_cgmsc_batch_wise', screenUrl: '/reports/cgmsc-receipt-batch-wise', screenName: 'Receipt from CGMSC - Batch-wise', canView: true },
        { screenId: 'rpt_date_wise_issue', screenUrl: '/reports/date-wise-facility-issue', screenName: 'Date Wise Facility Issue', canView: true }
      ]
    },
    {
      moduleId: 'stock_report_module',
      moduleName: 'Stock Report',
      screens: [
        { screenId: 'sr_hold_batches_report', screenUrl: '/Facility/Reports/FacHoldBatchReport.aspx', screenName: 'Hold Batches Report', canView: true, alwaysShow: true }
      ]
    }
  ];

  const allModules = useMemo(() => {
    // Collect URLs and names that are explicitly disabled (canView === false) from dynamic menus
    const disabledUrls = new Set();
    (menus || []).forEach(m => {
      (m?.screens || []).forEach(s => {
        if (s?.canView === false) {
          if (s?.screenUrl) disabledUrls.add(s.screenUrl.toLowerCase());
          if (s?.screenName) disabledUrls.add(s.screenName.toLowerCase());
          const normalized = normalizeScreenMapping(s);
          if (normalized?.screenUrl) disabledUrls.add(normalized.screenUrl.toLowerCase());
          if (normalized?.screenName) disabledUrls.add(normalized.screenName.toLowerCase());
        }
      });
    });

    // Filter dynamic backend menus based on permissions (canView, HOD, and CMHO)
    const filteredMenus = (menus || []).filter(m => {
      const modName = (m?.moduleName || '').toLowerCase();
      if (!isMedicalCollegeOrDmeFacility(user) && (modName.includes('reagent') || modName.includes('reagent indent') || modName.includes('non edl') || modName.includes('non-edl'))) {
        return false;
      }
      return true;
    }).map(m => {
      if (!m || !m.screens) return m;
      const normalizedModName = /^masters?$/i.test((m.moduleName || '').trim())
        ? 'Master'
        : m.moduleName;
      return {
        ...m,
        moduleName: normalizedModName,
        Icon: normalizedModName === 'Master' && !m.Icon ? Cog6ToothIcon : m.Icon,
        screens: m.screens.filter(s => {
          // If screen is explicitly deselected/disallowed
          if (s.canView === false) return false;

          const normalized = normalizeScreenMapping(s);
          const normalizedUrl = (normalized?.screenUrl || '').toLowerCase();
          if (receiptInwardUrls.has(normalizedUrl) || issueOutwardsUrls.has(normalizedUrl)) {
            return false;
          }
          if (normalizedModName !== 'Master' && masterUrls.has(normalizedUrl)) {
            return false;
          }
          if (normalizedModName.trim().toLowerCase() !== 'stock report' && stockReportUrls.has(normalizedUrl)) {
            return false;
          }

          const url = (s?.screenUrl || '').toLowerCase();
          const name = (s?.screenName || '').toLowerCase();

          // Reagent Indent screens: show ONLY to Medical College and DME facilities
          if (!isMedicalCollegeOrDmeFacility(user) && (url.includes('reagent-indent') || name.includes('reagent indent') || url.includes('freez-rc-details') || name.includes('reagent') || url.includes('non-edl') || name.includes('non edl') || name.includes('non-edl') || url.includes('medical-college') || name.includes('medical college') || url.includes('mc-hospital') || name.includes('mc/hospital'))) {
            return false;
          }

          // Annual Indent Distribution and BMO Approved Status only allowed for CMHO
          if (!isCmhoUser && (url.includes('distribution') || name.includes('distribution') || url.includes('bmo-approved-status') || name.includes('bmo approved status') || url.includes('paindindaprovalofbmosatus') || url.includes('cmhoapproval') || url.includes('cmho-approval'))) {
            return false;
          }

          // Approved Indent Report allowed for CHC, CMHO, PHC, and DH
          if (!canViewApprovedIndentReport && (url.includes('approved-indent-report') || name.includes('approved indent report') || url.includes('facilityannualindentapprovalstatus'))) {
            return false;
          }

          // CMHO Preapproval Report only allowed for CMHO
          if (!isCmhoUser && (url.includes('cmho-preapproval-report') || url.includes('detailcmhoaprovalitemstatus') || name.includes('cmho preapproval report'))) {
            return false;
          }

          // CHC Preapproval Report only allowed for CHC (do not catch CMHO preapproval report)
          if (!isChcFacility && !url.includes('cmho') && !name.includes('cmho') && (url.includes('chc-preapproval-report') || name.includes('chc preapproval report') || url.includes('chcpreapprovalreport') || (name.includes('preapproval') && name.includes('report')))) {
            return false;
          }

          // DAO specific screens: show ONLY if isDaoAyushFac
          const isDaoScreen = url.includes('daoapproval') || 
                              url.includes('ayushdaoannualindentstatus') || 
                              url.includes('ayushdrugwiseaireport') ||
                              url.includes('dao-approval') ||
                              url.includes('dao-status-report') ||
                              url.includes('dao-item-wise-ai') ||
                              name.includes('approval of forwarded indent(dao)') ||
                              name.includes('status report for uploaded and forwarded indents(only for dao)') ||
                              name.includes('item wise ai details(dao)') ||
                              (name.includes('(dao)') && (name.includes('approval') || name.includes('status') || name.includes('ai details')));

          if (!isDaoAyushFac && isDaoScreen) {
            return false;
          }

          // If DAO user, under annual indent don't show regular facility upload/download screens
          if (isDaoAyushFac && (url.includes('upload-forward') || url.includes('download-format') || name.includes('upload and forward') || name.includes('download ai format'))) {
            return false;
          }

          // If user's HOD is not 2 or 3 or 7, filter out upload-forward
          if (!isHod2Or3) {
            if ((url.includes('upload-forward') || name.includes('upload and forward') || name.includes('forward indent')) && !name.includes('approval') && !url.includes('approval')) {
              return false;
            }
          }
          return true;
        })
      };
    }).filter(m => (m?.screens?.length || 0) > 0);

    // Filter hardcoded modules so they don't resurrect screens that were deselected
    const cleanedHardcoded = hardcodedModules.map(m => ({
      ...m,
      screens: (m.screens || []).filter(s => {
        if (s?.alwaysShow) {
          return true;
        }
        if ((isPhc || isDh) && s?.screenId === 'ai_approved_indent_report') {
          return true;
        }
        if (isCmhoUser && s?.screenId === 'ai_cmho_preapproval_report') {
          return true;
        }
        const url = (s?.screenUrl || '').toLowerCase();
        const name = (s?.screenName || '').toLowerCase();
        return !disabledUrls.has(url) && !disabledUrls.has(name);
      })
    })).filter(m => (m?.screens?.length || 0) > 0);

    const combined = [...filteredMenus, ...cleanedHardcoded];
    const moduleMap = new Map();

    combined.forEach((module) => {
      if (!module) return;
      const name = module.moduleName ? String(module.moduleName).trim() : '';
      if (!name) return;

      const normalizedScreens = (module.screens || []).map(s => {
        if (!s) return s;
        const sUrl = (s.screenUrl || '').toLowerCase();
        const sName = (s.screenName || '').toLowerCase();
        if (sUrl.includes('anualindentdownloadexcelregeant') || sName.includes('download reagent/non edl')) {
          return { ...s, screenUrl: '/non-edl-annual-indent/download-reagent-format' };
        }
        if (sUrl.includes('reagentanualindentmain') || sName.includes('upload and forward reagent') || sUrl.includes('reagentanualitemindent')) {
          return { ...s, screenUrl: '/non-edl-annual-indent/upload-forward-reagent' };
        }
        if (sUrl.includes('cmhoapprovalmain') || sUrl.includes('cmhoapproval') || sUrl.includes('cmho-approval')) {
          if (!isCmhoUser) return null;
          return { ...s, screenName: 'Approval of forwarded indents', screenUrl: '/annual-indent/cmho-approval' };
        }
        if (sUrl.includes('chcapproval') || (sName.includes('approval of forwarded indent') && !sName.includes('(dao)') && !isCmhoUser)) {
          if (!isChcFacility) return null;
          return { ...s, screenName: 'Approval of Forwarded Indents(Only For Parent CHC/CH)', screenUrl: '/annual-indent/chc-approval' };
        }
        if (sUrl.includes('chcannualindentstatus') || (sName.includes('status report') && (sName.includes('chc') || sName.includes('ch')))) {
          if (!isChcFacility) return null;
          return { ...s, screenName: 'Status Report of Uploaded and Forwarded Indent(Only for Parent CHC/CH)', screenUrl: '/annual-indent/chc-status-report' };
        }
        if (sUrl.includes('detailcmhoaprovalitemstatus') || sUrl.includes('cmho-preapproval-report') || sName.includes('cmho preapproval report')) {
          if (!isCmhoUser) return null;
          return { ...s, screenName: 'CMHO Preapproval Report', screenUrl: '/annual-indent/cmho-preapproval-report' };
        }
        if (!sUrl.includes('cmho') && !sName.includes('cmho') && (sUrl.includes('chcpreapprovalreport') || sUrl.includes('chc-preapproval-report') || sName.includes('chc preapproval report') || (sName.includes('preapproval') && sName.includes('report')))) {
          if (!isChcFacility) return null;
          return { ...s, screenName: 'CHC Preapproval Report', screenUrl: '/annual-indent/chc-preapproval-report' };
        }
        if (sUrl.includes('cmhoannualindentstatus') || sName.includes('status report for uploaded and forwarded indents(only for cmho)')) {
          if (!isCmhoUser) return null;
          return { ...s, screenName: 'Status Report for Uploaded and Forwarded Indents(Only for CMHO)', screenUrl: '/annual-indent/cmho-status-report' };
        }
        if (sUrl.includes('paindindaprovalofbmosatus') || sUrl.includes('bmo-approved-status') || sName.includes('bmo approved status') || sName.includes('bmo forwarded status')) {
          if (!isCmhoUser) return null;
          return { ...s, screenName: 'BMO approved status', screenUrl: '/annual-indent/bmo-approved-status' };
        }
        if (sUrl.includes('facilityannualindentapprovalstatus') || sName.includes('approved indent report') || sName.includes('annual indent approval status')) {
          if (!canViewApprovedIndentReport) return null;
          return { ...s, screenName: 'Approved Indent Report', screenUrl: '/annual-indent/approved-indent-report' };
        }
        if (sUrl.includes('daoapproval') || sName.includes('approval of forwarded indent(dao)')) {
          return { ...s, screenName: 'Approval Of Forwarded Indent(DAO)', screenUrl: '/annual-indent/dao-approval' };
        }
        if (sUrl.includes('ayushdaoannualindentstatus') || sName.includes('status report for uploaded and forwarded indents(only for dao)')) {
          return { ...s, screenName: 'Status Report for Uploaded and Forwarded Indents(Only for DAO)', screenUrl: '/annual-indent/dao-status-report' };
        }
        if (sUrl.includes('ayushdrugwiseaireport') || sName.includes('item wise ai details(dao)')) {
          return { ...s, screenName: 'Item Wise AI Details(DAO)', screenUrl: '/annual-indent/dao-item-wise-ai' };
        }
        return normalizeScreenMapping(s);
      }).filter(Boolean);

      const existingKey = Array.from(moduleMap.keys()).find((k) => k.toLowerCase() === name.toLowerCase());
      if (!existingKey) {
        moduleMap.set(name, {
          ...module,
          moduleName: name,
          screens: [...normalizedScreens]
        });
      } else {
        const existing = moduleMap.get(existingKey);
        const existingUrls = new Set((existing.screens || []).map((s) => s?.screenUrl?.toLowerCase()).filter(Boolean));
        normalizedScreens.forEach((screen) => {
          if (screen && screen.screenUrl && !existingUrls.has(screen.screenUrl.toLowerCase())) {
            existing.screens.push(screen);
            existingUrls.add(screen.screenUrl.toLowerCase());
          }
        });
      }
    });

    const getModulePriority = (mod) => {
      const modName = (mod?.moduleName || '').trim().toLowerCase();
      if (modName === 'master' || modName === 'masters') return 0;
      if (modName === 'indent' || modName === 'indents') return 1;
      if (mod?.moduleId === 'receipt_inward_module' || modName === 'receipt/inward') return 2;
      if (mod?.moduleId === 'issue_outwards_module' || modName === 'issue/outwards') return 3;
      return 4;
    };

    return Array.from(moduleMap.values()).sort((a, b) => getModulePriority(a) - getModulePriority(b));
  }, [menus, hardcodedModules, isHod2Or3, isCmhoUser, isDaoAyushFac, isChcFacility, canViewApprovedIndentReport, isPhc, isDh]);

  const active = (path) => {
    if (!path) return false;
    if (path === '/inter-facility-issue-against-online-indent' && location.pathname.startsWith('/inter-facility-issue-online/')) {
      return true;
    }
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  useEffect(() => {
    // Keep parent menu open when navigating to one of its sub-items
    if (allModules.length > 0) {
      const activeParents = {};
      allModules.forEach((module) => {
        if (!module || !module.moduleName) return;
        const hasActive = (module.screens || []).some(
          (sub) => active(sub?.screenUrl)
        );
        if (hasActive) {
          activeParents[module.moduleName] = true;
        }
      });
      if (Object.keys(activeParents).length > 0) {
        setOpenMenus((prev) => {
          let needsUpdate = false;
          for (const key in activeParents) {
            if (!prev[key]) {
              needsUpdate = true;
              break;
            }
          }
          if (!needsUpdate) return prev;
          return { ...prev, ...activeParents };
        });
      }
    }
  }, [location.pathname, allModules]);

  const toggleMenu = (label) => {
    setOpenMenus(prev => ({ ...prev, [label]: !prev[label] }));
  };

  const handleMainMenuClick = (label) => {
    if (collapsed) {
      setCollapsed(false);
      setOpenMenus(prev => ({ ...prev, [label]: true }));
    } else {
      toggleMenu(label);
    }
  };

  // Hardcoded essentials
  const baseMenus = [
    { path: '/dashboard', label: 'Dashboard', Icon: HomeIcon }
  ];

  const bottomMenus = [
    ...(isCmhoUser ? [
      { path: '/aam-facility-performance-monitoring', label: 'AAM Facility Performance Monitoring', Icon: ChartBarIcon }
    ] : [])
  ];

  const renderNavLink = (item, extraClass = '') => {
    const Icon = item.Icon;
    const isActive = active(item.path);
    return (
      <Link
        key={item.path}
        to={item.path}
        title={item.label}
        className={`flex items-center gap-3 rounded-lg px-2.5 py-2.5 text-sm font-medium transition-all duration-150 ${extraClass}
          ${isActive
            ? 'bg-blue-600 text-white shadow-sm'
            : 'text-gray-400 hover:bg-white/10 hover:text-white'}`}
      >
        <Icon className="w-5 h-5 flex-shrink-0" />
        {!collapsed && <span className="truncate">{item.label}</span>}
      </Link>
    );
  };

  return (
    <aside
      className={`relative flex-shrink-0 bg-[#0f172a] text-white h-full flex flex-col transition-all duration-300 ease-in-out
        ${collapsed ? 'w-16' : 'w-56'}`}
    >
      {/* Toggle button inside sidebar - only shown at top when collapsed */}
      {collapsed && (
        <div className="flex items-center justify-center p-3 border-b border-white/10">
          <button
            onClick={() => setCollapsed(false)}
            className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors focus:outline-none"
            title="Expand sidebar"
          >
            <ArrowRightStartOnRectangleIcon className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* User avatar and Toggle button (when expanded) */}
      {user && (
        <div className={`flex items-center gap-3 px-3 py-4 border-b border-white/10 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-9 h-9 rounded-full bg-blue-700 border border-blue-400/40 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
            {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1.5">
                <span
                  className="text-sm font-semibold text-white truncate"
                  title={`${user.firstName || ''} ${user.lastName || ''}`.trim()}
                >
                  {user.firstName} {user.lastName}
                </span>
                <button
                  onClick={() => setCollapsed(true)}
                  className="p-1 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors focus:outline-none flex-shrink-0"
                  title="Collapse sidebar"
                >
                  <ArrowLeftStartOnRectangleIcon className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-gray-400 truncate mt-0.5" title={user.emailId || ''}>
                {user.emailId || ''}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Nav links */}
      <nav className="flex flex-col gap-1 px-2 pt-3 pb-4 flex-1 overflow-y-auto">
        {/* Base Menus */}
        {baseMenus.map((item) => renderNavLink(item))}

        {/* Loading State */}
        {loading && !collapsed && (
          <div className="px-3 py-4 text-xs text-gray-500 animate-pulse">Loading menus...</div>
        )}

        {/* Dynamic Menus from DB & Hardcoded Modules (Only showing those with 'View' permission) */}
        {!loading && allModules.map((module) => {
          if (!module || !module.moduleName) return null;
          // Filter screens that user can view, or show all if user is admink@gnail.com
          const viewableScreens = (module.screens || []).filter(s => s && (s.canView || user?.emailId === 'admink@gnail.com'));
          
          // If no screens are viewable in this module, hide it
          if (viewableScreens.length === 0) return null;

          const isOpen = openMenus[module.moduleName];
          const isSubActive = viewableScreens.some(sub => active(sub?.screenUrl));
          const Icon = module.Icon || ClipboardDocumentListIcon; // Default icon for dynamic modules
          
          return (
            <div key={module.moduleId || module.moduleName} className="flex flex-col mt-1">
              <button
                onClick={() => handleMainMenuClick(module.moduleName)}
                onDoubleClick={() => {
                  if (!collapsed) {
                    setOpenMenus(prev => ({ ...prev, [module.moduleName]: false }));
                  }
                }}
                title={module.moduleName}
                className={`w-full flex items-center justify-between rounded-lg px-2.5 py-2.5 text-sm font-medium transition-all duration-150 focus:outline-none
                  ${isSubActive 
                    ? 'text-white bg-white/5' 
                    : 'text-gray-400 hover:bg-white/10 hover:text-white'}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {!collapsed && <span className="truncate">{module.moduleName}</span>}
                </div>
                {!collapsed && (
                  <svg
                    className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                )}
              </button>
              {/* Submenu items */}
              {isOpen && !collapsed && (
                <div className="pl-6 flex flex-col gap-1 mt-1 mb-2 transition-all duration-300">
                  {viewableScreens.map((sub) => {
                    if (!sub || !sub.screenUrl) return null;
                    const isActive = active(sub.screenUrl);
                    return (
                      <Link
                        key={sub.screenId || sub.screenUrl}
                        to={sub.screenUrl}
                        title={sub.screenName}
                        className={`flex items-center gap-3 rounded-lg px-2.5 py-2 text-xs font-semibold transition-all duration-150
                          ${isActive
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                      >
                        <span className="truncate">{sub.screenName}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* Additional Standalone Links */}
        {bottomMenus.map((item) => renderNavLink(item, 'mt-1'))}

      </nav>
    </aside>
  );
}