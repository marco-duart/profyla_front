import { Outlet } from "react-router-dom";
import { FiMenu, FiX } from "react-icons/fi";
import icon from "../../assets/icon-192.png";
import { areaHome, hasCompanyArea } from "../../auth/areas";
import { useAuth } from "../../hooks/useAuth";
import { useRememberArea } from "../../hooks/useRememberArea";
import { LegalLinks } from "../LegalLinks";
import {
  ActionButton,
  Backdrop,
  Brand,
  BrandIcon,
  BrandSubtitle,
  BrandText,
  BrandTitle,
  Content,
  DrawerClose,
  FooterLink,
  Layout,
  MenuButton,
  Nav,
  NavItem,
  NavSectionLabel,
  Sidebar,
  TopBar,
  TopBarTitle,
} from "../StaffShell/styles";
import { useDrawer } from "../StaffShell/useDrawer";

/** Área da plataforma (equipe Maaxis): catálogos globais, modelos, moderação e números gerais. */
export function PlatformShell() {
  const { user, me, portalUrl, logout } = useAuth();
  const { open: drawerOpen, setOpen: setDrawerOpen, close: closeDrawer, onKeyDown, menuButtonRef, drawerRef } = useDrawer();
  useRememberArea("platform");

  const hasCandidate = me?.candidate.exists === true;
  const hasCompanies = me ? hasCompanyArea(me) : false;

  return (
    <Layout>
      <TopBar>
        <MenuButton
          ref={menuButtonRef}
          type="button"
          aria-label="Abrir menu"
          aria-expanded={drawerOpen}
          aria-controls="platform-drawer"
          onClick={() => setDrawerOpen(true)}
        >
          <FiMenu size={20} />
        </MenuButton>
        <TopBarTitle>Profyla | Plataforma</TopBarTitle>
      </TopBar>
      {drawerOpen ? <Backdrop onClick={closeDrawer} aria-hidden="true" /> : null}

      <Sidebar id="platform-drawer" ref={drawerRef} data-open={drawerOpen} onKeyDown={onKeyDown} aria-label="Menu principal">
        <DrawerClose type="button" aria-label="Fechar menu" onClick={closeDrawer}>
          <FiX size={18} />
        </DrawerClose>
        <Brand>
          <BrandIcon src={icon} alt="" />
          <BrandText>
            <BrandTitle>Profyla</BrandTitle>
            <BrandSubtitle>{user?.name} | equipe Maaxis</BrandSubtitle>
          </BrandText>
        </Brand>

        <Nav onClick={(event) => { if ((event.target as HTMLElement).closest("a")) setDrawerOpen(false); }}>
          <NavSectionLabel>Visão geral</NavSectionLabel>
          <NavItem to="/platform/home">Números gerais</NavItem>

          <NavSectionLabel>Moderação</NavSectionLabel>
          <NavItem to="/platform/users">Candidatos e contas</NavItem>

          <NavSectionLabel>Catálogos e modelos</NavSectionLabel>
          <NavItem to="/platform/catalog">Competências e perfis</NavItem>
          <NavItem to="/platform/forms">Modelos de formulário</NavItem>
          <NavItem to="/platform/exams">Modelos de prova</NavItem>

          <NavSectionLabel>Outras áreas</NavSectionLabel>
          {hasCompanies ? <NavItem to={areaHome("company")}>Área da empresa</NavItem> : null}
          {hasCandidate ? <NavItem to={areaHome("candidate")}>Ver como candidato</NavItem> : null}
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
        <Outlet />
      </Content>
    </Layout>
  );
}
