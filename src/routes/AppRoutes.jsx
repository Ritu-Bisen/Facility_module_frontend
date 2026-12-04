import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import NotFound from '../pages/NotFound';
import UnauthorizedPage from '../pages/UnauthorizedPage';
import ProtectedRoute from './ProtectedRoute';
import WardIssuesPage from '../pages/WardIssuesPage';
import AddWardIssuePage from '../pages/AddWardIssuePage';
import AyushWardIssuePage from '../pages/AyushWardIssuePage';
import AddAyushWardIssuePage from '../pages/AddAyushWardIssuePage';
import PrintWardIssuePage from '../pages/PrintWardIssuePage';
import Header from '../components/layout/Header';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';
import FacilityStockItemWisePage from '../pages/FacilityStockItemWisePage';
import FacilityStockBatchWise from '../pages/FacilityStockBatchWise';
import MonthlyIndentPage from '../pages/MonthlyIndentPage';
import AddMonthlyIndentPage from '../pages/AddMonthlyIndentPage';
import AddMonthlyIndentMCPage from '../pages/AddMonthlyIndentMCPage';
import PrintMonthlyIndentPage from '../pages/PrintMonthlyIndentPage';
import WarehouseStockPage from '../pages/WarehouseStockPage';
import WarehouseReceiptFAC from '../pages/WarehouseReceiptFAC';
import FacilityReceiptViewFAC from '../pages/FacilityReceiptViewFAC';
import NocApprovalPage from '../pages/NocApprovalPage';
import ShcIndentApprovalFAC from '../pages/ShcIndentApprovalFAC';
import ShcIndentItemsFAC from '../pages/ShcIndentItemsFAC';
import InterFacilityIssueFAC from '../pages/InterFacilityIssueFAC';
import AddInterFacilityIssueFAC from '../pages/AddInterFacilityIssueFAC';
import InterFacilityReceiptsFAC from '../pages/InterFacilityReceiptsFAC';
import AddInterFacilityReceiptFAC from '../pages/AddInterFacilityReceiptFAC';
import BreakageVoucherMain from '../pages/BreakageVoucherMain';
import BreakageVoucherItems from '../pages/BreakageVoucherItems';
import PrintBreakageVoucherPage from '../pages/PrintBreakageVoucherPage';
import StockDashboard from '../pages/StockDashboard';
import AamFacilityPerformanceMonitoringPage from '../pages/AamFacilityPerformanceMonitoringPage';
import AnalyticalDashboardPage from '../pages/AnalyticalDashboardPage';
import { ANALYTICAL_DASHBOARDS } from '../config/analyticalDashboards';
import FacilityWardsPage from '../pages/FacilityWardsPage';
import FacilityInformationPage from '../pages/FacilityInformationPage';
import StorageLocationPage from '../pages/StorageLocationPage';
import SpLocationPage from '../pages/SpLocationPage';
import DoctorInformationPage from '../pages/DoctorInformationPage';
import ShcInterFacilityTransferPage from '../pages/ShcInterFacilityTransferPage';
import AddShcInterFacilityTransferPage from '../pages/AddShcInterFacilityTransferPage';
import AddShcIssueDirectPage from '../pages/AddShcIssueDirectPage';
import IndentToOtherFacilityPage from '../pages/IndentToOtherFacilityPage';
import AddIndentToOtherFacilityPage from '../pages/AddIndentToOtherFacilityPage';
import PrintIndentToOtherFacilityPage from '../pages/PrintIndentToOtherFacilityPage';
import InterFacilityIssueAgainstOnlineIndentPage from '../pages/InterFacilityIssueAgainstOnlineIndentPage';
import OnlineTransferItemsPage from '../pages/OnlineTransferItemsPage';
import StockRegisterPage from '../pages/StockRegisterPage';
import AnnualIndentDistributionPage from '../pages/AnnualIndentDistributionPage';
import RoleAccessManagementPage from '../pages/RoleAccessManagementPage';

import FacHoldBatchReport from '../pages/FacHoldBatchReport';
import MasBudget from '../pages/local-purchase/MasBudget';
import LocalSupplierMaster from '../pages/local-purchase/LocalSupplierMaster';
import ContractsPage from '../pages/local-purchase/ContractsPage';
import AddContractPage from '../pages/local-purchase/AddContractPage';
import TenderEntryPage from '../pages/local-purchase/TenderEntryPage';
import SupplyOrdersPage from '../pages/local-purchase/SupplyOrdersPage';
import AddSupplyOrderPage from '../pages/local-purchase/AddSupplyOrderPage';
import AyushLocalPurchasePage from '../pages/local-purchase/AyushLocalPurchasePage';
import AddAyushLocalPurchasePage from '../pages/local-purchase/AddAyushLocalPurchasePage';
import ReceiptsFromSupplierPage from '../pages/local-purchase/ReceiptsFromSupplierPage';
import ReceiptPage from '../pages/local-purchase/ReceiptPage';
import LocalItemsPage from '../pages/local-purchase/LocalItemsPage';
import NocCancellationPage from '../pages/local-purchase/NocCancellationPage';
import NocCancellationItemsPage from '../pages/local-purchase/NocCancellationItemsPage';
import NocLpDetailsPage from '../pages/local-purchase/NocLpDetailsPage';
import PoAgainstNocPage from '../pages/local-purchase/PoAgainstNocPage';
import McHospitalAiVsIssuancePage from '../pages/annual-indent/McHospitalAiVsIssuancePage';
import MedicalCollegeAiPage from '../pages/annual-indent/MedicalCollegeAiPage';
import DownloadAiFormatPage from '../pages/annual-indent/DownloadAiFormatPage';
import DownloadNonEdlFormatPage from '../pages/annual-indent/DownloadNonEdlFormatPage';
import DownloadReagentNonEdlFormatPage from '../pages/annual-indent/DownloadReagentNonEdlFormatPage';
import UploadForwardIndentPage from '../pages/annual-indent/UploadForwardIndentPage';
import UploadForwardDhIndentPage from '../pages/annual-indent/UploadForwardDhIndentPage';
import UploadForwardNonEdlIndentPage from '../pages/annual-indent/UploadForwardNonEdlIndentPage';
import UploadForwardReagentIndentPage from '../pages/annual-indent/UploadForwardReagentIndentPage';
import CreateReagentAnnualIndentPage from '../pages/annual-indent/CreateReagentAnnualIndentPage';
import CreateNonEdlAnnualIndentPage from '../pages/annual-indent/CreateNonEdlAnnualIndentPage';
import CreateAnnualIndentPage from '../pages/annual-indent/CreateAnnualIndentPage';
import CreateAnnualIndentAyushPage from '../pages/annual-indent/CreateAnnualIndentAyushPage';
import CreateAnnualIndentDhPage from '../pages/annual-indent/CreateAnnualIndentDhPage';
import DaoApprovalPage from '../pages/annual-indent/DaoApprovalPage';
import ChcApprovalPage from '../pages/annual-indent/ChcApprovalPage';
import ChcStatusReportPage from '../pages/annual-indent/ChcStatusReportPage';
import DaoStatusReportPage from '../pages/annual-indent/DaoStatusReportPage';
import CmhoStatusReportPage from '../pages/annual-indent/CmhoStatusReportPage';
import CmhoApprovalPage from '../pages/annual-indent/CmhoApprovalPage';
import BmoApprovedStatusPage from '../pages/annual-indent/BmoApprovedStatusPage';
import CmhoPreapprovalReportPage from '../pages/annual-indent/CmhoPreapprovalReportPage';
import ApprovedIndentReportPage from '../pages/annual-indent/ApprovedIndentReportPage';
import ChcPreapprovalReportPage from '../pages/annual-indent/ChcPreapprovalReportPage';
import DaoItemWiseAiPage from '../pages/annual-indent/DaoItemWiseAiPage';
import CgmscReceiptDrugWisePage from '../pages/reports/CgmscReceiptDrugWisePage';
import CgmscReceiptBatchWisePage from '../pages/reports/CgmscReceiptBatchWisePage';
import DateWiseFacilityIssuePage from '../pages/reports/DateWiseFacilityIssuePage';
import ReturnToWarehousePage from '../pages/return-to-warehouse/ReturnToWarehousePage';
import ReturnToWarehouseItemsPage from '../pages/return-to-warehouse/ReturnToWarehouseItemsPage';
import FreezRcDetailsPage from '../pages/reagent-indent/FreezRcDetailsPage';
import ReagentIndentWarehousePage from '../pages/reagent-indent/ReagentIndentWarehousePage';
import AddReagentIndentPage from '../pages/reagent-indent/AddReagentIndentPage';
import ProgramIndentListPage from '../pages/program-indent/ProgramIndentListPage';
import CreateProgramIndentPage from '../pages/program-indent/CreateProgramIndentPage';
import OpeningStockPage from '../pages/OpeningStockPage';
import FacilityReceiptManualPage from '../pages/FacilityReceiptManualPage';
import SpecialReceiptListPage from '../pages/SpecialReceiptListPage';
import SpecialReceiptEntryPage from '../pages/SpecialReceiptEntryPage';
import ExpiryVoucherListPage from '../pages/ExpiryVoucherListPage';
import ExpiryVoucherEntryPage from '../pages/ExpiryVoucherEntryPage';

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
  );
}