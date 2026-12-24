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

    // packages/client: failures, uploads and models
    "--- Details for support (please keep) ---": "--- Datos para soporte (no los borres) ---",
    "Add a model provider API key before using this model.":
        "Agrega la clave de API de un proveedor de modelos antes de usar este modelo.",
    "Add a {provider} API key before using this model.":
        "Agrega una clave de API ({provider}) antes de usar este modelo.",
    "Add an API key in API Keys before selecting a model.":
        "Agrega una clave en Claves de API antes de elegir un modelo.",
    "Add an {provider} API key before using this model.":
        "Agrega una clave de API ({provider}) antes de usar este modelo.",
    "An upload batch must be {size} GB or smaller.":
        "Los archivos que subes juntos pueden sumar hasta {size} GB.",
    Cancelled: "Cancelado",
    "Check your input": "Revisa los datos",
    Conflict: "Hubo otro cambio",
    "Connection problem": "Problema de conexión",
    "Couldn't {action}": "No fue posible {action}",
    "Details: {note}": "Detalles: {note}",
    "Documents could not be uploaded. Please try again.":
        "No se pudieron subir los documentos. Inténtalo de nuevo.",
    "Each uploaded file must be {size} MB or smaller.":
        "Cada archivo puede pesar hasta {size} MB.",
    "Hi Mike team,": "Hola, equipo de Mike:",
    "I ran into a problem and need help.": "Tuve un problema y necesito ayuda.",
    "Message shown: {message}": "Mensaje que apareció: {message}",
    "Mike couldn't reach the server at {origin}. Check your connection and that the server is running, then try again.":
        "Mike no pudo conectarse con el servidor en {origin}. Revisa tu conexión y que el servidor esté en marcha, e inténtalo de nuevo.",
    "Mike couldn't reach the server. Check your connection and try again.":
        "Mike no pudo comunicarse con el servidor. Revisa tu conexión e inténtalo de nuevo.",
    "Mike is temporarily unavailable. Try again in a moment.":
        "Mike no está disponible por ahora. Inténtalo de nuevo en un momento.",
    "Mike support: {title}": "Soporte de Mike: {title}",
    "Not found": "No se encontró",
    "OpenAI-compatible endpoint": "Endpoint compatible con OpenAI",
    "Permission denied": "Sin permiso",
    Personal: "Personal",
    "Request timed out": "La solicitud tardó demasiado",
    "Service unavailable": "Servicio no disponible",
    "Sign in required": "Hay que iniciar sesión",
    "Slow down": "Demasiadas solicitudes",
    "Some documents could not be uploaded.": "No se pudieron subir algunos documentos.",
    "Some of the information provided isn't valid.": "Algún dato no es válido.",
    "Something went wrong": "Algo salió mal",
    "Something went wrong on our side. Try again.":
        "Algo falló de nuestro lado. Inténtalo de nuevo.",
    "Something went wrong. Try again, and contact support if it keeps happening.":
        "Algo salió mal. Inténtalo de nuevo y, si sigue pasando, contacta a soporte.",
    "Thanks,": "Gracias,",
    "That item no longer exists or was moved.": "Ese elemento ya no existe o cambió de lugar.",
    "That's too large to upload.": "Es demasiado grande para subirlo.",
    "The file could not be processed.": "No se pudo procesar el archivo.",
    "The request was cancelled.": "La solicitud se canceló.",
    "The server is temporarily unreachable. Please try again shortly.":
        "No hay comunicación con el servidor por ahora. Inténtalo de nuevo en un rato.",
    "The server took too long to respond. Try again.":
        "El servidor tardó demasiado en responder. Inténtalo de nuevo.",
    "The server's database needs an update before this can load. Please contact your administrator.":
        "La base de datos del servidor necesita una actualización antes de poder cargar esto. Contacta a quien administra Mike.",
    "This server isn't set up to reach the Mike API yet. Please contact your administrator.":
        "Este servidor todavía no está configurado para comunicarse con la API de Mike. Contacta a quien administra Mike.",
    "This was changed somewhere else. Refresh and try again.":
        "Esto se cambió desde otro lugar. Actualiza la página e inténtalo de nuevo.",
    "Too large": "Demasiado grande",
    "Too many requests. Wait a moment and try again.":
        "Hubo demasiadas solicitudes. Espera un momento e inténtalo de nuevo.",
    "What happened: {title}": "Qué pasó: {title}",
    "You can upload at most {count} files at a time.":
        "Puedes subir hasta {count} archivos a la vez.",
    "You don't have permission to do this.": "No tienes permiso para hacer esto.",
    "You're offline": "No tienes conexión",
    "Your device is offline. Check your connection and try again.":
        "Tu equipo no tiene conexión. Revísala e inténtalo de nuevo.",
    "Your organization has not added any models for its provider yet. Ask an organization admin to add them in Organization.":
        "Tu organización aún no agrega modelos de su proveedor. Pide a un administrador que los agregue en Organización.",
    "Your organization has not set up a model provider yet. Ask an organization admin to add one in Organization.":
        "Tu organización aún no configura un proveedor de modelos. Pide a un administrador que agregue uno en Organización.",
    "Your organization has turned its model providers off. Ask an organization admin to turn one back on in Organization.":
        "Tu organización desactivó sus proveedores de modelos. Pide a un administrador que active uno en Organización.",
    "Your router is connected, but it has no saved models. Open your provider in API Keys and add a model under Model Selections.":
        "Tu proveedor está conectado, pero no tiene modelos guardados. Ábrelo en Claves de API y agrega un modelo en Modelos elegidos.",
    "Your saved API keys are all turned off. Turn a provider back on in API Keys to select a model.":
        "Todas tus claves de API guardadas están desactivadas. Activa un proveedor en Claves de API para elegir un modelo.",
    "Your session has expired. Sign in again to continue.":
        "Tu sesión venció. Vuelve a iniciar sesión para continuar.",
    "{filenames} are not valid DOCX files.": "{filenames} no son archivos DOCX válidos.",
    "{filenames} are not valid PDF files.": "{filenames} no son archivos PDF válidos.",
    "{filenames} are too large or complex to process.":
        "{filenames} son demasiado grandes o complejos para procesarlos.",
    "{filenames} could not be uploaded. Please try again.":
        "No se pudieron subir {filenames}. Inténtalo de nuevo.",
    "{filename} could not be uploaded. Please try again.":
        "No se pudo subir {filename}. Inténtalo de nuevo.",
    "{filename} is not a valid DOCX file.": "{filename} no es un archivo DOCX válido.",
    "{filename} is not a valid PDF file.": "{filename} no es un archivo PDF válido.",
    "{filename} is too large or complex to process.":
        "{filename} es demasiado grande o complejo para procesarlo.",
    "{provider} is turned off. Turn it back on in API Keys before using this model.":
        "{provider} está desactivado. Actívalo de nuevo en Claves de API antes de usar este modelo.",
};
