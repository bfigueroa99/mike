// Spanish (Chile) for the interface: English source text → Spanish
// (docs/interface-language.md). The catalog test keeps it in step with the
// code: no missing entry and no unused one. Grouped by where the text first
// appears; a text shared by several screens is listed once.
import type { Catalog } from "./translator";

export const ES: Catalog = {
    // Navigation
    Assistant: "Asistente",
    Projects: "Proyectos",
    Library: "Biblioteca",
    "Tabular Review": "Revisión tabular",
    Workflows: "Flujos de trabajo",
    Playbooks: "Manuales",

    // Sidebar
    "Open sidebar": "Abrir barra lateral",
    "Close sidebar": "Cerrar barra lateral",
    "Loading workspace": "Cargando espacio de trabajo",
    "Switch workspace": "Cambiar de espacio de trabajo",
    "Recent Projects": "Proyectos recientes",
    "No projects yet": "Aún no hay proyectos",
    History: "Historial",
    "No history yet": "Aún no hay historial",
    "Some history could not be loaded. Try again":
        "No se pudo cargar parte del historial. Intentar de nuevo",
    "Account menu": "Menú de la cuenta",
    Settings: "Ajustes",
    "Sign out": "Cerrar sesión",
    "Hide recent chats and reviews in {project}":
        "Ocultar los chats y revisiones recientes de {project}",
    "Show recent chats and reviews in {project}":
        "Mostrar los chats y revisiones recientes de {project}",
    "Could not refresh items.": "No se pudieron actualizar los elementos.",
    "Could not load items.": "No se pudieron cargar los elementos.",
    "Some items could not be loaded.": "No se pudieron cargar algunos elementos.",
    "No chats or reviews yet": "Aún no hay chats ni revisiones",
    "Chat: {title}": "Chat: {title}",
    "Tabular review: {title}": "Revisión tabular: {title}",
    "Playbook run: {title}": "Ejecución de manual: {title}",
    "Playbook run: {title} (Running)": "Ejecución de manual: {title} (en curso)",
    "Playbook run: {title} (Complete)": "Ejecución de manual: {title} (terminada)",
    "Tabular review: {title} (Running)": "Revisión tabular: {title} (en curso)",
    "Tabular review: {title} (Complete)": "Revisión tabular: {title} (terminada)",
    "{title} review running": "Revisión en curso: {title}",
    "See more": "Ver más",

    // Chats in the sidebar
    "Untitled chat": "Chat sin título",
    "{title} response loading": "Cargando la respuesta de {title}",
    Shared: "Compartido",
    "(Shared)": "(compartido)",
    "(Response loading)": "(cargando respuesta)",
    "(Response complete)": "(respuesta lista)",
    "Actions for {title}": "Acciones de {title}",
    "Open in side chat": "Abrir en el chat lateral",
    Share: "Compartir",
    Rename: "Cambiar nombre",
    Delete: "Eliminar",
    Leave: "Salir",
    "Rename Chat": "Cambiar nombre del chat",
    "Chat title": "Título del chat",
    "Chat not deleted": "No se eliminó el chat",
    "Chat not renamed": "No se cambió el nombre del chat",
    "The chat could not be renamed. Please try again.":
        "No se pudo cambiar el nombre del chat. Inténtalo de nuevo.",
    "The chat could not be deleted. Please try again.":
        "No se pudo eliminar el chat. Inténtalo de nuevo.",

    // Untitled items
    "Untitled review": "Revisión sin título",
    "Untitled document": "Documento sin título",
    "Untitled playbook": "Manual sin título",

    // Page header and title bar
    Actions: "Acciones",
    Back: "Atrás",
    Forward: "Adelante",
    "Clear search": "Borrar búsqueda",
    "Show collapsed breadcrumbs": "Mostrar la ruta oculta",
    "Show path": "Mostrar ruta",

    // Shared actions and states
    Retry: "Reintentar",
    "Try again": "Intentar de nuevo",
    New: "Nuevo",
    "Loading...": "Cargando...",
    Home: "Inicio",
    "Contact support": "Contactar a soporte",

    // App metadata
    "Mike - Legal AI Platform": "Mike - Plataforma legal con IA",
    "AI-powered legal document analysis and contract review platform.":
        "Plataforma con IA para analizar documentos legales y revisar contratos.",

    // Not found and crash screens
    "Page not found": "Página no encontrada",
    "The page you're looking for doesn't exist or may have been moved.":
        "La página que buscas no existe o se movió.",
    "Go home": "Ir al inicio",
    "Something went wrong": "Algo salió mal",
    "Something went wrong – Mike": "Algo salió mal – Mike",
    "This page didn't load. Try again, and contact support if it keeps happening.":
        "Esta página no se cargó. Reintenta y, si sigue pasando, contacta a soporte.",
    "Error reference: {digest}": "Referencia del error: {digest}",
};
