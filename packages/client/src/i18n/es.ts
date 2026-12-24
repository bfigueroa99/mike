// Spanish (Chile) for the texts that start in the packages and in the Word
// add-in: English source text → Spanish (docs/interface-language.md). The web
// app has its own, larger catalog; this one travels in the task pane's bundle.
// The catalog test (frontend/src/app/lib/i18n/catalog.test.ts) keeps both in
// step with the code: no missing entry and no unused one.
import type { Catalog } from "./translator";

export const SHARED_ES: Catalog = {
    // packages/ui: buttons and menus
    or: "o",
    Close: "Cerrar",
    Copy: "Copiar",
    Copied: "Copiado",
    "Copy {title}": "Copiar {title}",
    "Copied {title}": "{title}: copiado",
    "Copied to clipboard": "Copiado al portapapeles",
    "Couldn’t copy. Select the text and copy it manually.":
        "No se pudo copiar. Selecciona el texto y cópialo tú.",
    Retry: "Reintentar",
    "Contact support": "Contactar a soporte",
    "Dismiss notification": "Cerrar la notificación",
    Notifications: "Notificaciones",
    Workspace: "Espacio de trabajo",

    // packages/ui: the chat history menu
    "Search chats": "Buscar chats",
    "Search chats…": "Buscar chats…",
    "Loading chats…": "Cargando los chats…",
    "Loading more chats…": "Cargando más chats…",
    "Opening {title}": "Abriendo {title}",

    // packages/ui: what an answer did
    "Assistant activity": "Actividad del asistente",
    Working: "Trabajando",
    "Completed in {count} steps": {
        one: "Terminado en {count} paso",
        other: "Terminado en {count} pasos",
    },
    "{count} subagents": { one: "{count} subagente", other: "{count} subagentes" },
    Reading: "Leyendo",
    Read: "Leído",
    "Read stopped": "Lectura detenida",
    Finding: "Buscando",
    Found: "Encontrado",
    "Find stopped": "Búsqueda detenida",
    in: "en",
    "{count} matches": { one: "{count} coincidencia", other: "{count} coincidencias" },

    // packages/ui: tracked changes
    "Tracked change {number}": "Control de cambios, cambio {number}",
    "Tracked change actions": "Acciones sobre los cambios",
    "Edit actions": "Acciones sobre el cambio",
    "Collapse edits": "Contraer los cambios",
    "Expand edits": "Mostrar los cambios",
    "In: “{place}”": "En: «{place}»",
    "Accept & apply": "Aceptar y aplicar",
    "Accepting & applying...": "Aceptando y aplicando...",
    Apply: "Aplicar",
    "Applying...": "Aplicando...",
    Accept: "Aceptar",
    "Accepting...": "Aceptando...",
    Accepted: "Aceptado",
    Reject: "Rechazar",
    "Rejecting...": "Rechazando...",
    Rejected: "Rechazado",
    View: "Ver",
    "This change has been resolved and is no longer in the document.":
        "Este cambio ya se resolvió y no está en el documento.",

    // packages/ui: excerpts of an answer
    "Selected text": "Texto seleccionado",
    Ask: "Preguntar",
    "Annotate and ask": "Anotar y preguntar",
    "Ask in side chat": "Preguntar en un chat lateral",
    "Note about the selected text": "Nota sobre el texto seleccionado",
    "Add a note about this passage": "Agrega una nota sobre este pasaje",
    "Add annotation to chat": "Agregar la nota al chat",
    Assistant: "Asistente",
    Excerpt: "Extracto",
    "Annotated Excerpt": "Extracto con nota",
    Annotation: "Nota",
    "View excerpt: {text}": "Ver el extracto: {text}",
    "Remove excerpt: {text}": "Quitar el extracto: {text}",

    // packages/ui: the model picker
    "Choose model": "Elegir modelo",
    "Choose model — {model}": "Elegir modelo: {model}",
    "Select model": "Elegir modelo",
    "Configure models": "Configurar modelos",
    "No Models": "Sin modelos",
    "No models available": "No hay modelos disponibles",
    "Checking API keys": "Comprobando las claves de API",
    "No API key configured": "No hay ninguna clave de API configurada",
    "API key missing for selected model": "Falta la clave de API del modelo elegido",
    Configured: "Configurado",
    Direct: "Directo",
    Local: "Local",
    XHigh: "Muy alto",
    "Other providers": "Otros proveedores",
    Reasoning: "Razonamiento",
    "Reasoning level": "Nivel de razonamiento",
    "Reasoning level: {level}": "Nivel de razonamiento: {level}",
    None: "Ninguno",
    Low: "Bajo",
    Medium: "Medio",
    High: "Alto",
    Max: "Máximo",

    // packages/ui: playbooks and workflows
    "Open playbook {title}": "Abrir el manual {title}",
    "Remove playbook {title}": "Quitar el manual {title}",
    "Type {command} in chat to activate this workflow.":
        "Escribe {command} en el chat para activar este flujo de trabajo.",
};
