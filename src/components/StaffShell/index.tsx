import { NotificationBell } from "../NotificationBell";
import { Outlet, useNavigate } from "react-router-dom";
import { FiMenu, FiX } from "react-icons/fi";
import icon from "../../assets/icon-192.png";
import { LegalLinks } from "../LegalLinks";
import { Avatar } from "../Avatar";
import { useAccountPhoto } from "../../hooks/useAccountPhoto";
import { useAuth } from "../../hooks/useAuth";
import { useRememberArea } from "../../hooks/useRememberArea";
import { planLabel } from "../../utils/plan";
import {
  ActionButton,
  Backdrop,
  Brand,
  BrandIcon,
  BrandSubtitle,
  BrandText,
  BrandTitle,
  CompanyRow,
  CompanySelect,
  CompanySwitcher,
  Content,
  DrawerClose,
  FooterLink,
  Layout,
  MenuButton,
  Nav,
  NavItem,
  NavSectionLabel,
  PlanTag,
  Sidebar,
  SupportBanner,
  TopBar,
  TopBarTitle,
} from "./styles";
import { useDrawer } from "./useDrawer";

/** Área da empresa: menu, seletor de empresa no topo e a faixa do Suporte M.A. Axis. */
export function StaffShell() {
  const navigate = useNavigate();
  const { user, me, companies, currentCompany, isCompanyAdmin, isPlatformAdmin, portalUrl, logout, selectCompany } = useAuth();
  const photoUrl = useAccountPhoto();
  const { open: drawerOpen, setOpen: setDrawerOpen, close: closeDrawer, onKeyDown, menuButtonRef, drawerRef } = useDrawer();
  useRememberArea("company");

  const hasCandidate = me?.candidate.exists === true;

  return (
    <Layout>
      {/* O `display: none` do estilo de impressão perde para o `display: flex` da própria barra. */}
      <TopBar data-print-hide>
        <MenuButton
          ref={menuButtonRef}
          type="button"
          aria-label="Abrir menu"
          aria-expanded={drawerOpen}
          aria-controls="staff-drawer"
          onClick={() => setDrawerOpen(true)}
        >
          <FiMenu size={20} />
        </MenuButton>
        <TopBarTitle>{currentCompany?.name ?? "Profyla"}</TopBarTitle>
        <span style={{ marginLeft: "auto" }}><NotificationBell /></span>
      </TopBar>
      {drawerOpen ? <Backdrop onClick={closeDrawer} aria-hidden="true" /> : null}

      <Sidebar id="staff-drawer" ref={drawerRef} data-open={drawerOpen} onKeyDown={onKeyDown} aria-label="Menu principal">
        <DrawerClose type="button" aria-label="Fechar menu" onClick={closeDrawer}>
          <FiX size={18} />
        </DrawerClose>
        <Brand>
          {photoUrl ? <Avatar src={photoUrl} name={user?.name} size={36} /> : <BrandIcon src={icon} alt="" />}
          <BrandText>
            <BrandTitle>Profyla</BrandTitle>
            <BrandSubtitle>{user?.name} | {isCompanyAdmin ? "administrador" : "recrutador"}</BrandSubtitle>
          </BrandText>
          <span style={{ marginLeft: "auto" }}><NotificationBell side="left" /></span>
        </Brand>

        {/* Any click on a nav link closes the drawer (below @md). */}
        <Nav onClick={(event) => { if ((event.target as HTMLElement).closest("a")) setDrawerOpen(false); }}>
          {currentCompany ? (
            <CompanySwitcher aria-label="Empresa">
              <CompanyRow>
                <Avatar src={currentCompany.logoUrl} name={currentCompany.name} size={32} />
                <strong title={currentCompany.name}>{currentCompany.name}</strong>
              </CompanyRow>
              {companies.length > 1 ? (
                <CompanySelect
                  aria-label="Trocar de empresa"
                  value={currentCompany.coreOrgId}
                  onChange={(event) => {
                    selectCompany(event.target.value);
                    navigate("/staff/home");
                    setDrawerOpen(false);
                  }}
                >
                  {companies.map((company) => (
                    <option key={company.coreOrgId} value={company.coreOrgId}>{company.name}</option>
                  ))}
                </CompanySelect>
              ) : null}
              <PlanTag>Plano: {planLabel(currentCompany.plan)}</PlanTag>
            </CompanySwitcher>
          ) : null}

          <NavSectionLabel>Visão geral</NavSectionLabel>
          <NavItem to="/staff/home">Painel da empresa</NavItem>
          <NavItem to="/staff/metrics">Métricas</NavItem>
          <NavItem to="/staff/novidades">Novidades</NavItem>

          <NavSectionLabel>Recrutamento</NavSectionLabel>
          <NavItem to="/staff/kanban" data-featured="true">Kanban do processo</NavItem>
          <NavItem to="/staff/candidates">Candidatos</NavItem>
          <NavItem to="/staff/hirings">Processos</NavItem>
          <NavItem to="/staff/interviews">Entrevistas</NavItem>

          <NavSectionLabel>Catálogo</NavSectionLabel>
          <NavItem to="/staff/jobs">Vagas</NavItem>

          <NavSectionLabel>Avaliações</NavSectionLabel>
          <NavItem to="/staff/exams">Testes dinâmicos</NavItem>
          <NavItem to="/staff/forms">Formulários dinâmicos</NavItem>

          <NavSectionLabel>Administração</NavSectionLabel>
          <NavItem to="/staff/company">Empresa</NavItem>
          {isCompanyAdmin ? <NavItem to="/staff/team">Equipe</NavItem> : null}
          {isCompanyAdmin ? <NavItem to="/staff/audit">Auditoria</NavItem> : null}
          <NavItem to="/staff/account">Conta</NavItem>

          {hasCandidate || isPlatformAdmin ? <NavSectionLabel>Outras áreas</NavSectionLabel> : null}
          {hasCandidate ? <NavItem to="/candidate/home">Ver como candidato</NavItem> : null}
          {isPlatformAdmin ? <NavItem to="/platform/home">Plataforma</NavItem> : null}
        </Nav>

        <div style={{ display: "grid", gap: "12px" }}>
          <FooterLink href={portalUrl || undefined} target="_blank" rel="noreferrer">Minha conta Maaxis</FooterLink>
          <ActionButton type="button" onClick={() => void logout()}>
            Sair
          </ActionButton>
          <LegalLinks />
        </div>
      </Sidebar>

      <Content>
        {currentCompany?.support ? (
          <SupportBanner role="status">Suporte M.A. Axis em atendimento</SupportBanner>
        ) : null}
        {/* Trocar de empresa remonta as páginas: nada do que estava na tela é da empresa nova. */}
        <Outlet key={currentCompany?.coreOrgId ?? "none"} />
      </Content>
    </Layout>
  );
}
