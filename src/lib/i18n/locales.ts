export type Locale = "pt-BR" | "en" | "es";

export const locales: Locale[] = ["pt-BR", "en", "es"];

// Translation dictionary structure
type TranslationDictionary = {
  dashboard: string;
  settings: string;
  profile: string;
  logout: string;
  themes: string;
  appearance: string;
  light: string;
  dark: string;
  auto: string;
  accentColor: string;
  language: string;
  portuguese: string;
  english: string;
  spanish: string;
  teams: string;
  addTeam: string;
  platform: string;
  projects: string;
  more: string;
  save: string;
  cancel: string;
  close: string;
  confirm: string;
  delete: string;
  account: string;
  name: string;
  email: string;
  changeEmail: string;
  workspace: string;
  workspaceName: string;
  people: string;
  searchPeople: string;
  addMembers: string;
  member: string;
  admin: string;
  billing: string;
  upgradeToPro: string;
  notifications: string;
};

// Type-safe translation keys
export type TranslationKey = keyof TranslationDictionary;

const ptBR: TranslationDictionary = {
  // Navigation
  dashboard: "Dashboard",
  settings: "Configurações",
  profile: "Perfil",
  logout: "Sair",

  // Theme
  themes: "Temas",
  appearance: "Aparência",
  light: "Claro",
  dark: "Escuro",
  auto: "Automático",
  accentColor: "Cor de destaque",

  // Language
  language: "Idioma",
  portuguese: "Português (Brasil)",
  english: "English",
  spanish: "Español",

  // Sidebar
  teams: "Workspaces",
  addTeam: "Adicionar workspace",
  platform: "Plataforma",
  projects: "Projetos",
  more: "Mais",

  // Actions
  save: "Salvar",
  cancel: "Cancelar",
  close: "Fechar",
  confirm: "Confirmar",
  delete: "Excluir",

  // User
  account: "Conta",
  name: "Nome",
  email: "E-mail",
  changeEmail: "Alterar e-mail",

  // Workspace
  workspace: "Workspace",
  workspaceName: "Nome do workspace",
  people: "Pessoas",
  searchPeople: "Pesquisar pessoas",
  addMembers: "Adicionar membros",
  member: "Membro",
  admin: "Administrador",

  // Billing
  billing: "Cobrança",
  upgradeToPro: "Fazer upgrade para Pro",
  notifications: "Notificações",
} as const;

const en: TranslationDictionary = {
  dashboard: "Dashboard",
  settings: "Settings",
  profile: "Profile",
  logout: "Log out",

  themes: "Themes",
  appearance: "Appearance",
  light: "Light",
  dark: "Dark",
  auto: "Auto",
  accentColor: "Accent Color",

  language: "Language",
  portuguese: "Português (Brasil)",
  english: "English",
  spanish: "Español",

  teams: "Workspaces",
  addTeam: "Add workspace",
  platform: "Platform",
  projects: "Projects",
  more: "More",

  save: "Save",
  cancel: "Cancel",
  close: "Close",
  confirm: "Confirm",
  delete: "Delete",

  account: "Account",
  name: "Name",
  email: "Email",
  changeEmail: "Change email",

  workspace: "Workspace",
  workspaceName: "Workspace name",
  people: "People",
  searchPeople: "Search people",
  addMembers: "Add members",
  member: "Member",
  admin: "Admin",

  billing: "Billing",
  upgradeToPro: "Upgrade to Pro",
  notifications: "Notifications",
};

const es: TranslationDictionary = {
  dashboard: "Panel",
  settings: "Configuraciones",
  profile: "Perfil",
  logout: "Cerrar sesión",

  themes: "Temas",
  appearance: "Apariencia",
  light: "Claro",
  dark: "Oscuro",
  auto: "Automático",
  accentColor: "Color de acento",

  language: "Idioma",
  portuguese: "Português (Brasil)",
  english: "English",
  spanish: "Español",

  teams: "Espacios de trabajo",
  addTeam: "Agregar espacio",
  platform: "Plataforma",
  projects: "Proyectos",
  more: "Más",

  save: "Guardar",
  cancel: "Cancelar",
  close: "Cerrar",
  confirm: "Confirmar",
  delete: "Eliminar",

  account: "Cuenta",
  name: "Nombre",
  email: "Correo electrónico",
  changeEmail: "Cambiar correo",

  workspace: "Espacio de trabajo",
  workspaceName: "Nombre del espacio",
  people: "Personas",
  searchPeople: "Buscar personas",
  addMembers: "Agregar miembros",
  member: "Miembro",
  admin: "Administrador",

  billing: "Facturación",
  upgradeToPro: "Mejorar a Pro",
  notifications: "Notificaciones",
};

export const dictionaries: Record<Locale, TranslationDictionary> = {
  "pt-BR": ptBR,
  en,
  es,
};

export function t(locale: Locale, key: TranslationKey | string): string {
  const dict = dictionaries[locale] ?? dictionaries["pt-BR"];
  return (dict as Record<string, string>)[key] ?? key;
}
