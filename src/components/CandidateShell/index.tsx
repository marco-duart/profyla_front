import { NotificationBell } from "../NotificationBell";
import { Avatar } from "../Avatar";
import { useAccountPhoto } from "../../hooks/useAccountPhoto";
import { Outlet } from "react-router-dom";
import {
  FiClipboard,
  FiCompass,
  FiFileText,
  FiHome,
  FiLogOut,
  FiUser,
} from "react-icons/fi";
import icon from "../../assets/icon-192.png";
import { LegalLinks } from "../LegalLinks";
import { useAuth } from "../../hooks/useAuth";
import { useRememberArea } from "../../hooks/useRememberArea";
import { hasCompanyArea } from "../../auth/areas";
import {
  ActionButton,
  BottomActions,
  BottomNav,
  BottomNavItem,
  Brand,
  BrandIcon,
  BrandSubtitle,
  BrandText,
  BrandTitle,
  Content,
  Layout,
  Nav,
  NavItem,
  Sidebar,
  TopBar,
  TopBarBrand,
  TopBarIcon,
  TopBarLogout,
  TopBarTitle,
} from "./styles";

export function CandidateShell() {
  const { user, me, portalUrl, isPlatformAdmin, logout } = useAuth();
  const photoUrl = useAccountPhoto();
  useRememberArea("candidate");

  const hasCompanies = me ? me.companies.length > 0 : false;
  const canContract = me ? hasCompanyArea(me) : false;

  function handleSignOut(): void {
    void logout();
  }

  return (
    <Layout>
      {/* O `display: none` do estilo de impressão perde para o `display: flex` da própria barra. */}
      <TopBar data-print-hide>
        <TopBarBrand>
          <TopBarIcon src={icon} alt="" />
          <TopBarTitle>Profyla</TopBarTitle>
        </TopBarBrand>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <NotificationBell />
          <TopBarLogout type="button" onClick={handleSignOut} aria-label="Sair">
            <FiLogOut size={18} />
          </TopBarLogout>
        </div>
      </TopBar>

      <Sidebar>
        <Brand>
          {photoUrl ? <Avatar src={photoUrl} name={user?.name} size={36} /> : <BrandIcon src={icon} alt="" />}
          <BrandText>
            <BrandTitle>Profyla</BrandTitle>
            <BrandSubtitle>{user?.name}</BrandSubtitle>
          </BrandText>
          <span style={{ marginLeft: "auto" }}><NotificationBell side="left" /></span>
        </Brand>

        <Nav>
          <NavItem to="/candidate/home">Home</NavItem>
          <NavItem to="/candidate/opportunities">Oportunidades</NavItem>
          <NavItem to="/candidate/applications">Candidaturas</NavItem>
          <NavItem to="/candidate/curriculum">Currículo</NavItem>
          <NavItem to="/candidate/assessments">Avaliações comportamentais</NavItem>
          <NavItem to="/candidate/novidades">Novidades</NavItem>
          <NavItem to="/candidate/account">Conta</NavItem>
          {canContract ? (
            <NavItem to="/staff/home">{hasCompanies ? "Área da empresa" : "Ativar o Profyla na empresa"}</NavItem>
          ) : (
            <NavItem to="/empresa/nova">Quero contratar</NavItem>
          )}
          {isPlatformAdmin ? <NavItem to="/platform/home">Plataforma</NavItem> : null}
        </Nav>

        <BottomActions>
          <a href={portalUrl || undefined} target="_blank" rel="noreferrer" style={{ fontSize: "0.875rem", color: "inherit", opacity: 0.8 }}>
            Minha conta Maaxis
          </a>
          <ActionButton type="button" onClick={handleSignOut}>
            Sair
          </ActionButton>
          <LegalLinks />
        </BottomActions>
      </Sidebar>

      <Content>
        <Outlet />
      </Content>

      <BottomNav>
        <BottomNavItem to="/candidate/home" end>
          <FiHome />
          Home
        </BottomNavItem>
        <BottomNavItem to="/candidate/opportunities">
          <FiCompass />
          Vagas
        </BottomNavItem>
        <BottomNavItem to="/candidate/applications">
          <FiFileText />
          Candidaturas
        </BottomNavItem>
        <BottomNavItem to="/candidate/curriculum">
          <FiClipboard />
          Currículo
        </BottomNavItem>
        <BottomNavItem to="/candidate/account">
          <FiUser />
          Conta
        </BottomNavItem>
      </BottomNav>
    </Layout>
  );
}
