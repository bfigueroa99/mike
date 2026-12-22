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

    // The assistant's chat: frame and input
    "Add to message": "Agregar al mensaje",
    "Upload Documents": "Subir documentos",
    "Saved Documents": "Documentos guardados",
    "Resize chats": "Cambiar el tamaño de los chats",
    "No matches.": "Sin coincidencias.",
    "No chats yet.": "Aún no hay chats.",
    "Loading…": "Cargando…",
    "Viewing only — sending needs edit access":
        "Solo lectura: para enviar hace falta acceso de edición",
    "How can I help?": "¿En qué te ayudo?",
    "A response is still arriving…": "Todavía está llegando una respuesta…",
    "Loading this chat…": "Cargando este chat…",
    "Only someone with edit access can add documents.":
        "Solo alguien con acceso de edición puede agregar documentos.",
    "Documents could not be uploaded. Please try again.":
        "No se pudieron subir los documentos. Inténtalo de nuevo.",
    "Open workflow {title}": "Abrir el flujo de trabajo {title}",
    "Open playbook {title}": "Abrir el manual {title}",
    "Stop response": "Detener la respuesta",
    "Send message": "Enviar mensaje",
    "Add Documents": "Agregar documentos",
    "Add playbook": "Agregar manual",
    "Select a model": "Elige un modelo",
    "Choose a model before sending your message.":
        "Elige un modelo antes de enviar tu mensaje.",
    "Select model": "Elegir modelo",
    "No Models": "Sin modelos",
    "Document not shared": "Documento no compartido",
    "The person who shared this chat has not shared its documents.":
        "Quien compartió este chat no compartió sus documentos.",
    "Document unavailable": "Documento no disponible",
    "This document is no longer available.": "Este documento ya no está disponible.",
    "This document could not be opened. Please try again.":
        "No se pudo abrir este documento. Inténtalo de nuevo.",
    "Chat history": "Historial de chats",
    "New chat": "Nuevo chat",
    "New Chat": "Chat nuevo",
    "Chat actions": "Acciones del chat",
    "Load chat": "Cargar chat",
    "Close side panel": "Cerrar panel lateral",
    "Open side panel": "Abrir panel lateral",
    "Open side chat": "Abrir chat lateral",
    "Close side chat": "Cerrar chat lateral",
    "Close chat panel": "Cerrar panel del chat",
    "Edit quick actions": "Editar acciones rápidas",
    "Scroll to bottom": "Ir al final",
    "API key rejected": "Clave de API rechazada",
    "The {provider} API key was rejected. If it is your own key, check it in Settings; otherwise contact your administrator.":
        "Se rechazó la clave de API de {provider}. Si es tu propia clave, revísala en Ajustes; si no, contacta a tu administrador.",
    "That API key was rejected. If it is your own key, check it in Settings; otherwise contact your administrator.":
        "Se rechazó esa clave de API. Si es tu propia clave, revísala en Ajustes; si no, contacta a tu administrador.",
    "Chat action failed": "No se pudo completar la acción del chat",
    "Hi, {name}": "Hola, {name}",
    "Updated {date}": "Actualizado el {date}",
    Uploading: "Subiendo",
    "Open {name}": "Abrir {name}",
    "AI can make mistakes. Answers are not legal advice.":
        "La IA puede equivocarse. Las respuestas no son asesoría legal.",
    "Quick actions": "Acciones rápidas",
    "Configure quick actions": "Configurar acciones rápidas",
    "Drop files here to add to chat": "Suelta archivos aquí para agregarlos al chat",
    "Files not added": "No se agregaron los archivos",
    Accept: "Aceptar",
    Reject: "Rechazar",
    "Previous change": "Cambio anterior",
    "Next change": "Cambio siguiente",
    "Previous citation": "Cita anterior",
    "Next citation": "Cita siguiente",
    "Clear highlight": "Quitar resaltado",
};
