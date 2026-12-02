export const ANALYTICAL_DASHBOARDS = [
  {
    key: 'facility-stock',
    screenId: 'ad_facility_stock',
    path: '/analytical-dashboard/facility-stock',
    title: 'Facility Stock',
    subtitle: 'Analytical Dashboard - Facility Stock',
    projectPath: '/@Catalog/users/sm.cgmsc@gmail.com/DHS - Stock Dashboard ',
    activeTabId: 'snapshot!canvas!5',
    params: ['PARAM_FACILITYID']
  },
  {
    key: 'facility-stock-monitoring-cmho',
    screenId: 'ad_facility_stock_monitoring_cmho',
    path: '/analytical-dashboard/facility-stock-monitoring-cmho',
    title: 'Facility Stock Monitoring (CMHO)',
    subtitle: 'Analytical Dashboard - Facility Stock Monitoring (CMHO)',
    projectPath: '/@Catalog/users/sm.cgmsc@gmail.com/DHS - Stock Dashboard ',
    activeTabId: 'snapshot!canvas!5',
    params: ['PARAM_WHID']
  },
  {
    key: 'facility-warehouse-stock-availability',
    screenId: 'ad_facility_wh_stock_availability_cmho',
    path: '/analytical-dashboard/facility-warehouse-stock-availability',
    title: 'Facility and Warehouse Stock Availability Status (CMHO)',
    subtitle: 'Analytical Dashboard - Facility and Warehouse Stock Availability Status (CMHO)',
    projectPath: '/@Catalog/users/sm.cgmsc@gmail.com/DHS Facility Stock ',
    activeTabId: 'snapshot!canvas!1',
    params: ['PARAM_WHID']
  },
  {
    key: 'facility-stock-vs-wh-stock',
    screenId: 'ad_facility_vs_wh_stock_fac',
    path: '/analytical-dashboard/facility-stock-vs-wh-stock',
    title: 'Facility Stock Vs. WH Stock (Fac)',
    subtitle: 'Analytical Dashboard - Facility Stock Vs. WH Stock (Fac)',
    projectPath: '/@Catalog/users/sm.cgmsc@gmail.com/DHS Facility Stock ',
    activeTabId: 'snapshot!canvas!1',
    params: ['PARAM_FACILITYID']
  },
  {
    key: 'drug-tracker',
    screenId: 'ad_drug_tracker',
    path: '/analytical-dashboard/drug-tracker',
    title: 'Drug Tracker (Item wise Stock)',
    subtitle: 'Analytical Dashboard - Drug Tracker (Item wise Stock)',
    projectPath: '/@Catalog/users/sm.cgmsc@gmail.com/DHS Facility Stock ',
    activeTabId: 'snapshot!canvas!3',
    params: ['PARAM_DISTRICTID']
  },
  {
    key: 'stock-availability-and-shortage',
    screenId: 'ad_stock_availability_shortage',
    path: '/analytical-dashboard/stock-availability-and-shortage',
    title: 'Stock Availability and Shortage',
    subtitle: 'Analytical Dashboard - Stock Availability and Shortage',
    projectPath: '/@Catalog/users/sm.cgmsc@gmail.com/DHS Facility Stock ',
    activeTabId: 'snapshot!canvas!4',
    params: ['PARAM_DISTRICTID', 'PARAM_WHID']
  },
  {
    key: 'indent-delivery-status',
    screenId: 'ad_indent_delivery_status',
    path: '/analytical-dashboard/indent-delivery-status',
    title: 'Indent Delivery Status',
    subtitle: 'Analytical Dashboard - Indent Delivery Status',
    projectPath: '/@Catalog/users/sm.cgmsc@gmail.com/Delivery Status',
    activeTabId: 'snapshot!canvas!2',
    params: []
  }
];

export const ANALYTICAL_DASHBOARD_BY_KEY = ANALYTICAL_DASHBOARDS.reduce((acc, item) => {
  acc[item.key] = item;
  return acc;
}, {});
