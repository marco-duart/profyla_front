import { type PropsWithChildren } from "react";
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { CandidateShell } from "../../components/CandidateShell";
import { StaffShell } from "../../components/StaffShell";
import { PlatformShell } from "../../components/PlatformShell";
import { RequireArea } from "../../components/RequireArea";
import { Splash } from "../../components/AuthCard";
import { NotFound } from "../../components/NotFound";
import { useAuth } from "../../hooks/useAuth";
import { CandidateDashboardPage } from "../../pages/CandidateDashboard";
import { CandidateApplicationsPage } from "../../pages/CandidateApplications";
import { CandidateApplicationDetailPage } from "../../pages/CandidateApplicationDetail";
import { CandidateAccountPage } from "../../pages/CandidateAccount";
import { CandidateCurriculumPage } from "../../pages/CandidateCurriculum";
import { CandidateCurriculumImportPage } from "../../pages/CandidateCurriculumImport";
import { CandidateOpportunitiesPage } from "../../pages/CandidateOpportunities";
import { CandidateAssessmentsPage } from "../../pages/CandidateAssessments";
import { CandidateDiscAssessmentPage } from "../../pages/CandidateDiscAssessment";
import { CandidateInDepthDiscAssessmentPage } from "../../pages/CandidateInDepthDiscAssessment";
import { CandidateEneagramaAssessmentPage } from "../../pages/CandidateEneagramaAssessment";
import { CandidateOpportunityDetailPage } from "../../pages/CandidateOpportunityDetail";
import { StaffHomePage } from "../../pages/StaffHome";
import { StaffCompanyPage } from "../../pages/StaffCompany";
import { StaffTeamPage } from "../../pages/StaffTeam";
import { StaffJobsPage } from "../../pages/StaffJobs";
import { StaffExamsPage } from "../../pages/StaffExams";
import { StaffFormsPage } from "../../pages/StaffForms";
import { StaffInterviewsPage } from "../../pages/StaffInterviews";
import { StaffHiringsPage } from "../../pages/StaffHirings";
import { StaffKanbanPage } from "../../pages/StaffKanban";
import { StaffAccountPage } from "../../pages/StaffAccount";
import { StaffAuditLogsPage } from "../../pages/StaffAuditLogs";
import { StaffComparePage } from "../../pages/StaffCompare";
import { StaffMetricsPage } from "../../pages/StaffMetrics";
import { StaffCandidateDetailPage } from "../../pages/StaffCandidateDetail";
import { StaffInDepthDiscReportPage } from "../../pages/StaffInDepthDiscReport";
import { StaffCandidatesPage } from "../../pages/StaffCandidates";
import { PlatformHomePage } from "../../pages/PlatformHome";
import { PlatformUsersPage } from "../../pages/PlatformUsers";
import { PlatformCatalogPage } from "../../pages/PlatformCatalog";
import { PublicCompanyJobsPage } from "../../pages/PublicCompanyJobs";
import { PublicJobDetailPage } from "../../pages/PublicJobDetail";
import { PublicJobsPage } from "../../pages/PublicJobs";
import { UnsubscribePage } from "../../pages/Unsubscribe";
import { LegalDocumentPage } from "../../pages/LegalDocument";
import { AccountDeletionPage } from "../../pages/AccountDeletion";
import { NovidadesPage } from "../../pages/Novidades";
import { CallbackPage } from "../../pages/Auth/CallbackPage";
import { ChooseAreaPage } from "../../pages/Auth/ChooseAreaPage";
import { CreateCompanyForm } from "../../pages/Auth/CreateCompanyForm";
import { EntryPage } from "../../pages/Auth/EntryPage";
import { HomeRedirect } from "../../pages/Auth/HomeRedirect";
import { ACCOUNT_DELETION_PATH } from "../../utils/account-deletion";

// Inside an already-protected shell: only the company administrator may open this page.
function AdminOnly({ children }: PropsWithChildren) {
  const { isCompanyAdmin } = useAuth();
  return isCompanyAdmin ? <>{children}</> : <Navigate to="/staff/home" replace />;
}

// `/`: quem já entrou vai para a sua área; quem não entrou vê a tela de entrada.
function RootRedirect() {
  const { status } = useAuth();
  if (status === "loading") return <Splash />;
  if (status === "signedIn") return <HomeRedirect />;
  return <Navigate to="/entrar" replace />;
}

function NewCompanyPage() {
  const navigate = useNavigate();
  return <CreateCompanyForm onBack={() => navigate(-1)} />;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/auth/callback" element={<CallbackPage />} />
        <Route path="/entrar" element={<EntryPage />} />
        <Route path="/escolher" element={<ChooseAreaPage />} />
        <Route
          path="/empresa/nova"
          element={
            <RequireArea area="account">
              <NewCompanyPage />
            </RequireArea>
          }
        />
        {/* Endereços antigos (e-mails e favoritos): não há mais tela de senha, a entrada é a do login único. */}
        <Route path="/login" element={<Navigate to="/entrar" replace />} />
        <Route path="/cadastro" element={<Navigate to="/entrar" replace />} />
        <Route path="/descadastro" element={<UnsubscribePage />} />
        <Route path="/vagas" element={<PublicJobsPage />} />
        <Route path="/vagas/:id" element={<PublicJobDetailPage />} />
        <Route path="/empresas/:id/vagas" element={<PublicCompanyJobsPage />} />
        <Route path="/privacidade" element={<LegalDocumentPage kind="privacy" />} />
        <Route path="/aviso-testes" element={<LegalDocumentPage kind="assessment_notice" />} />
        <Route path="/banco-de-talentos" element={<LegalDocumentPage kind="talent_pool" />} />
        <Route path={ACCOUNT_DELETION_PATH} element={<AccountDeletionPage />} />
        <Route
          path="/candidate"
          element={
            <RequireArea area="candidate">
              <CandidateShell />
            </RequireArea>
          }
        >
          <Route path="home" element={<CandidateDashboardPage />} />
          <Route path="applications" element={<CandidateApplicationsPage />} />
          <Route path="applications/:applicationId" element={<CandidateApplicationDetailPage />} />
          <Route path="account" element={<CandidateAccountPage />} />
          <Route path="curriculum" element={<CandidateCurriculumPage />} />
          <Route path="curriculum/import" element={<CandidateCurriculumImportPage />} />
          <Route path="opportunities" element={<CandidateOpportunitiesPage />} />
          <Route path="opportunities/:id" element={<CandidateOpportunityDetailPage />} />
          <Route path="assessments" element={<CandidateAssessmentsPage />} />
          <Route path="assessments/disc" element={<CandidateDiscAssessmentPage />} />
          <Route path="assessments/in-depth-disc" element={<CandidateInDepthDiscAssessmentPage />} />
          <Route path="assessments/eneagrama" element={<CandidateEneagramaAssessmentPage />} />
          <Route path="novidades" element={<NovidadesPage kit="candidate" />} />
          <Route index element={<Navigate to="home" replace />} />
          <Route path="*" element={<NotFound homePath="/candidate/home" homeLabel="Voltar ao início" />} />
        </Route>
        <Route
          path="/staff"
          element={
            <RequireArea area="company">
              <StaffShell />
            </RequireArea>
          }
        >
          <Route path="home" element={<StaffHomePage />} />
          <Route path="company" element={<StaffCompanyPage />} />
          <Route
            path="team"
            element={
              <AdminOnly>
                <StaffTeamPage />
              </AdminOnly>
            }
          />
          <Route path="jobs" element={<StaffJobsPage />} />
          <Route path="hirings" element={<StaffHiringsPage />} />
          <Route path="exams" element={<StaffExamsPage />} />
          <Route path="forms" element={<StaffFormsPage />} />
          <Route path="interviews" element={<StaffInterviewsPage />} />
          <Route path="kanban" element={<StaffKanbanPage />} />
          <Route path="metrics" element={<StaffMetricsPage />} />
          <Route
            path="audit"
            element={
              <AdminOnly>
                <StaffAuditLogsPage />
              </AdminOnly>
            }
          />
          <Route path="candidates" element={<StaffCandidatesPage />} />
          <Route path="candidates/compare" element={<StaffComparePage />} />
          <Route path="candidates/:id" element={<StaffCandidateDetailPage />} />
          <Route path="candidates/:id/in-depth-disc/:assessmentId" element={<StaffInDepthDiscReportPage />} />
          <Route path="novidades" element={<NovidadesPage kit="staff" />} />
          <Route path="account" element={<StaffAccountPage />} />
          <Route index element={<Navigate to="home" replace />} />
          <Route path="*" element={<NotFound homePath="/staff/home" homeLabel="Voltar ao painel" />} />
        </Route>
        <Route
          path="/platform"
          element={
            <RequireArea area="platform">
              <PlatformShell />
            </RequireArea>
          }
        >
          <Route path="home" element={<PlatformHomePage />} />
          <Route path="users" element={<PlatformUsersPage />} />
          <Route path="catalog" element={<PlatformCatalogPage />} />
          <Route path="forms" element={<StaffFormsPage scope="platform" />} />
          <Route path="exams" element={<StaffExamsPage scope="platform" />} />
          <Route index element={<Navigate to="home" replace />} />
          <Route path="*" element={<NotFound homePath="/platform/home" homeLabel="Voltar ao painel" />} />
        </Route>
        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}
