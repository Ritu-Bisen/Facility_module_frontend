import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import NotFound from '../pages/NotFound';
import UnauthorizedPage from '../pages/UnauthorizedPage';
import ProtectedRoute from './ProtectedRoute';
import Header from '../components/layout/Header';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';
import { ANALYTICAL_DASHBOARDS } from '../config/analyticalDashboards';

const WardIssuesPage = lazy(() => import('../pages/WardIssuesPage'));
const AddWardIssuePage = lazy(() => import('../pages/AddWardIssuePage'));
const WardIssueBacklogsPage = lazy(() => import('../pages/WardIssueBacklogsPage'));
const AddWardIssueBacklogPage = lazy(() => import('../pages/AddWardIssueBacklogPage'));
const PrintWardIssueBacklogPage = lazy(() => import('../pages/PrintWardIssueBacklogPage'));
const AyushWardIssuePage = lazy(() => import('../pages/AyushWardIssuePage'));
const AddAyushWardIssuePage = lazy(() => import('../pages/AddAyushWardIssuePage'));
const PrintWardIssuePage = lazy(() => import('../pages/PrintWardIssuePage'));
const FacilityStockItemWisePage = lazy(() => import('../pages/FacilityStockItemWisePage'));
const FacilityStockBatchWise = lazy(() => import('../pages/FacilityStockBatchWise'));
const MonthlyIndentPage = lazy(() => import('../pages/MonthlyIndentPage'));
const AddMonthlyIndentPage = lazy(() => import('../pages/AddMonthlyIndentPage'));
const AddMonthlyIndentMCPage = lazy(() => import('../pages/AddMonthlyIndentMCPage'));
const PrintMonthlyIndentPage = lazy(() => import('../pages/PrintMonthlyIndentPage'));
const WarehouseStockPage = lazy(() => import('../pages/WarehouseStockPage'));
const WarehouseReceiptFAC = lazy(() => import('../pages/WarehouseReceiptFAC'));
const FacilityReceiptViewFAC = lazy(() => import('../pages/FacilityReceiptViewFAC'));
const NocApprovalPage = lazy(() => import('../pages/NocApprovalPage'));
const ShcIndentApprovalFAC = lazy(() => import('../pages/ShcIndentApprovalFAC'));
const ShcIndentItemsFAC = lazy(() => import('../pages/ShcIndentItemsFAC'));
const InterFacilityIssueFAC = lazy(() => import('../pages/InterFacilityIssueFAC'));
const AddInterFacilityIssueFAC = lazy(() => import('../pages/AddInterFacilityIssueFAC'));
const InterFacilityReceiptsFAC = lazy(() => import('../pages/InterFacilityReceiptsFAC'));
const AddInterFacilityReceiptFAC = lazy(() => import('../pages/AddInterFacilityReceiptFAC'));
const BreakageVoucherMain = lazy(() => import('../pages/BreakageVoucherMain'));
const BreakageVoucherItems = lazy(() => import('../pages/BreakageVoucherItems'));
const PrintBreakageVoucherPage = lazy(() => import('../pages/PrintBreakageVoucherPage'));
const StockDashboard = lazy(() => import('../pages/StockDashboard'));
const AamFacilityPerformanceMonitoringPage = lazy(() => import('../pages/AamFacilityPerformanceMonitoringPage'));
const AnalyticalDashboardPage = lazy(() => import('../pages/AnalyticalDashboardPage'));
const FacilityWardsPage = lazy(() => import('../pages/FacilityWardsPage'));
const FacilityInformationPage = lazy(() => import('../pages/FacilityInformationPage'));
const StorageLocationPage = lazy(() => import('../pages/StorageLocationPage'));
const SpLocationPage = lazy(() => import('../pages/SpLocationPage'));
const DoctorInformationPage = lazy(() => import('../pages/DoctorInformationPage'));
const ShcInterFacilityTransferPage = lazy(() => import('../pages/ShcInterFacilityTransferPage'));
const AddShcInterFacilityTransferPage = lazy(() => import('../pages/AddShcInterFacilityTransferPage'));
const AddShcIssueDirectPage = lazy(() => import('../pages/AddShcIssueDirectPage'));
const IndentToOtherFacilityPage = lazy(() => import('../pages/IndentToOtherFacilityPage'));
const AddIndentToOtherFacilityPage = lazy(() => import('../pages/AddIndentToOtherFacilityPage'));
const PrintIndentToOtherFacilityPage = lazy(() => import('../pages/PrintIndentToOtherFacilityPage'));
const InterFacilityIssueAgainstOnlineIndentPage = lazy(() => import('../pages/InterFacilityIssueAgainstOnlineIndentPage'));
const OnlineTransferItemsPage = lazy(() => import('../pages/OnlineTransferItemsPage'));
const StockRegisterPage = lazy(() => import('../pages/StockRegisterPage'));
const AnnualIndentDistributionPage = lazy(() => import('../pages/AnnualIndentDistributionPage'));
const RoleAccessManagementPage = lazy(() => import('../pages/RoleAccessManagementPage'));

const FacHoldBatchReport = lazy(() => import('../pages/FacHoldBatchReport'));
const MasBudget = lazy(() => import('../pages/local-purchase/MasBudget'));
const LocalSupplierMaster = lazy(() => import('../pages/local-purchase/LocalSupplierMaster'));
const ContractsPage = lazy(() => import('../pages/local-purchase/ContractsPage'));
const AddContractPage = lazy(() => import('../pages/local-purchase/AddContractPage'));
const TenderEntryPage = lazy(() => import('../pages/local-purchase/TenderEntryPage'));
const SupplyOrdersPage = lazy(() => import('../pages/local-purchase/SupplyOrdersPage'));
const AddSupplyOrderPage = lazy(() => import('../pages/local-purchase/AddSupplyOrderPage'));
const AyushLocalPurchasePage = lazy(() => import('../pages/local-purchase/AyushLocalPurchasePage'));
const AddAyushLocalPurchasePage = lazy(() => import('../pages/local-purchase/AddAyushLocalPurchasePage'));
const ReceiptsFromSupplierPage = lazy(() => import('../pages/local-purchase/ReceiptsFromSupplierPage'));
const ReceiptPage = lazy(() => import('../pages/local-purchase/ReceiptPage'));
const LocalItemsPage = lazy(() => import('../pages/local-purchase/LocalItemsPage'));
const NocCancellationPage = lazy(() => import('../pages/local-purchase/NocCancellationPage'));
const NocCancellationItemsPage = lazy(() => import('../pages/local-purchase/NocCancellationItemsPage'));
const NocLpDetailsPage = lazy(() => import('../pages/local-purchase/NocLpDetailsPage'));
const PoAgainstNocPage = lazy(() => import('../pages/local-purchase/PoAgainstNocPage'));
const McHospitalAiVsIssuancePage = lazy(() => import('../pages/annual-indent/McHospitalAiVsIssuancePage'));
const MedicalCollegeAiPage = lazy(() => import('../pages/annual-indent/MedicalCollegeAiPage'));
const DownloadAiFormatPage = lazy(() => import('../pages/annual-indent/DownloadAiFormatPage'));
const DownloadNonEdlFormatPage = lazy(() => import('../pages/annual-indent/DownloadNonEdlFormatPage'));
const DownloadReagentNonEdlFormatPage = lazy(() => import('../pages/annual-indent/DownloadReagentNonEdlFormatPage'));
const UploadForwardIndentPage = lazy(() => import('../pages/annual-indent/UploadForwardIndentPage'));
const UploadForwardDhIndentPage = lazy(() => import('../pages/annual-indent/UploadForwardDhIndentPage'));
const UploadForwardNonEdlIndentPage = lazy(() => import('../pages/annual-indent/UploadForwardNonEdlIndentPage'));
const UploadForwardReagentIndentPage = lazy(() => import('../pages/annual-indent/UploadForwardReagentIndentPage'));
const CreateReagentAnnualIndentPage = lazy(() => import('../pages/annual-indent/CreateReagentAnnualIndentPage'));
const CreateNonEdlAnnualIndentPage = lazy(() => import('../pages/annual-indent/CreateNonEdlAnnualIndentPage'));
const CreateAnnualIndentPage = lazy(() => import('../pages/annual-indent/CreateAnnualIndentPage'));
const CreateAnnualIndentAyushPage = lazy(() => import('../pages/annual-indent/CreateAnnualIndentAyushPage'));
const CreateAnnualIndentDhPage = lazy(() => import('../pages/annual-indent/CreateAnnualIndentDhPage'));
const DaoApprovalPage = lazy(() => import('../pages/annual-indent/DaoApprovalPage'));
const ChcApprovalPage = lazy(() => import('../pages/annual-indent/ChcApprovalPage'));
const ChcStatusReportPage = lazy(() => import('../pages/annual-indent/ChcStatusReportPage'));
const DaoStatusReportPage = lazy(() => import('../pages/annual-indent/DaoStatusReportPage'));
const CmhoStatusReportPage = lazy(() => import('../pages/annual-indent/CmhoStatusReportPage'));
const CmhoApprovalPage = lazy(() => import('../pages/annual-indent/CmhoApprovalPage'));
const BmoApprovedStatusPage = lazy(() => import('../pages/annual-indent/BmoApprovedStatusPage'));
const CmhoPreapprovalReportPage = lazy(() => import('../pages/annual-indent/CmhoPreapprovalReportPage'));
const ApprovedIndentReportPage = lazy(() => import('../pages/annual-indent/ApprovedIndentReportPage'));
const ChcPreapprovalReportPage = lazy(() => import('../pages/annual-indent/ChcPreapprovalReportPage'));
const DaoItemWiseAiPage = lazy(() => import('../pages/annual-indent/DaoItemWiseAiPage'));
const CgmscReceiptDrugWisePage = lazy(() => import('../pages/reports/CgmscReceiptDrugWisePage'));
const CgmscReceiptBatchWisePage = lazy(() => import('../pages/reports/CgmscReceiptBatchWisePage'));
const DateWiseFacilityIssuePage = lazy(() => import('../pages/reports/DateWiseFacilityIssuePage'));
const ReturnToWarehousePage = lazy(() => import('../pages/return-to-warehouse/ReturnToWarehousePage'));
const ReturnToWarehouseItemsPage = lazy(() => import('../pages/return-to-warehouse/ReturnToWarehouseItemsPage'));
const FreezRcDetailsPage = lazy(() => import('../pages/reagent-indent/FreezRcDetailsPage'));
const ReagentIndentWarehousePage = lazy(() => import('../pages/reagent-indent/ReagentIndentWarehousePage'));
const AddReagentIndentPage = lazy(() => import('../pages/reagent-indent/AddReagentIndentPage'));
const ProgramIndentListPage = lazy(() => import('../pages/program-indent/ProgramIndentListPage'));
const CreateProgramIndentPage = lazy(() => import('../pages/program-indent/CreateProgramIndentPage'));
const OpeningStockPage = lazy(() => import('../pages/OpeningStockPage'));
const FacilityReceiptManualPage = lazy(() => import('../pages/FacilityReceiptManualPage'));
const SpecialReceiptListPage = lazy(() => import('../pages/SpecialReceiptListPage'));
const SpecialReceiptEntryPage = lazy(() => import('../pages/SpecialReceiptEntryPage'));
const ExpiryVoucherListPage = lazy(() => import('../pages/ExpiryVoucherListPage'));
const ExpiryVoucherEntryPage = lazy(() => import('../pages/ExpiryVoucherEntryPage'));

function RouteLoader() {
  return (
    <div className="flex items-center justify-center h-screen bg-slate-50">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-slate-200 border-t-emerald-600 rounded-full animate-spin" />
        <span className="text-xs font-semibold text-slate-500">Loading page...</span>
      </div>
    </div>
  );
}

function PlaceholderPage({ title, description, children }) {
  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto space-y-6">
              <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
              <p className="text-gray-600">{description}</p>
              {children}
            </div>
          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <DashboardPage />
        </ProtectedRoute>
      } />
      <Route path="/masters/facility-wards" element={
        <ProtectedRoute>
          <FacilityWardsPage />
        </ProtectedRoute>
      } />
      <Route path="/masters/facility-information" element={
        <ProtectedRoute>
          <FacilityInformationPage />
        </ProtectedRoute>
      } />
      <Route path="/masters/storage-location" element={
        <ProtectedRoute>
          <StorageLocationPage />
        </ProtectedRoute>
      } />
      <Route path="/masters/special-receipt-location" element={
        <ProtectedRoute>
          <SpLocationPage />
        </ProtectedRoute>
      } />
      <Route path="/masters/doctor-information" element={
        <ProtectedRoute>
          <DoctorInformationPage />
        </ProtectedRoute>
      } />
      <Route path="/masters/role-access-management" element={
        <ProtectedRoute>
          <RoleAccessManagementPage />
        </ProtectedRoute>
      } />
      <Route path="/stock-dashboard" element={
        <ProtectedRoute>
          <StockDashboard />
        </ProtectedRoute>
      } />
      <Route path="/aam-facility-performance-monitoring" element={
        <ProtectedRoute>
          <AamFacilityPerformanceMonitoringPage />
        </ProtectedRoute>
      } />
      {ANALYTICAL_DASHBOARDS.map((dash) => (
        <Route
          key={dash.key}
          path={dash.path}
          element={
            <ProtectedRoute>
              <AnalyticalDashboardPage key={dash.key} dashboardKey={dash.key} />
            </ProtectedRoute>
          }
        />
      ))}
      <Route path="/store/facility-stock-item-wise" element={
        <ProtectedRoute>
          <FacilityStockItemWisePage />
        </ProtectedRoute>
      } />
      <Route path="/store/warehouse-stock" element={
        <ProtectedRoute>
          <WarehouseStockPage />
        </ProtectedRoute>
      } />

      <Route path="/stock-register" element={
        <ProtectedRoute>
          <StockRegisterPage />
        </ProtectedRoute>
      } />

      <Route path="/annual-indent-distribution" element={
        <ProtectedRoute>
          <AnnualIndentDistributionPage />
        </ProtectedRoute>
      } />

      <Route path="/store/facility-stock-batch-wise" element={
        <ProtectedRoute>
          <FacilityStockBatchWise />
        </ProtectedRoute>
      } />
      <Route path="/reports" element={
        <ProtectedRoute>
          <PlaceholderPage title="Reports & Analytics" description="Generate and view detailed facility inventory consumption, issue summary reports, and stock balances." />
        </ProtectedRoute>
      } />
      <Route path="/ward-issues" element={
        <ProtectedRoute>
          <WardIssuesPage />
        </ProtectedRoute>
      } />
      <Route path="/ward-issue-backlogs" element={
        <ProtectedRoute>
          <WardIssueBacklogsPage />
        </ProtectedRoute>
      } />
      <Route path="/ward-issue-backlogs/add" element={
        <ProtectedRoute>
          <AddWardIssueBacklogPage />
        </ProtectedRoute>
      } />
      <Route path="/ward-issue-backlogs/print/:id" element={
        <ProtectedRoute>
          <PrintWardIssueBacklogPage />
        </ProtectedRoute>
      } />
      <Route path="/ayush-ward-issue" element={
        <ProtectedRoute>
          <AyushWardIssuePage />
        </ProtectedRoute>
      } />
      <Route path="/ayush-ward-issue/add" element={
        <ProtectedRoute>
          <AddAyushWardIssuePage />
        </ProtectedRoute>
      } />
      <Route path="/ayush-ward-issue/edit/:id" element={
        <ProtectedRoute>
          <AddAyushWardIssuePage />
        </ProtectedRoute>
      } />
      <Route path="/return-to-warehouse" element={
        <ProtectedRoute>
          <ReturnToWarehousePage />
        </ProtectedRoute>
      } />
      <Route path="/return-to-warehouse/create" element={
        <ProtectedRoute>
          <ReturnToWarehouseItemsPage mode="Create" />
        </ProtectedRoute>
      } />
      <Route path="/return-to-warehouse/edit/:id" element={
        <ProtectedRoute>
          <ReturnToWarehouseItemsPage mode="Edit" />
        </ProtectedRoute>
      } />
      <Route path="/return-to-warehouse/view/:id" element={
        <ProtectedRoute>
          <ReturnToWarehouseItemsPage mode="View" />
        </ProtectedRoute>
      } />

      <Route path="/ward-issues/add" element={
        <ProtectedRoute>
          <AddWardIssuePage />
        </ProtectedRoute>
      } />
      <Route path="/ward-issues/print/:id" element={
        <ProtectedRoute>
          <PrintWardIssuePage />
        </ProtectedRoute>
      } />
      <Route path="/indent/warehouse" element={
        <ProtectedRoute>
          <MonthlyIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/indent/warehouse/add" element={
        <ProtectedRoute>
          <AddMonthlyIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/indent/warehouse/add-mc" element={
        <ProtectedRoute>
          <AddMonthlyIndentMCPage />
        </ProtectedRoute>
      } />
      <Route path="/indent/warehouse/print/:id" element={
        <ProtectedRoute>
          <PrintMonthlyIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/indent/cmho-approval" element={
        <ProtectedRoute>
          <NocApprovalPage />
        </ProtectedRoute>
      } />
      <Route path="/noc-approval/send-cmho" element={
        <ProtectedRoute>
          <NocApprovalPage />
        </ProtectedRoute>
      } />
      <Route path="/indent/warehouse-receipts" element={
        <ProtectedRoute>
          <WarehouseReceiptFAC />
        </ProtectedRoute>
      } />
      <Route path="/indent/warehouse-receipts/view/:receiptId" element={
        <ProtectedRoute>
          <FacilityReceiptViewFAC />
        </ProtectedRoute>
      } />
      <Route path="/indent/shc-approval" element={
        <ProtectedRoute>
          <ShcIndentApprovalFAC />
        </ProtectedRoute>
      } />
      <Route path="/indent/shc-approval/:nocId" element={
        <ProtectedRoute>
          <ShcIndentItemsFAC />
        </ProtectedRoute>
      } />
      <Route path="/inter-facility-issue" element={
        <ProtectedRoute>
          <InterFacilityIssueFAC />
        </ProtectedRoute>
      } />
      <Route path="/inter-facility-issue/add" element={
        <ProtectedRoute>
          <AddInterFacilityIssueFAC />
        </ProtectedRoute>
      } />
      <Route path="/inter-facility-issue/edit/:id" element={
        <ProtectedRoute>
          <AddInterFacilityIssueFAC />
        </ProtectedRoute>
      } />
      <Route path="/inter-facility-receipt" element={
        <ProtectedRoute>
          <InterFacilityReceiptsFAC />
        </ProtectedRoute>
      } />
      <Route path="/inter-facility-receipt/add/:issueId" element={
        <ProtectedRoute>
          <AddInterFacilityReceiptFAC />
        </ProtectedRoute>
      } />
      <Route path="/inter-facility-receipt/edit/:facReceiptId" element={
        <ProtectedRoute>
          <AddInterFacilityReceiptFAC />
        </ProtectedRoute>
      } />
      <Route path="/indent-to-other-facility" element={
        <ProtectedRoute>
          <IndentToOtherFacilityPage />
        </ProtectedRoute>
      } />
      <Route path="/indent-to-other-facility/add" element={
        <ProtectedRoute>
          <AddIndentToOtherFacilityPage />
        </ProtectedRoute>
      } />
      <Route path="/indent-to-other-facility/print/:id" element={
        <ProtectedRoute>
          <PrintIndentToOtherFacilityPage />
        </ProtectedRoute>
      } />
      <Route path="/indent-to-other-facility/edit/:indentId" element={
        <ProtectedRoute>
          <AddIndentToOtherFacilityPage />
        </ProtectedRoute>
      } />
      <Route path="/inter-facility-issue-against-online-indent" element={
        <ProtectedRoute>
          <InterFacilityIssueAgainstOnlineIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/inter-facility-issue-online/items/add/:nocId" element={
        <ProtectedRoute>
          <OnlineTransferItemsPage />
        </ProtectedRoute>
      } />
      <Route path="/inter-facility-issue-online/items/edit/:issueId" element={
        <ProtectedRoute>
          <OnlineTransferItemsPage />
        </ProtectedRoute>
      } />
      <Route path="/inter-facility-shc-transfer" element={
        <ProtectedRoute>
          <ShcInterFacilityTransferPage />
        </ProtectedRoute>
      } />
      <Route path="/inter-facility-shc-transfer/direct-add" element={
        <ProtectedRoute>
          <AddShcIssueDirectPage />
        </ProtectedRoute>
      } />
      <Route path="/inter-facility-shc-transfer/add/:nocId" element={
        <ProtectedRoute>
          <AddShcInterFacilityTransferPage />
        </ProtectedRoute>
      } />
      <Route path="/inter-facility-shc-transfer/edit/:issueId" element={
        <ProtectedRoute>
          <AddShcInterFacilityTransferPage />
        </ProtectedRoute>
      } />
      <Route path="/breakage-voucher" element={
        <ProtectedRoute>
          <BreakageVoucherMain />
        </ProtectedRoute>
      } />
      <Route path="/breakage-voucher/create" element={
        <ProtectedRoute>
          <BreakageVoucherItems mode="Create" />
        </ProtectedRoute>
      } />
      <Route path="/breakage-voucher/edit/:id" element={
        <ProtectedRoute>
          <BreakageVoucherItems mode="Edit" />
        </ProtectedRoute>
      } />
      <Route path="/breakage-voucher/view/:id" element={
        <ProtectedRoute>
          <BreakageVoucherItems mode="View" />
        </ProtectedRoute>
      } />
      <Route path="/breakage-voucher/print/:id" element={
        <ProtectedRoute>
          <PrintBreakageVoucherPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/ReturnToWarehouserMain.aspx" element={
        <ProtectedRoute>
          <PlaceholderPage title="Return To Warehouse" description="This module is currently under development." />
        </ProtectedRoute>
      } />
      <Route path="/Facility/Reports/FacHoldBatchReport.aspx" element={
        <ProtectedRoute>
          <FacHoldBatchReport />
        </ProtectedRoute>
      } />
      <Route path="/local-purchase/mas-budget" element={
        <ProtectedRoute>
          <MasBudget />
        </ProtectedRoute>
      } />
      <Route path="/local-purchase/receipts-from-supplier" element={
        <ProtectedRoute>
          <ReceiptsFromSupplierPage />
        </ProtectedRoute>
      } />
      <Route path="/local-purchase/receipts/:mode/:id" element={
        <ProtectedRoute>
          <ReceiptPage />
        </ProtectedRoute>
      } />
      <Route path="/local-purchase/supplier-master" element={
        <ProtectedRoute>
          <LocalSupplierMaster />
        </ProtectedRoute>
      } />
      <Route path="/local-purchase/contracts" element={
        <ProtectedRoute>
          <ContractsPage />
        </ProtectedRoute>
      } />
      <Route path="/local-purchase/contracts/add" element={
        <ProtectedRoute>
          <AddContractPage />
        </ProtectedRoute>
      } />
      <Route path="/local-purchase/contracts/edit/:id" element={
        <ProtectedRoute>
          <AddContractPage />
        </ProtectedRoute>
      } />
      <Route path="/local-purchase/tenders" element={
        <ProtectedRoute>
          <TenderEntryPage />
        </ProtectedRoute>
      } />
      <Route path="/local-purchase/supply-orders" element={
        <ProtectedRoute>
          <SupplyOrdersPage />
        </ProtectedRoute>
      } />
      <Route path="/local-purchase/supply-orders/new" element={
        <ProtectedRoute>
          <AddSupplyOrderPage />
        </ProtectedRoute>
      } />
      <Route path="/local-purchase/supply-orders/edit/:id" element={
        <ProtectedRoute>
          <AddSupplyOrderPage />
        </ProtectedRoute>
      } />
      <Route path="/local-purchase/ayush-local-purchase" element={
        <ProtectedRoute>
          <AyushLocalPurchasePage />
        </ProtectedRoute>
      } />
      <Route path="/local-purchase/ayush-local-purchase/new" element={
        <ProtectedRoute>
          <AddAyushLocalPurchasePage />
        </ProtectedRoute>
      } />
      <Route path="/local-purchase/ayush-local-purchase/edit/:id" element={
        <ProtectedRoute>
          <AddAyushLocalPurchasePage />
        </ProtectedRoute>
      } />
      <Route path="/local-purchase/local-items" element={
        <ProtectedRoute>
          <LocalItemsPage />
        </ProtectedRoute>
      } />
      <Route path="/local-purchase/noc-cancellation" element={
        <ProtectedRoute>
          <NocCancellationPage />
        </ProtectedRoute>
      } />
      <Route path="/local-purchase/noc-cancellation/:id" element={
        <ProtectedRoute>
          <NocCancellationItemsPage />
        </ProtectedRoute>
      } />
      <Route path="/local-purchase/noc-lp-details" element={
        <ProtectedRoute>
          <NocLpDetailsPage />
        </ProtectedRoute>
      } />
      <Route path="/local-purchase/po-against-noc" element={
        <ProtectedRoute>
          <PoAgainstNocPage />
        </ProtectedRoute>
      } />
      <Route path="/annual-indent/mc-hospital-ai-vs-issuance" element={
        <ProtectedRoute>
          <McHospitalAiVsIssuancePage />
        </ProtectedRoute>
      } />
      <Route path="/annual-indent/medical-college-ai" element={
        <ProtectedRoute>
          <MedicalCollegeAiPage />
        </ProtectedRoute>
      } />
      <Route path="/annual-indent/download-format" element={
        <ProtectedRoute>
          <DownloadAiFormatPage />
        </ProtectedRoute>
      } />
      <Route path="/non-edl-annual-indent/download-format" element={
        <ProtectedRoute>
          <DownloadNonEdlFormatPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/DownloadNonEdlFormat.aspx" element={
        <ProtectedRoute>
          <DownloadNonEdlFormatPage />
        </ProtectedRoute>
      } />
      <Route path="/DownloadNonEdlFormat.aspx" element={
        <ProtectedRoute>
          <DownloadNonEdlFormatPage />
        </ProtectedRoute>
      } />
      <Route path="/non-edl-annual-indent/download-reagent-format" element={
        <ProtectedRoute>
          <DownloadReagentNonEdlFormatPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/AnualindentDownloadExcelRegeant.aspx" element={
        <ProtectedRoute>
          <DownloadReagentNonEdlFormatPage />
        </ProtectedRoute>
      } />
      <Route path="/AnualindentDownloadExcelRegeant.aspx" element={
        <ProtectedRoute>
          <DownloadReagentNonEdlFormatPage />
        </ProtectedRoute>
      } />
      <Route path="/AnualIndent/AnualindentDownloadExcelRegeant.aspx" element={
        <ProtectedRoute>
          <DownloadReagentNonEdlFormatPage />
        </ProtectedRoute>
      } />
      <Route path="/DownloadReagentNonEdlFormat.aspx" element={
        <ProtectedRoute>
          <DownloadReagentNonEdlFormatPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/DownloadReagentNonEdlFormat.aspx" element={
        <ProtectedRoute>
          <DownloadReagentNonEdlFormatPage />
        </ProtectedRoute>
      } />
      <Route path="/non-edl-annual-indent/upload-forward" element={
        <ProtectedRoute>
          <UploadForwardNonEdlIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/NONEDLAnualindentMain.aspx" element={
        <ProtectedRoute>
          <UploadForwardNonEdlIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/NONEDLAnualindentMain.aspx" element={
        <ProtectedRoute>
          <UploadForwardNonEdlIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/non-edl-annual-indent/create" element={
        <ProtectedRoute>
          <CreateNonEdlAnnualIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/NONEDLAnualItemIndent.aspx" element={
        <ProtectedRoute>
          <CreateNonEdlAnnualIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/NONEDLAnualItemIndent.aspx" element={
        <ProtectedRoute>
          <CreateNonEdlAnnualIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/AnualIndent/NONEDLAnualItemIndent.aspx" element={
        <ProtectedRoute>
          <CreateNonEdlAnnualIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/non-edl-annual-indent/upload-forward-reagent" element={
        <ProtectedRoute>
          <UploadForwardReagentIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/REAGENTAnualindentMain.aspx" element={
        <ProtectedRoute>
          <UploadForwardReagentIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/REAGENTAnualindentMain.aspx" element={
        <ProtectedRoute>
          <UploadForwardReagentIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/AnualIndent/REAGENTAnualindentMain.aspx" element={
        <ProtectedRoute>
          <UploadForwardReagentIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/non-edl-annual-indent/create-reagent" element={
        <ProtectedRoute>
          <CreateReagentAnnualIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/REAGENTAnualItemIndent.aspx" element={
        <ProtectedRoute>
          <CreateReagentAnnualIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/REAGENTAnualItemIndent.aspx" element={
        <ProtectedRoute>
          <CreateReagentAnnualIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/AnualIndent/REAGENTAnualItemIndent.aspx" element={
        <ProtectedRoute>
          <CreateReagentAnnualIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/REAGENTAnualItemIndentDHS.aspx" element={
        <ProtectedRoute>
          <CreateReagentAnnualIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/REAGENTAnualItemIndentDHS.aspx" element={
        <ProtectedRoute>
          <CreateReagentAnnualIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/annual-indent/upload-forward" element={
        <ProtectedRoute>
          <UploadForwardIndentPage />
        </ProtectedRoute>
      } />
      {/* CHC Annual Indent Routes */}
      <Route path="/annual-indent/chc-approval" element={
        <ProtectedRoute>
          <ChcApprovalPage />
        </ProtectedRoute>
      } />
      <Route path="/AnualIndent/CHCApproval.aspx" element={
        <ProtectedRoute>
          <ChcApprovalPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/CHCApproval.aspx" element={
        <ProtectedRoute>
          <ChcApprovalPage />
        </ProtectedRoute>
      } />
      <Route path="/CHCApproval.aspx" element={
        <ProtectedRoute>
          <ChcApprovalPage />
        </ProtectedRoute>
      } />
      <Route path="/annual-indent/chc-status-report" element={
        <ProtectedRoute>
          <ChcStatusReportPage />
        </ProtectedRoute>
      } />
      <Route path="/CHCAnnualIndentStatus.aspx" element={
        <ProtectedRoute>
          <ChcStatusReportPage />
        </ProtectedRoute>
      } />
      <Route path="/AnualIndent/CHCAnnualIndentStatus.aspx" element={
        <ProtectedRoute>
          <ChcStatusReportPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/CHCAnnualIndentStatus.aspx" element={
        <ProtectedRoute>
          <ChcStatusReportPage />
        </ProtectedRoute>
      } />
      <Route path="/annual-indent/chc-preapproval-report" element={
        <ProtectedRoute>
          <ChcPreapprovalReportPage />
        </ProtectedRoute>
      } />
      <Route path="/AnualIndent/CHCPreapprovalReport.aspx" element={
        <ProtectedRoute>
          <ChcPreapprovalReportPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/CHCPreapprovalReport.aspx" element={
        <ProtectedRoute>
          <ChcPreapprovalReportPage />
        </ProtectedRoute>
      } />
      <Route path="/CHCPreapprovalReport.aspx" element={
        <ProtectedRoute>
          <ChcPreapprovalReportPage />
        </ProtectedRoute>
      } />
      {/* DAO Annual Indent Routes */}
      <Route path="/annual-indent/dao-approval" element={
        <ProtectedRoute>
          <DaoApprovalPage />
        </ProtectedRoute>
      } />
      <Route path="/AnualIndent/DAOApproval.aspx" element={
        <ProtectedRoute>
          <DaoApprovalPage />
        </ProtectedRoute>
      } />
      <Route path="/annual-indent/dao-status-report" element={
        <ProtectedRoute>
          <DaoStatusReportPage />
        </ProtectedRoute>
      } />
      <Route path="/AnualIndent/Reports/AyushDAOAnnualIndentStatus.aspx" element={
        <ProtectedRoute>
          <DaoStatusReportPage />
        </ProtectedRoute>
      } />
      {/* CMHO Annual Indent Status Report Routes */}
      <Route path="/annual-indent/cmho-status-report" element={
        <ProtectedRoute>
          <CmhoStatusReportPage />
        </ProtectedRoute>
      } />
      <Route path="/CMHOAnnualIndentStatus.aspx" element={
        <ProtectedRoute>
          <CmhoStatusReportPage />
        </ProtectedRoute>
      } />
      <Route path="/AnualIndent/CMHOAnnualIndentStatus.aspx" element={
        <ProtectedRoute>
          <CmhoStatusReportPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/CMHOAnnualIndentStatus.aspx" element={
        <ProtectedRoute>
          <CmhoStatusReportPage />
        </ProtectedRoute>
      } />

      {/* CMHO Approval of Forwarded Indents Routes (CMHOApprovalMain.aspx & CMHOApproval.aspx) */}
      <Route path="/annual-indent/cmho-approval" element={
        <ProtectedRoute>
          <CmhoApprovalPage />
        </ProtectedRoute>
      } />
      <Route path="/CMHOApprovalMain.aspx" element={
        <ProtectedRoute>
          <CmhoApprovalPage />
        </ProtectedRoute>
      } />
      <Route path="/AnualIndent/CMHOApprovalMain.aspx" element={
        <ProtectedRoute>
          <CmhoApprovalPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/CMHOApprovalMain.aspx" element={
        <ProtectedRoute>
          <CmhoApprovalPage />
        </ProtectedRoute>
      } />
      <Route path="/CMHOApproval.aspx" element={
        <ProtectedRoute>
          <CmhoApprovalPage />
        </ProtectedRoute>
      } />
      <Route path="/AnualIndent/CMHOApproval.aspx" element={
        <ProtectedRoute>
          <CmhoApprovalPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/CMHOApproval.aspx" element={
        <ProtectedRoute>
          <CmhoApprovalPage />
        </ProtectedRoute>
      } />
      <Route path="/SummaryCMHOApprovalReport.aspx" element={
        <ProtectedRoute>
          <CmhoApprovalPage />
        </ProtectedRoute>
      } />

      {/* CMHO BMO Approved Status Routes */}
      <Route path="/annual-indent/bmo-approved-status" element={
        <ProtectedRoute>
          <BmoApprovedStatusPage />
        </ProtectedRoute>
      } />
      <Route path="/PaindindAprovalOfBMOSatus.aspx" element={
        <ProtectedRoute>
          <BmoApprovedStatusPage />
        </ProtectedRoute>
      } />
      <Route path="/AnualIndent/PaindindAprovalOfBMOSatus.aspx" element={
        <ProtectedRoute>
          <BmoApprovedStatusPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/PaindindAprovalOfBMOSatus.aspx" element={
        <ProtectedRoute>
          <BmoApprovedStatusPage />
        </ProtectedRoute>
      } />
      <Route path="/AnualIndent/Reports/PaindindAprovalOfBMOSatus.aspx" element={
        <ProtectedRoute>
          <BmoApprovedStatusPage />
        </ProtectedRoute>
      } />

      {/* CMHO Preapproval Report Routes (DetailCMHOAprovalItemStatus.aspx) */}
      <Route path="/annual-indent/cmho-preapproval-report" element={
        <ProtectedRoute>
          <CmhoPreapprovalReportPage />
        </ProtectedRoute>
      } />
      <Route path="/DetailCMHOAprovalItemStatus.aspx" element={
        <ProtectedRoute>
          <CmhoPreapprovalReportPage />
        </ProtectedRoute>
      } />
      <Route path="/AnualIndent/DetailCMHOAprovalItemStatus.aspx" element={
        <ProtectedRoute>
          <CmhoPreapprovalReportPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/DetailCMHOAprovalItemStatus.aspx" element={
        <ProtectedRoute>
          <CmhoPreapprovalReportPage />
        </ProtectedRoute>
      } />

      {/* Approved Indent Report Routes (FacilityAnnualIndentApprovalStatus.aspx) */}
      <Route path="/annual-indent/approved-indent-report" element={
        <ProtectedRoute>
          <ApprovedIndentReportPage />
        </ProtectedRoute>
      } />
      <Route path="/FacilityAnnualIndentApprovalStatus.aspx" element={
        <ProtectedRoute>
          <ApprovedIndentReportPage />
        </ProtectedRoute>
      } />
      <Route path="/AnualIndent/FacilityAnnualIndentApprovalStatus.aspx" element={
        <ProtectedRoute>
          <ApprovedIndentReportPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/FacilityAnnualIndentApprovalStatus.aspx" element={
        <ProtectedRoute>
          <ApprovedIndentReportPage />
        </ProtectedRoute>
      } />
      <Route path="/annual-indent/dao-item-wise-ai" element={
        <ProtectedRoute>
          <DaoItemWiseAiPage />
        </ProtectedRoute>
      } />
      <Route path="/Anualindent/Reports/AyushDrugWiseAIReport.aspx" element={
        <ProtectedRoute>
          <DaoItemWiseAiPage />
        </ProtectedRoute>
      } />
      <Route path="/annual-indent/upload-forward-dh" element={
        <ProtectedRoute>
          <UploadForwardDhIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/AnualindentMain.aspx" element={
        <ProtectedRoute>
          <UploadForwardIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/AnualindentMain.aspx" element={
        <ProtectedRoute>
          <UploadForwardIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/annual-indent/create" element={
        <ProtectedRoute>
          <CreateAnnualIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/annual-indent/create-ayush" element={
        <ProtectedRoute>
          <CreateAnnualIndentAyushPage />
        </ProtectedRoute>
      } />
      <Route path="/annual-indent/create-dh" element={
        <ProtectedRoute>
          <CreateAnnualIndentDhPage />
        </ProtectedRoute>
      } />
      <Route path="/annual-indent/item-indent" element={
        <ProtectedRoute>
          <CreateAnnualIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/AnualItemIndent.aspx" element={
        <ProtectedRoute>
          <CreateAnnualIndentDhPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/AnualItemIndent.aspx" element={
        <ProtectedRoute>
          <CreateAnnualIndentDhPage />
        </ProtectedRoute>
      } />
      <Route path="/AYUSHAnualItemIndent.aspx" element={
        <ProtectedRoute>
          <CreateAnnualIndentAyushPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/AYUSHAnualItemIndent.aspx" element={
        <ProtectedRoute>
          <CreateAnnualIndentAyushPage />
        </ProtectedRoute>
      } />
      <Route path="/program-indent/list" element={
        <ProtectedRoute>
          <ProgramIndentListPage />
        </ProtectedRoute>
      } />
      <Route path="/program-indent/create" element={
        <ProtectedRoute>
          <CreateProgramIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/program-indent/edit/:id" element={
        <ProtectedRoute>
          <CreateProgramIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/ProgramIndentMain.aspx" element={
        <ProtectedRoute>
          <ProgramIndentListPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/ProgramIndentMain.aspx" element={
        <ProtectedRoute>
          <ProgramIndentListPage />
        </ProtectedRoute>
      } />
      <Route path="/reports/cgmsc-receipt-drug-wise" element={
        <ProtectedRoute>
          <CgmscReceiptDrugWisePage />
        </ProtectedRoute>
      } />
      <Route path="/reports/cgmsc-receipt-batch-wise" element={
        <ProtectedRoute>
          <CgmscReceiptBatchWisePage />
        </ProtectedRoute>
      } />
      <Route path="/reports/date-wise-facility-issue" element={
        <ProtectedRoute>
          <DateWiseFacilityIssuePage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/Reports/WHBatchBlockRport.aspx" element={
        <ProtectedRoute>
          <FacHoldBatchReport />
        </ProtectedRoute>
      } />
      <Route path="/reagent-indent/freez-rc-details" element={
        <ProtectedRoute>
          <FreezRcDetailsPage />
        </ProtectedRoute>
      } />
      <Route path="/reagent-indent/warehouse-indent" element={
        <ProtectedRoute>
          <ReagentIndentWarehousePage />
        </ProtectedRoute>
      } />
      <Route path="/reagent-indent/warehouse-indent/add" element={
        <ProtectedRoute>
          <AddReagentIndentPage />
        </ProtectedRoute>
      } />
      <Route path="/opening-stock" element={
        <ProtectedRoute>
          <OpeningStockPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/ManualReceiptsFAC.aspx" element={
        <ProtectedRoute>
          <OpeningStockPage />
        </ProtectedRoute>
      } />
      <Route path="/ManualReceiptsFAC.aspx" element={
        <ProtectedRoute>
          <OpeningStockPage />
        </ProtectedRoute>
      } />
      <Route path="/facility-receipt-manual" element={
        <ProtectedRoute>
          <FacilityReceiptManualPage />
        </ProtectedRoute>
      } />
      <Route path="/FacilityReceiptManual.aspx" element={
        <ProtectedRoute>
          <FacilityReceiptManualPage />
        </ProtectedRoute>
      } />
      <Route path="/OpStock.aspx" element={
        <ProtectedRoute>
          <FacilityReceiptManualPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/OpStock.aspx" element={
        <ProtectedRoute>
          <FacilityReceiptManualPage />
        </ProtectedRoute>
      } />
      <Route path="/special-receipt" element={
        <ProtectedRoute>
          <SpecialReceiptListPage />
        </ProtectedRoute>
      } />
      <Route path="/special-receipt/entry" element={
        <ProtectedRoute>
          <SpecialReceiptEntryPage />
        </ProtectedRoute>
      } />
      <Route path="/special-receipt-entry" element={
        <ProtectedRoute>
          <SpecialReceiptEntryPage />
        </ProtectedRoute>
      } />
      <Route path="/SPFacilityReceiptsOther.aspx" element={
        <ProtectedRoute>
          <SpecialReceiptListPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/SPFacilityReceiptsOther.aspx" element={
        <ProtectedRoute>
          <SpecialReceiptListPage />
        </ProtectedRoute>
      } />
      <Route path="/SPFacilityReceiptOther.aspx" element={
        <ProtectedRoute>
          <SpecialReceiptEntryPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/SPFacilityReceiptOther.aspx" element={
        <ProtectedRoute>
          <SpecialReceiptEntryPage />
        </ProtectedRoute>
      } />
      <Route path="/expiry-voucher" element={
        <ProtectedRoute>
          <ExpiryVoucherListPage />
        </ProtectedRoute>
      } />
      <Route path="/expiry-voucher/entry" element={
        <ProtectedRoute>
          <ExpiryVoucherEntryPage />
        </ProtectedRoute>
      } />
      <Route path="/ExpiresFAC.aspx" element={
        <ProtectedRoute>
          <ExpiryVoucherListPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/ExpiresFAC.aspx" element={
        <ProtectedRoute>
          <ExpiryVoucherListPage />
        </ProtectedRoute>
      } />
      <Route path="/ExpireFAC.aspx" element={
        <ProtectedRoute>
          <ExpiryVoucherEntryPage />
        </ProtectedRoute>
      } />
      <Route path="/Facility/ExpireFAC.aspx" element={
        <ProtectedRoute>
          <ExpiryVoucherEntryPage />
        </ProtectedRoute>
      } />
      <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}