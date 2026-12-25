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

    // word-addin: header, sign-in, settings and history
    Cancel: "Cancelar",
    "Chat history": "Historial de chats",
    "Continue with Google": "Continuar con Google",
    "Continuing…": "Continuando…",
    Delete: "Eliminar",
    Dismiss: "Cerrar",
    "Don't have an account?": "¿No tienes una cuenta?",
    "Edit details": "Editar detalles",
    Email: "Correo",
    "Forgot password?": "¿Olvidaste tu contraseña?",
    "Loading…": "Cargando…",
    "Log In": "Iniciar sesión",
    "Log in": "Iniciar sesión",
    "Logging in...": "Iniciando sesión…",
    "New chat": "Nuevo chat",
    "New workflow": "Nuevo flujo de trabajo",
    "No matches found": "No se encontraron coincidencias",
    Password: "Contraseña",
    "Quick Actions": "Acciones rápidas",
    Settings: "Ajustes",
    "Sign out": "Cerrar sesión",
    "Sign up": "Crear cuenta",
    "Try again": "Intentar de nuevo",
    "Untitled chat": "Chat sin título",
    Use: "Usar",
    "Workflow actions": "Acciones del flujo de trabajo",
    Workflows: "Flujos de trabajo",
    "sign out": "cerrar la sesión",
    "this organization": "esta organización",

    // word-addin: header, sign-in, settings and history
    "All chats loaded": "No hay más chats",
    "Go back": "Volver",
    "Back to workflows": "Volver a los flujos de trabajo",
    "A newer version of Mike updated this device's chats. Close and reopen the add-in to load them.":
        "Una versión más nueva de Mike actualizó los chats de este dispositivo. Cierra y vuelve a abrir el complemento para cargarlos.",
    "Failed to open this chat.": "No se pudo abrir este chat.",
    "Chat History": "Historial de chats",
    "Chat and actions will fail until you add one.":
        "El chat y las acciones no funcionarán hasta que agregues una.",
    "Chat history took too long to load.": "El historial de chats tardó demasiado en cargar.",
    "Chats in {organization} are saved to your account. Turn on cloud chat history in Settings to chat here.":
        "Los chats de {organization} se guardan en tu cuenta. Activa el historial en la nube en Ajustes para chatear aquí.",
    "Chats, documents, workflows and quick actions in this pane belong to the workspace chosen here.":
        "Los chats, documentos, flujos de trabajo y acciones rápidas de este panel son del espacio de trabajo que elijas aquí.",
    "Close menu": "Cerrar el menú",
    "Cloud chats are linked to this Word document and available on your other devices.":
        "Los chats en la nube quedan unidos a este documento de Word y los ves en tus otros dispositivos.",
    "Completing sign-in…": "Terminando de iniciar sesión…",
    "Connecting to Google": "Conectando con Google",
    "Could not identify this Word document.": "No se pudo identificar este documento de Word.",
    "Could not notify Word that sign-in completed. Close this window and try again.":
        "No se pudo avisar a Word que iniciaste sesión. Cierra esta ventana e inténtalo de nuevo.",
    "Couldn't check your session. Check your connection and try again.":
        "No se pudo comprobar tu sesión. Revisa tu conexión e inténtalo de nuevo.",
    "Delete chats": "Eliminar chats",
    "Delete device-only chats?": "¿Eliminar los chats del dispositivo?",
    "Deleting…": "Eliminando…",
    "Details copied": "Detalles copiados",
    "Device-only chats": "Chats solo en este dispositivo",
    "Email draft opened": "Se abrió el borrador del correo",
    "Email {address}": "Escribe a {address}",
    "Google sign-in closed unexpectedly (Office error {code}).":
        "La ventana de Google se cerró antes de tiempo (error de Office {code}).",
    "Google sign-in did not produce a valid handoff.": "Google no completó el inicio de sesión.",
    "Google sign-in failed. Try again.":
        "No se pudo iniciar sesión con Google. Inténtalo de nuevo.",
    "Google sign-in is temporarily unavailable. Try again.":
        "El inicio de sesión con Google no está disponible por ahora. Inténtalo de nuevo.",
    "Google sign-in returned an invalid response.":
        "Google respondió algo que no sirve para iniciar sesión.",
    "Google sign-in returned from an unexpected origin.":
        "La respuesta de Google llegó desde una dirección inesperada.",
    "Google sign-in was cancelled.": "Se canceló el inicio de sesión con Google.",
    "Local chats remain readable in this device profile after sign-out until you delete them.":
        "Los chats de este dispositivo se pueden leer en este perfil aunque cierres sesión, hasta que los elimines.",
    Menu: "Menú",
    "Mike couldn't complete Google sign-in.":
        "Mike no pudo terminar de iniciar sesión con Google.",
    "Mike couldn't complete Google sign-in. Try again.":
        "Mike no pudo terminar de iniciar sesión con Google. Inténtalo de nuevo.",
    "Mike couldn't delete the device-only chats. Try again.":
        "Mike no pudo eliminar los chats de este dispositivo. Inténtalo de nuevo.",
    "Mike couldn't load your chat history. Try again.":
        "Mike no pudo cargar tu historial de chats. Inténtalo de nuevo.",
    "Mike couldn't open Google sign-in. Try again.":
        "Mike no pudo abrir el inicio de sesión con Google. Inténtalo de nuevo.",
    "Mike couldn't save that setting. Try again.":
        "Mike no pudo guardar ese ajuste. Inténtalo de nuevo.",
    "Mike couldn't sign you in. Try again.": "Mike no pudo iniciar tu sesión. Inténtalo de nuevo.",
    "Mike couldn't sign you out. Try again.": "Mike no pudo cerrar tu sesión. Inténtalo de nuevo.",
    "Mike support details": "Detalles para el soporte de Mike",
    "New quick action": "Nueva acción rápida",
    "No AI provider key is set up.": "No hay una clave de proveedor de IA configurada.",
    "No chats in {organization} for this document":
        "No hay chats de {organization} para este documento",
    "No chats saved for this document": "No hay chats guardados para este documento",
    "Open Mike in Word": "Abre Mike en Word",
    "Open menu": "Abrir el menú",
    "Opening Google sign-in…": "Abriendo el inicio de sesión con Google…",
    "Opening document chats…": "Abriendo los chats del documento…",
    "Organization unavailable": "Organización no disponible",
    "Paste them into an email to {address}.": "Pégalos en un correo a {address}.",
    "Save chats in the cloud": "Guardar los chats en la nube",
    "Search chat history...": "Buscar en el historial de chats…",
    "Select…": "Elegir…",
    "Set up API keys": "Configurar claves de API",
    "Signed in. You can return to Word.": "Sesión iniciada. Puedes volver a Word.",
    "That email and password don't match an account.":
        "Ese correo y esa contraseña no corresponden a una cuenta.",
    "The add-in hit an unexpected error. It has been reported.":
        "El complemento tuvo un error inesperado. Ya se informó.",
    "The support details are also on your clipboard.":
        "Los detalles para el soporte también están en el portapapeles.",
    "This page is Mike's Word add-in. It works inside Microsoft Word.":
        "Esta página es el complemento de Mike para Word. Funciona dentro de Microsoft Word.",
    "This permanently deletes every device-only Word chat saved for this account on this device. Cloud chats are not affected.":
        "Se eliminan para siempre todos los chats de Word de esta cuenta guardados solo en este dispositivo. Los chats en la nube no cambian.",
    "This sign-in request is invalid. Close this window and try again.":
        "Esta solicitud de inicio de sesión no es válida. Cierra esta ventana e inténtalo de nuevo.",
    "Unable to open Google sign-in.": "No se pudo abrir el inicio de sesión con Google.",
    "You're no longer a member of this workspace.":
        "Ya no eres miembro de este espacio de trabajo.",
    "You're no longer a member of {organization}. Showing your Personal workspace.":
        "Ya no eres miembro de {organization}. Ahora ves tu espacio Personal.",
    "You're signed back in": "Volviste a iniciar sesión",
    "complete Google sign-in": "terminar de iniciar sesión con Google",
    "complete that action": "completar esa acción",
    now: "ahora",
    "sign in": "iniciar sesión",
    "that organization": "esa organización",
    "{count}d": "{count} d",
    "{count}h": "{count} h",
    "{count}m": "{count} min",
    "{count}mo": { one: "{count} mes", other: "{count} meses" },
    "{count}y": { one: "{count} año", other: "{count} años" },

    // word-addin: the assistant
    "Accept all": "Aceptar todo",
    "Analyzing...": "Analizando...",
    "Citation {number}": "Cita {number}",
    Edit: "Editar",
    "Hi, {name}": "Hola, {name}",
    "How can I help?": "¿En qué te ayudo?",
    "Message replaced": "El mensaje fue reemplazado",
    "Pondering...": "Meditando...",
    "Quick actions": "Acciones rápidas",
    "Reasoning...": "Razonando...",
    "Reject all": "Rechazar todo",
    Review: "Revisión",
    "Reviewing...": "Revisando...",
    "Scroll to bottom": "Ir al final",
    "Send message": "Enviar mensaje",
    "Stop response": "Detener la respuesta",
    "The response could not be completed. Please try again.":
        "No se pudo completar la respuesta. Inténtalo de nuevo.",
    "Thinking...": "Pensando...",
    "This chat has changed": "Este chat cambió",
    "Thought process": "Razonamiento",
    "Workflow commands": "Comandos de flujos de trabajo",

    // word-addin: the assistant
    "A newer message was sent after this one, so Retry no longer applies to it.":
        "Enviaste otro mensaje después de este, así que ya no se puede reintentar.",
    "Accepted.": "Aceptado.",
    "Applied in Word — review it from Word’s Review tab.":
        "Aplicado en Word. Revísalo en la pestaña Revisar de Word.",
    "Applied in Word, but Mike couldn’t retain its review controls. Review it from Word’s Review tab.":
        "El cambio se aplicó en Word, pero Mike perdió sus controles de revisión. Revísalo en la pestaña Revisar de Word.",
    "Applied to the document in {count} places.": "Aplicado en {count} lugares del documento.",
    "Applied to the document.": "Aplicado en el documento.",
    "Applied {count} of {total} occurrences; the rest couldn’t be applied.":
        "Se aplicó en {count} de {total} apariciones; en el resto no se pudo.",
    "Apply streamed edits immediately as tracked changes":
        "Aplicar los cambios de inmediato, con control de cambios",
    "Applying to the document…": "Aplicando en el documento…",
    "Checking the document…": "Revisando el documento…",
    "Choose how edits are applied": "Elegir cómo se aplican los cambios",
    "Collapse user message": "Contraer tu mensaje",
    "Couldn’t apply this change.": "No se pudo aplicar este cambio.",
    "Dismiss error": "Cerrar el error",
    "Documents could not be uploaded. Try again.":
        "No se pudieron subir los documentos. Inténtalo de nuevo.",
    "Expand thought process": "Mostrar el razonamiento",
    "Expand user message": "Mostrar tu mensaje completo",
    "Found {count} exact matches; no edit was applied.":
        "El texto aparece {count} veces; no se aplicó ningún cambio.",
    "Found {count} exact matches; nothing was accepted.":
        "El texto aparece {count} veces; no se aceptó nada.",
    "Historical change.": "Cambio de un chat anterior.",
    "Incomplete change — not applied.": "Cambio incompleto: no se aplicó.",
    "Mike couldn't confirm whether this change was applied — check the document before retrying.":
        "Mike no pudo confirmar si este cambio se aplicó. Revisa el documento antes de intentarlo de nuevo.",
    "Mike couldn't find that passage in this document. It may have changed since the answer was written.":
        "Mike no encontró ese pasaje en este documento. Puede haber cambiado desde que se escribió la respuesta.",
    "Mike couldn't finish that answer. Try again.":
        "Mike no pudo terminar esa respuesta. Inténtalo de nuevo.",
    "Mike couldn't read this Word document. Try again.":
        "Mike no pudo leer este documento de Word. Inténtalo de nuevo.",
    "Minimise thought process": "Ocultar el razonamiento",
    "Only PDF, Word, Excel, and PowerPoint files can be uploaded.":
        "Solo se pueden subir archivos PDF, Word, Excel y PowerPoint.",
    "Open the original chat to check its answer.": "Abre el chat original para ver su respuesta.",
    "Receiving change…": "Recibiendo el cambio…",
    "Rejected.": "Rechazado.",
    "Remove document {name}": "Quitar el documento {name}",
    "Remove workflow {title}": "Quitar el flujo de trabajo {title}",
    "Review proposed changes before applying them to the document":
        "Revisar los cambios propuestos antes de aplicarlos en el documento",
    "Select a model before sending your message.": "Elige un modelo antes de enviar tu mensaje.",
    "Show in the document": "Mostrar en el documento",
    "Skipped — source text appears more than once.":
        "Omitido: el texto original aparece más de una vez.",
    "Skipped — the source text could not be found in the document.":
        "Omitido: no se encontró el texto original en el documento.",
    "Skipped — the target text already has tracked changes. Accept & apply resolves them, then applies this change.":
        "Omitido: ese texto ya tiene cambios registrados. «Aceptar y aplicar» los resuelve y después aplica este cambio.",
    "Skipped — this change could not be applied.": "Omitido: no se pudo aplicar este cambio.",
    "Skipped — this passage cannot be safely located in the document.":
        "Omitido: no se puede ubicar este pasaje con seguridad en el documento.",
    "Skipped — this passage is too long for Word’s search or spans paragraphs.":
        "Omitido: este pasaje es demasiado largo para la búsqueda de Word o abarca varios párrafos.",
    "Skipped — this text appears {count} times in the document. Tell Mike which one to change.":
        "Omitido: este texto aparece {count} veces en el documento. Dile a Mike cuál cambiar.",
    "Some of this edit’s tracked changes are no longer available. Review them from Word’s Review tab.":
        "Algunos cambios registrados de esta edición ya no están disponibles. Revísalos en la pestaña Revisar de Word.",
    "The answer may still be running. Check chat history and the document before sending the request again.":
        "La respuesta puede seguir en curso. Revisa el historial de chats y el documento antes de enviar la solicitud otra vez.",
    "The change is reviewable now, but its View link may not survive reopening the add-in.":
        "Puedes revisar el cambio ahora, pero su enlace «Ver» puede perderse al volver a abrir el complemento.",
    "The change is reviewable now, but its View link may not survive reopening the document.":
        "Puedes revisar el cambio ahora, pero su enlace «Ver» puede perderse al volver a abrir el documento.",
    "The change was applied, but a leftover marker could not be removed and its saved View link could not be cleared. It is safe to ignore.":
        "El cambio se aplicó, pero quedó una marca sin quitar y su enlace «Ver» sin borrar. Puedes ignorarlo.",
    "The change was applied, but a leftover marker could not be removed. It is safe to ignore.":
        "El cambio se aplicó, pero quedó una marca sin quitar. Puedes ignorarlo.",
    "The change was applied, but its saved View link could not be cleared and a leftover marker could not be removed. It is safe to ignore.":
        "El cambio se aplicó, pero quedó su enlace «Ver» sin borrar y una marca sin quitar. Puedes ignorarlo.",
    "The change was applied, but its saved View link could not be cleared. It is safe to ignore.":
        "El cambio se aplicó, pero quedó su enlace «Ver» sin borrar. Puedes ignorarlo.",
    "The passage is no longer in the document.": "El pasaje ya no está en el documento.",
    "The revisions in this passage changed after Mike applied the edit. Review them directly in Word.":
        "Los cambios de este pasaje se modificaron después de que Mike aplicó la edición. Revísalos directamente en Word.",
    "The source text could not be found in the document.":
        "No se encontró el texto original en el documento.",
    "{count} tracked changes": {
        one: "{count} cambio propuesto",
        other: "{count} cambios propuestos",
    },
    "get a response": "obtener una respuesta",
    "The tracked change is no longer available.": "El cambio registrado ya no está disponible.",
    "This change was already applied to the document.":
        "Este cambio ya se había aplicado en el documento.",
    "This message wasn't saved on this device, and device-only chats have no copy on the server. Try again.":
        "Este mensaje no se guardó en este dispositivo, y los chats solo de este dispositivo no tienen copia en el servidor. Inténtalo de nuevo.",
    "This passage cannot be searched in Word.": "No se puede buscar este pasaje en Word.",
    "Tracked change found — review it in Word.":
        "Se encontró el cambio registrado. Revísalo en Word.",
    "Unsupported files were skipped.": "Se omitieron los archivos de un tipo no admitido.",
    "Upload desktop files": "Subir archivos del computador",
    "Word couldn't apply this change.": "Word no pudo aplicar este cambio.",
    "Word couldn't check whether this change can be applied.":
        "Word no pudo comprobar si este cambio se puede aplicar.",
    "Word couldn't scroll to that passage. Try finding it with Word's search.":
        "Word no pudo ir a ese pasaje. Prueba con la búsqueda de Word.",
    "Word couldn't update the tracked change.": "Word no pudo actualizar el cambio registrado.",
    "Word couldn't update the tracked changes.":
        "Word no pudo actualizar los cambios registrados.",
    "Word couldn’t accept the pending changes.": "Word no pudo aceptar los cambios pendientes.",
    "Word couldn’t apply this change.": "Word no pudo aplicar este cambio.",
    "Word couldn’t check whether this change can be applied.":
        "Word no pudo comprobar si este cambio se puede aplicar.",
    "Word couldn’t restore the previous change-tracking mode.":
        "Word no pudo volver al modo anterior del control de cambios.",
    "Word couldn’t restore this tracked change. Review it from Word’s Review tab.":
        "Word no pudo recuperar este cambio registrado. Revísalo en la pestaña Revisar de Word.",
    "Word couldn’t scroll to this change. Find it in Word’s Review tab.":
        "Word no pudo ir a este cambio. Búscalo en la pestaña Revisar de Word.",
    "Word couldn’t scroll to this proposed change.": "Word no pudo ir a este cambio propuesto.",
    "Word couldn’t scroll to this tracked change.": "Word no pudo ir a este cambio registrado.",
    "Word couldn’t update this change. Review it directly in Word before retrying.":
        "Word no pudo actualizar este cambio. Revísalo directamente en Word antes de intentarlo de nuevo.",
    "Word did not report a result for this change.":
        "Word no informó el resultado de este cambio.",
    "Word did not return an edit result.": "Word no devolvió el resultado de la edición.",
    "Word no longer reports a pending revision for this change.":
        "Word ya no muestra una revisión pendiente de este cambio.",
    "Word no longer reports a revision for this change. Review it from Word’s Review tab.":
        "Word ya no muestra una revisión de este cambio. Revísalo en la pestaña Revisar de Word.",
    "Word refreshed this change. Please try the action again.":
        "Word actualizó este cambio. Vuelve a intentar la acción.",
    bold: "negrita",
    "go to that passage": "ir a ese pasaje",
    "heading {level}": "título {level}",
    italic: "cursiva",
    "load your models": "cargar tus modelos",
    "load your quick actions": "cargar tus acciones rápidas",
    "load your workflows": "cargar tus flujos de trabajo",
    "save this conversation on this device": "guardar esta conversación en este dispositivo",
    underline: "subrayado",

    // word-addin: workflows, documents and quick actions
    Active: "Activa",
    "Add Documents": "Agregar documentos",
    "Add documents": "Agregar documentos",
    "Add playbook": "Agregar manual",
    "Add workflow": "Agregar flujo de trabajo",
    "Add workflow name": "Nombre del flujo de trabajo",
    Assets: "Archivos",
    Bold: "Negrita",
    "Bullet list": "Lista con viñetas",
    "Choose a .md or .markdown file.": "Elige un archivo .md o .markdown.",
    "Column {number}": "Columna {number}",
    Confirm: "Confirmar",
    "Could not create quick action.": "No se pudo crear la acción rápida.",
    Create: "Crear",
    "Create workflow": "Crear flujo de trabajo",
    "Creating…": "Creando…",
    "Delete workflow?": "¿Eliminar el flujo de trabajo?",
    "Dismiss warning": "Cerrar el aviso",
    Download: "Descargar",
    Empty: "Sin archivos",
    "England and Wales": "Inglaterra y Gales",
    "Enter jurisdiction…": "Escribe la jurisdicción…",
    "Enter language…": "Escribe el idioma…",
    "Enter practice area…": "Escribe el área de práctica…",
    Files: "Archivos",
    General: "General",
    Inactive: "Inactiva",
    "Insert table": "Insertar tabla",
    "Insert {rows} by {cols} table": "Insertar tabla de {rows} por {cols}",
    Italic: "Cursiva",
    Jurisdiction: "Jurisdicción",
    Language: "Idioma",
    "Load more": "Cargar más",
    Name: "Nombre",
    "New Quick Action": "Nueva acción rápida",
    "No assistant workflows found": "No se encontraron flujos de trabajo del asistente",
    "No playbooks found": "No se encontraron manuales",
    "No projects yet": "Aún no hay proyectos",
    "No quick actions found.": "No se encontraron acciones rápidas.",
    "No templates yet": "Aún no hay plantillas",
    "Numbered list": "Lista numerada",
    "Other jurisdiction": "Otra",
    "Other language": "Otro",
    "Other practice": "Otra",
    Playbooks: "Manuales",
    "Practice area": "Área de práctica",
    Projects: "Proyectos",
    Prompt: "Instrucción",
    "Prompt placed in the Assistant composer": "Instrucción que se pone en la caja del asistente",
    "Quick action name": "Nombre de la acción rápida",
    "Read-only": "Solo lectura",
    Save: "Guardar",
    Saved: "Guardado",
    "Saving…": "Guardando…",
    Scotland: "Escocia",
    "Search playbooks...": "Buscar manuales...",
    "Search quick actions...": "Buscar acciones rápidas...",
    "Search workflows...": "Buscar flujos de trabajo...",
    "Search...": "Buscar...",
    "Select all files in {name}": "Seleccionar todos los archivos de {name}",
    "Select an assistant workflow": "Elige un flujo de trabajo del asistente",
    "Show raw Markdown": "Mostrar el Markdown sin formato",
    "Show rich editor": "Mostrar el editor con formato",
    "Show this action in the Assistant initial view.":
        "Muestra esta acción en la vista inicial del asistente.",
    Templates: "Plantillas",
    "This workflow will be permanently deleted.":
        "Este flujo de trabajo se eliminará para siempre.",
    Title: "Título",
    "Unknown folder": "Carpeta desconocida",
    Untitled: "Sin título",
    "Untitled document": "Documento sin título",
    "Untitled playbook": "Manual sin título",
    Upload: "Subir",
    "Upload markdown": "Subir markdown",
    "Upload new version": "Subir versión nueva",
    "Uploading…": "Subiendo…",
    "View and Edit details": "Ver y editar detalles",
    "Workflow used": "Flujo de trabajo",

    // word-addin: workflows, documents and quick actions
    "Add file": "Agregar archivo",
    "Available when this workflow runs.": "Se pueden usar al ejecutar este flujo de trabajo.",
    "Could not read that Markdown file.": "No se pudo leer ese archivo Markdown.",
    "Deleting this default workflow also permanently deletes its corresponding Quick Action. It will not be recreated automatically.":
        "Al eliminar este flujo de trabajo predeterminado también se elimina para siempre su acción rápida. No se volverá a crear sola.",
    "Desktop Files": "Archivos del computador",
    "Failed to load documents.": "No se pudieron cargar los documentos.",
    "Failed to load folder documents.": "No se pudieron cargar los documentos de la carpeta.",
    "Failed to load project documents.": "No se pudieron cargar los documentos del proyecto.",
    "Failed to load projects.": "No se pudieron cargar los proyectos.",
    "Failed to save quick action": "No se pudo guardar la acción rápida",
    "Heading {level}": "Título {level}",
    "Loading documents…": "Cargando documentos…",
    "Loading editor…": "Cargando el editor…",
    "Loading playbooks…": "Cargando manuales…",
    "Loading workflows…": "Cargando flujos de trabajo…",
    "Mike couldn't create that workflow. Try again.":
        "Mike no pudo crear ese flujo de trabajo. Inténtalo de nuevo.",
    "Mike couldn't delete that file. Try again.":
        "Mike no pudo eliminar ese archivo. Inténtalo de nuevo.",
    "Mike couldn't delete this workflow. Try again.":
        "Mike no pudo eliminar este flujo de trabajo. Inténtalo de nuevo.",
    "Mike couldn't load this workflow's files. Try again.":
        "Mike no pudo cargar los archivos de este flujo de trabajo. Inténtalo de nuevo.",
    "Mike couldn't load your playbooks. Try again.":
        "Mike no pudo cargar tus manuales. Inténtalo de nuevo.",
    "Mike couldn't load your quick actions. Try again.":
        "Mike no pudo cargar tus acciones rápidas. Inténtalo de nuevo.",
    "Mike couldn't load your workflows. Try again.":
        "Mike no pudo cargar tus flujos de trabajo. Inténtalo de nuevo.",
    "Mike couldn't open that file. Try again.":
        "Mike no pudo abrir ese archivo. Inténtalo de nuevo.",
    "Mike couldn't save these instructions. Try again.":
        "Mike no pudo guardar estas instrucciones. Inténtalo de nuevo.",
    "Mike couldn't save this workflow. Try again.":
        "Mike no pudo guardar este flujo de trabajo. Inténtalo de nuevo.",
    "Mike couldn't upload that file. Try again.":
        "Mike no pudo subir ese archivo. Inténtalo de nuevo.",
    "Mike couldn't upload the new version. Try again.":
        "Mike no pudo subir la nueva versión. Inténtalo de nuevo.",
    "No assets.": "Sin archivos.",
    "No documents": "Sin documentos",
    "No files yet": "Aún no hay archivos",
    "No workflows found.": "No se encontraron flujos de trabajo.",
    "Quick action": "Acción rápida",
    "Raw Markdown": "Markdown sin formato",
    "Select province…": "Seleccionar provincia…",
    "Select size": "Elegir tamaño",
    "Select state…": "Seleccionar estado…",
    "The imported Markdown will become the workflow instructions.":
        "El Markdown importado será las instrucciones del flujo de trabajo.",
    "Upload documents": "Subir documentos",
    "Web files": "Archivos de la web",
    "{count} selected": { one: "{count} seleccionado", other: "{count} seleccionados" },
    "{name} could not be uploaded. Please try again.":
        "No se pudo subir {name}. Inténtalo de nuevo.",

    // names of practices and places
    Competition: "Libre competencia",
    Corporate: "Corporativo",
    DCM: "Mercado de capitales: deuda",
    "EC/VC": "Capital de riesgo",
    ECM: "Mercado de capitales: acciones",
    Finance: "Finanzas",
    IP: "Propiedad intelectual",
    "Lev Fin": "Financiamiento apalancado",
    "Private Credit": "Crédito privado",
    "Private Equity": "Capital privado",
    "Project Finance": "Financiamiento de proyectos",
    "Tech Transactions": "Transacciones de tecnología",
    "General Transactions": "Transacciones en general",
    Arbitration: "Arbitraje",
    "Banking and Finance": "Banca y finanzas",
    "Capital Markets": "Mercado de capitales",
    "Competition and Antitrust": "Libre competencia",
    "Corporate and M&A": "Corporativo y M&A",
    "Data Protection and Privacy": "Protección de datos y privacidad",
    "Dispute Resolution": "Resolución de conflictos",
    Employment: "Laboral",
    "Energy and Natural Resources": "Energía y recursos naturales",
    "Family Law": "Derecho de familia",
    "Financial Regulation": "Regulación financiera",
    "Funds and Asset Management": "Fondos y administración de activos",
    Immigration: "Migración",
    "Insolvency and Restructuring": "Insolvencia y reorganización",
    Insurance: "Seguros",
    "Intellectual Property": "Propiedad intelectual",
    "International Trade": "Comercio internacional",
    Litigation: "Litigios",
    "Private Client": "Clientes privados",
    "Private Equity and Venture Capital": "Capital privado y de riesgo",
    "Projects and Infrastructure": "Proyectos e infraestructura",
    "Public Law and Regulatory": "Derecho público y regulatorio",
    "Real Estate": "Inmobiliario",
    Tax: "Tributario",
    "Technology and Telecommunications": "Tecnología y telecomunicaciones",
    Palestine: "Palestina",

    // What the server answers (serverMessages.ts)
    "1 to 100 levels are required": "Pide entre 1 y 100 niveles de carpetas a la vez",
    "A CourtListener API token is required.": "Falta el token de API de CourtListener.",
    "A Vercel AI Gateway API key is required to list models.":
        "Para ver los modelos hace falta una clave de API de Vercel AI Gateway.",
    "A ZIP download can include at most 2 GB of source files.":
        "Una descarga ZIP puede incluir 2 GB de archivos como máximo.",
    "A ZIP download can include at most {documents} documents.":
        "Una descarga ZIP puede incluir {documents} documentos como máximo.",
    "A cookie-authenticated session is required.":
        "Se necesita una sesión iniciada en este navegador.",
    "A folder cannot be moved into itself.": "No se puede mover una carpeta dentro de sí misma.",
    "A newer version of this tabular review is available.":
        "Hay una versión más nueva de esta revisión tabular.",
    "A playbook can keep up to {max} supplementary documents.":
        "Un manual puede tener hasta {max} documentos de apoyo.",
    "A provider can include at most 50 models": "Un proveedor puede incluir 50 modelos como máximo",
    "A public https base URL (for example https://llm.example.com/v1) is required with an OpenAI-compatible endpoint key.":
        "La clave de un endpoint compatible con OpenAI necesita una URL base https pública, por ejemplo https://llm.example.com/v1.",
    "A response is already being generated for this chat.":
        "Ya hay una respuesta en curso en este chat.",
    "A supported provider and boolean enabled value are required.":
        "Indica un proveedor admitido y si queda activado.",
    "A valid AWS region (for example us-east-1) is required with an Amazon Bedrock key.":
        "Una clave de Amazon Bedrock necesita una región de AWS válida, por ejemplo us-east-1.",
    "A valid Azure AI Foundry endpoint is required with an Azure AI Foundry key: a resource name, or an https URL on services.ai.azure.com, cognitiveservices.azure.com or openai.azure.com.":
        "Una clave de Azure AI Foundry necesita un endpoint de Azure AI Foundry válido: el nombre de un recurso o una URL https en services.ai.azure.com, cognitiveservices.azure.com u openai.azure.com.",
    "A valid Azure OpenAI endpoint is required with an Azure OpenAI key: a resource name, or an https URL on openai.azure.com, cognitiveservices.azure.com or services.ai.azure.com.":
        "Una clave de Azure OpenAI necesita un endpoint de Azure OpenAI válido: el nombre de un recurso o una URL https en openai.azure.com, cognitiveservices.azure.com o services.ai.azure.com.",
    "A valid Vertex AI location (for example us-central1 or global) is required with a service-account key.":
        "Una clave de cuenta de servicio necesita una ubicación de Vertex AI válida, por ejemplo us-central1 o global.",
    "A valid email address is required": "Escribe un correo válido",
    "Access grant not found": "No se encontró ese permiso",
    "Access override not found": "No se encontró ese permiso",
    "Add a .docx or .pdf file.": "Agrega un archivo .docx o .pdf.",
    "Add between 1 and 50 email addresses.": "Agrega entre 1 y 50 correos.",
    "Add-on not found": "No se encontró el complemento",
    "Adding files from Google Drive is not set up on this server.":
        "Este servidor no está configurado para agregar archivos de Google Drive.",
    "Amazon Bedrock models are not available in the desktop app while its environment sets {variables}. Select another model.":
        "Los modelos de Amazon Bedrock no están disponibles en la app de escritorio mientras su entorno defina {variables}. Elige otro modelo.",
    "An API key and base URL are required to list models.":
        "Para ver los modelos hacen falta una clave de API y una URL base.",
    "An API key is required to use {model}. Add the configured key or select a different tabular review model.":
        "Para usar {model} hace falta una clave de API. Agrégala o elige otro modelo para las revisiones tabulares.",
    "An API key is required to use {model}. Add the key or select another model.":
        "Para usar {model} hace falta una clave de API. Agrégala o elige otro modelo.",
    "An Amazon Bedrock API key and AWS region are required to list models.":
        "Para ver los modelos hacen falta una clave de API de Amazon Bedrock y una región de AWS.",
    "An OpenCode Go API key is required to list models.":
        "Para ver los modelos hace falta una clave de API de OpenCode Go.",
    "An OpenRouter API key is required to list models.":
        "Para ver los modelos hace falta una clave de API de OpenRouter.",
    "An account with this email already exists. Sign in instead.":
        "Ya existe una cuenta con este correo. Inicia sesión.",
    "An authenticator with that name already exists.":
        "Ya hay una app de autenticación con ese nombre.",
    "An organization is required.": "Falta la organización.",
    "An organization must keep at least one owner.":
        "La organización debe tener al menos un propietario.",
    "An xAI API key is required to list models.":
        "Para ver los modelos hace falta una clave de API de xAI.",
    "Another upload is already updating this item.":
        "Otra subida ya está actualizando este elemento.",
    "Archived item not found.": "No se encontró el elemento archivado.",
    "Asset not found": "No se encontró el archivo",
    "Asset not found in storage": "No se encontró el archivo guardado",
    "Assets are only available for assistant workflows":
        "Solo los flujos de trabajo del asistente tienen archivos",
    "Assets are only supported for assistant workflows":
        "Solo los flujos de trabajo del asistente admiten archivos",
    "Assistant workflows need instructions before they can be opened source.":
        "Un flujo del asistente necesita instrucciones para publicarse como código abierto.",
    "Authentication could not be completed.": "No se pudo completar la autenticación.",
    "Authentication handoff could not be completed.":
        "No se pudo completar el traspaso de la sesión.",
    "Authenticator apps are not enabled.":
        "Las apps de autenticación no están activadas.",
    "Authorization expired or was cancelled. Connect again.":
        "La autorización expiró o se canceló. Vuelve a conectar.",
    "Cannot delete the only document version.":
        "No se puede eliminar la única versión del documento.",
    "Cannot move a folder into itself or a descendant":
        "No se puede mover una carpeta dentro de sí misma ni de una de sus subcarpetas",
    "Chat not found": "No se encontró el chat",
    "Chats in an organization's workspace are saved to your account. Turn on cloud history to chat here.":
        "Los chats del espacio de una organización se guardan en tu cuenta. Activa el historial en la nube para chatear aquí.",
    "Check your {provider} account settings and billing, or select another model.":
        "Revisa los ajustes y los pagos de tu cuenta de {provider}, o elige otro modelo.",
    "Choose a current organization member.": "Elige a un miembro actual de la organización.",
    "Choose a document to add.": "Elige un documento para agregar.",
    "Choose a member to own the recovered work.":
        "Elige al miembro que quedará como propietario del trabajo recuperado.",
    "Choose a member to take over their projects and workflows first.":
        "Primero elige a un miembro que se haga cargo de sus proyectos y flujos de trabajo.",
    "Choose a range of at most {days} days, with its start before its end.":
        "Elige un período de {days} días como máximo, con el inicio antes del término.",
    "Choose a scope and a phrase of 2–500 characters, with a limit of 1–20.":
        "Elige dónde buscar y escribe una frase de 2 a 500 caracteres.",
    "Choose a valid item or current organization admin.":
        "Elige un elemento válido o un administrador actual de la organización.",
    "Choose a valid organization item.": "Elige un elemento válido de la organización.",
    "Choose an admin and whether access is enabled.":
        "Elige un administrador e indica si tiene acceso.",
    "Choose an available Google Drive folder as the destination.":
        "Elige como destino una carpeta de Google Drive que esté disponible.",
    "Choose another current organization member.":
        "Elige a otro miembro actual de la organización.",
    "Choose another member of this organization to take over the shared work.":
        "Elige a otro miembro de esta organización que se haga cargo del trabajo compartido.",
    "Choose between 1 and {max} archived items.": "Elige entre 1 y {max} elementos archivados.",
    "Choose owner, editor or viewer.": "Elige propietario, editor o lector.",
    "Choose owner, editor, viewer or deny.": "Elige propietario, editor, lector o sin acceso.",
    "Choose valid organization members.": "Elige miembros válidos de la organización.",
    "Column not found": "No se encontró la columna",
    "Complete the playbook name, rules, and positions before running a review.":
        "Completa el nombre, las reglas y las posiciones del manual antes de ejecutar una revisión.",
    "Configured endpoint": "Endpoint configurado",
    "Confirm your email address before signing in. Check your inbox for the confirmation link.":
        "Confirma tu correo antes de iniciar sesión. Busca el enlace de confirmación en tu bandeja de entrada.",
    "Confirm your phone number before signing in.":
        "Confirma tu número de teléfono antes de iniciar sesión.",
    "Connect Google Drive first.": "Primero conecta Google Drive.",
    "Connect Legal Data Hunter in Settings → Connectors to view this source.":
        "Conecta Legal Data Hunter en Ajustes → Conectores para ver esta fuente.",
    "Connect this Google service in Settings → Connectors first. Google sign-in does not connect it.":
        "Primero conecta este servicio de Google en Ajustes → Conectores. Iniciar sesión con Google no lo conecta.",
    "Connect {service} first.": "Primero conecta {service}.",
    "Connector authorization could not be completed.":
        "No se pudo completar la autorización del conector.",
    "Connector authorization could not be started.":
        "No se pudo empezar la autorización del conector.",
    "Connector not found": "No se encontró el conector",
    "Connector settings are invalid or the server could not be reached.":
        "Los ajustes del conector no son válidos o no se pudo llegar a su servidor.",
    "Connector tool settings could not be updated.":
        "No se pudieron cambiar los ajustes de las herramientas del conector.",
    "Connector tools could not be refreshed.":
        "No se pudieron actualizar las herramientas del conector.",
    "Connector validation failed, and the incomplete connector could not be removed. Remove it from Installed before trying again.":
        "No se pudo comprobar el conector y tampoco quitarlo. Quítalo de Instalados antes de intentarlo de nuevo.",
    "Content replacement supports plain-text files and Google Docs only. Other file types must be edited in their own application.":
        "Solo se puede reemplazar el contenido de archivos de texto y de Documentos de Google. Los demás se editan en su propia aplicación.",
    "Could not check the playbook": "No se pudo comprobar el manual",
    "Could not prepare the upload. Please try again.":
        "No se pudo preparar la subida. Inténtalo de nuevo.",
    "Could not prepare this folder upload. Please try again.":
        "No se pudo preparar la subida de esta carpeta. Inténtalo de nuevo.",
    "Could not validate Word chat attachments":
        "No se pudieron comprobar los archivos adjuntos del chat",
    "Could not verify the selected Google account. Connect again.":
        "No se pudo verificar la cuenta de Google elegida. Vuelve a conectar.",
    "CourtListener rejected the configured API token. Check it in Settings → Connectors.":
        "CourtListener rechazó el token de API. Revísalo en Ajustes → Conectores.",
    "Custom instructions are not available yet.":
        "Las instrucciones personalizadas todavía no están disponibles.",
    "Custom instructions must be {max} characters or fewer":
        "Las instrucciones personalizadas pueden tener {max} caracteres como máximo",
    "Deny is only available for organization members":
        "Solo se puede denegar el acceso a miembros de la organización",
    "Destination resolves to a blocked network address.":
        "La dirección del servidor no está permitida.",
    "Document bytes not available": "El archivo del documento no está disponible",
    "Document not found": "No se encontró el documento",
    "Document not found in storage": "No se encontró el archivo del documento",
    "Document not found.": "No se encontró el documento.",
    "Document search could not be completed. Try again.":
        "No se pudo completar la búsqueda en documentos. Inténtalo de nuevo.",
    "Document search is temporarily unavailable. Please try again shortly.":
        "La búsqueda en documentos no está disponible por ahora. Inténtalo de nuevo en unos minutos.",
    "Document search is unavailable because the server's database needs an update. Please contact your administrator.":
        "La búsqueda en documentos no está disponible porque hay que actualizar la base de datos del servidor. Contacta a tu administrador.",
    "Document search needs a valid scope and a phrase of 2–500 characters, with a limit of 1–20 and a valid page offset.":
        "La búsqueda en documentos necesita un alcance válido y una frase de 2 a 500 caracteres.",
    "Document search took too long. Try a more specific phrase or a smaller search scope.":
        "La búsqueda en documentos tardó demasiado. Prueba con una frase más específica o en menos documentos.",
    "Document text is required.": "Falta el texto del documento.",
    "Each uploaded file must be 100 MB or smaller": "Cada archivo puede pesar 100 MB como máximo",
    "Edit not found": "No se encontró el cambio",
    "Editing drafts with attachments is not supported. Edit this draft in Gmail.":
        "No se pueden editar aquí los borradores con archivos adjuntos. Edítalo en Gmail.",
    "Editing or deleting a recurring series is not supported. Choose a single occurrence.":
        "No se puede editar ni eliminar toda una serie de eventos. Elige uno solo.",
    "Editing reply drafts is not supported. Edit this draft in Gmail.":
        "No se pueden editar aquí los borradores de respuesta. Edítalo en Gmail.",
    "Enable memory before editing it.": "Activa la memoria antes de editarla.",
    "Enter a search term.": "Escribe qué quieres buscar.",
    "Enter a valid email address.": "Escribe un correo válido.",
    "Event end must be later than start. All-day end dates are exclusive.":
        "El evento debe terminar después de empezar. Si es de día completo, la fecha de término es el día siguiente al último.",
    "Expected at least one response style field":
        "Falta al menos un ajuste del estilo de respuesta",
    "Export expired": "La exportación expiró",
    "Export not found": "No se encontró la exportación",
    "Exports are temporarily unavailable. Please try again later.":
        "Las exportaciones no están disponibles por ahora. Inténtalo más tarde.",
    "Extraction still running": "La extracción sigue en curso",
    "File not found": "No se encontró el archivo",
    "Files already being processed cannot be cancelled":
        "No se puede cancelar un archivo que ya se está procesando",
    "Folder not found": "No se encontró la carpeta",
    "Google Drive OAuth client is not configured.":
        "Falta configurar la conexión con Google Drive en este servidor.",
    "Google Drive access expired. Reconnect Google Drive.":
        "El acceso a Google Drive expiró. Vuelve a conectarlo.",
    "Google Drive access was rejected. Reconnect Google Drive.":
        "Google Drive rechazó el acceso. Vuelve a conectarlo.",
    "Google Drive access was revoked. Reconnect Google Drive.":
        "Se revocó el acceso a Google Drive. Vuelve a conectarlo.",
    "Google Drive authorization could not be completed. Return to Mike and try again.":
        "No se pudo completar la autorización de Google Drive. Vuelve a Mike e inténtalo de nuevo.",
    "Google Drive authorization could not be started.":
        "No se pudo empezar la autorización de Google Drive.",
    "Google Drive authorization expired or was cancelled. Please connect again.":
        "La autorización de Google Drive expiró o se canceló. Vuelve a conectarlo.",
    "Google Drive cannot copy a folder with this tool.":
        "Esta herramienta no puede copiar carpetas de Google Drive.",
    "Google Drive could not complete the request. Please try again.":
        "Google Drive no pudo completar la solicitud. Inténtalo de nuevo.",
    "Google Drive could not verify this file. Try reading it again.":
        "Google Drive no pudo verificar este archivo. Vuelve a leerlo.",
    "Google Drive file readers are busy. Please try again.":
        "Hay demasiados archivos de Google Drive en lectura. Inténtalo de nuevo.",
    "Google Drive is busy. Please try again later.":
        "Google Drive está ocupado. Inténtalo más tarde.",
    "Google Drive is turned off in Settings → Connectors.":
        "Google Drive está desactivado en Ajustes → Conectores.",
    "Google Drive needs an OAuth client. Create one in Google Cloud Console (APIs & Services → Credentials → Create credentials → OAuth client ID → Web application) with authorized redirect URI {redirectUri}, enable the Google Drive API (drive.googleapis.com), then set GOOGLE_DRIVE_OAUTH_CLIENT_ID and GOOGLE_DRIVE_OAUTH_CLIENT_SECRET (or the GOOGLE_MCP_OAUTH_* equivalents) in backend/.env and restart. To let users add Drive files, also enable the Google Picker API and set GOOGLE_DRIVE_PICKER_API_KEY and GOOGLE_DRIVE_PICKER_APP_ID. The redirect URI is derived from API_PUBLIC_URL, so fix that first if it is not the address browsers use to reach Mike.":
        "Google Drive necesita un cliente OAuth. Crea uno en Google Cloud Console (APIs y servicios → Credenciales → Crear credenciales → ID de cliente de OAuth → Aplicación web) con el URI de redireccionamiento autorizado {redirectUri}, activa la API de Google Drive (drive.googleapis.com), define GOOGLE_DRIVE_OAUTH_CLIENT_ID y GOOGLE_DRIVE_OAUTH_CLIENT_SECRET (o sus equivalentes GOOGLE_MCP_OAUTH_*) en backend/.env y reinicia. Para que se puedan agregar archivos de Drive, activa también la API de Google Picker y define GOOGLE_DRIVE_PICKER_API_KEY y GOOGLE_DRIVE_PICKER_APP_ID. El URI de redireccionamiento sale de API_PUBLIC_URL: si no es la dirección con que los navegadores llegan a Mike, corrige eso primero.",
    "Google Drive read access and offline access are required. Please reconnect and grant access.":
        "Faltan los permisos para leer Google Drive y usarlo sin que estés presente. Vuelve a conectarlo y acéptalos.",
    "Google Drive read permission is missing. Reconnect Google Drive.":
        "Falta el permiso para leer Google Drive. Vuelve a conectarlo.",
    "Google Drive returned a response that is too large. Please try a smaller request.":
        "Google Drive entregó una respuesta demasiado grande. Pide algo más acotado.",
    "Google Drive settings could not be saved. Reload and try again.":
        "No se pudieron guardar los ajustes de Google Drive. Recarga la página e inténtalo de nuevo.",
    "Google Drive took too long to respond. Please try again.":
        "Google Drive tardó demasiado en responder. Inténtalo de nuevo.",
    "Google Drive tool settings could not be saved. Reload and try again.":
        "No se pudieron guardar los ajustes de las herramientas de Google Drive. Recarga la página e inténtalo de nuevo.",
    "Google Drive write access is unavailable. Reconnect in Settings → Connectors and allow the requested permissions.":
        "Falta el permiso para escribir en Google Drive. Vuelve a conectarlo en Ajustes → Conectores y acepta los permisos.",
    "Google MCP requires administrator setup because Google does not support dynamic client registration.":
        "El MCP de Google necesita que un administrador lo configure, porque Google no admite el registro dinámico de clientes.",
    "Google OAuth is not configured.": "Falta configurar la conexión con Google en este servidor.",
    "Google access could not be refreshed. Reconnect this integration.":
        "No se pudo renovar el acceso a Google. Vuelve a conectar este servicio.",
    "Google authorization could not be completed. Return to Mike and try again.":
        "No se pudo completar la autorización de Google. Vuelve a Mike e inténtalo de nuevo.",
    "Google authorization did not provide offline access. Reconnect.":
        "La autorización de Google no permite usarlo sin que estés presente. Vuelve a conectar.",
    "Google authorization was cancelled or incomplete.":
        "La autorización de Google se canceló o quedó incompleta.",
    "Google connection changed or is disconnected. Reconnect it in Settings → Connectors.":
        "La conexión con Google cambió o se cortó. Vuelve a conectarla en Ajustes → Conectores.",
    "Google connection changed. Please try again.":
        "La conexión con Google cambió. Inténtalo de nuevo.",
    "Google did not grant write access to this connection. Reconnect it in Settings → Connectors and allow the requested permissions.":
        "Google no dio permiso para escribir con esta conexión. Vuelve a conectarla en Ajustes → Conectores y acepta los permisos.",
    "Google did not provide an event version. Try again.":
        "Google no entregó la versión del evento. Inténtalo de nuevo.",
    "Google did not return a complete response within the request limits. Try a smaller request.":
        "Google no alcanzó a entregar una respuesta completa. Pide algo más acotado.",
    "Google integration request failed. Please try again.":
        "La solicitud a Google falló. Inténtalo de nuevo.",
    "Google's MCP endpoints are versioned — check the server URL (for example the Drive MCP endpoint is https://drivemcp.googleapis.com/mcp/v1, not /mcp).":
        "Las direcciones MCP de Google llevan la versión. Revisa la dirección del servidor (por ejemplo, la de Drive es https://drivemcp.googleapis.com/mcp/v1, no /mcp).",
    "Import not found.": "No se encontró la importación.",
    "Invalid Google Drive action details.":
        "Los datos de la acción de Google Drive no son válidos.",
    "Invalid Google Drive authorization attempt.": "La autorización de Google Drive no es válida.",
    "Invalid Google action.": "La acción de Google no es válida.",
    "Invalid Google tool arguments. Check required IDs, recipients, dates, and limits.":
        "Los datos de la acción de Google no son válidos. Revisa los identificadores, los destinatarios, las fechas y los límites.",
    "Invalid all-day date.": "La fecha del evento de día completo no es válida.",
    "Invalid authorization attempt.": "La autorización no es válida.",
    "Invalid chat cursor": "No se pudo cargar más del historial",
    "Invalid completion request": "No se pudo cerrar la subida: faltan datos",
    "Invalid event time zone.": "La zona horaria del evento no es válida.",
    "Invalid folder path": "La ruta de la carpeta no es válida",
    "Invalid link": "El enlace no es válido",
    "Invalid or expired link": "El enlace no es válido o expiró",
    "Invalid or expired session": "La sesión no es válida o venció",
    "Invalid or expired upload link": "El enlace de subida no es válido o expiró",
    "Invalid organization.": "La organización no es válida.",
    "Invalid pagination offset.": "La página pedida no es válida.",
    "Invalid search.": "La búsqueda no es válida.",
    "Invalid upload manifest": "La lista de archivos no es válida",
    "Its creator already has owner access": "Quien lo creó ya es propietario",
    "Leave the project to leave this chat.": "Para salir de este chat, sal del proyecto.",
    "Library not found": "No se encontró la biblioteca",
    "MFA verification required":
        "Se requiere la autenticación multifactor",
    "Manage CourtListener in Settings → Connectors.":
        "Administra CourtListener en Ajustes → Conectores.",
    "Memory changed since it was loaded. Review what is saved now and try again.":
        "La memoria cambió desde que la abriste. Revisa lo que está guardado ahora e inténtalo de nuevo.",
    "Message not found": "No se encontró el mensaje",
    "Mike closed before this response finished. You can continue the conversation.":
        "Mike se cerró antes de terminar esta respuesta. Puedes seguir la conversación.",
    "Missing auth session": "Falta la sesión iniciada",
    "Model \"{model}\" is not available. Select another model.":
        "El modelo «{model}» no está disponible. Elige otro.",
    "Model {model} is not in your organization's saved {provider} models — an organization admin can add it in Organization Settings.":
        "El modelo {model} no está entre los que tu organización guardó de {provider}. Un administrador puede agregarlo en Ajustes de la organización.",
    "Model {model} is not in your saved {provider} models — open {provider2} in Settings → API Keys and add it under Model Selections.":
        "El modelo {model} no está entre los que guardaste de {provider}. Abre {provider2} en Ajustes → Claves de API y agrégalo en Modelos elegidos.",
    "New sign-ups are currently disabled.":
        "Por ahora no se pueden crear cuentas nuevas.",
    "No columns configured": "La revisión no tiene columnas",
    "No documents found": "No se encontraron documentos",
    "No file available": "No hay un archivo disponible",
    "No file to edit": "No hay un archivo que editar",
    "No files available": "No hay archivos disponibles",
    "No generation is running for this review.": "Esta revisión no está en curso.",
    "No readable text was found in this Drive file. Scanned PDFs require OCR.":
        "Este archivo de Google Drive no tiene texto que se pueda leer. Los PDF escaneados necesitan un reconocimiento de texto (OCR).",
    "OAuth reconnect is required for this MCP server.":
        "Hay que volver a conectar este servidor MCP.",
    "OAuth token refresh failed. Please reconnect.":
        "No se pudo renovar el acceso. Vuelve a conectar.",
    "Object storage is not configured.": "Falta configurar el almacenamiento de archivos.",
    "One or more files are not ready": "Uno o más archivos no están listos",
    "One or more files could not be found": "No se encontraron uno o más archivos",
    "One or more of those documents belong to a different workspace. Choose documents from this workspace, or upload them here.":
        "Uno o más de esos documentos pertenecen a otro espacio de trabajo. Elige documentos de este espacio o súbelos aquí.",
    "Only a chat owner can change who has access.":
        "Solo un propietario del chat puede cambiar quién tiene acceso.",
    "Only a project owner can change project settings.":
        "Solo un propietario del proyecto puede cambiar sus ajustes.",
    "Only a project owner can change who has access.":
        "Solo un propietario del proyecto puede cambiar quién tiene acceso.",
    "Only a project owner can delete this project.":
        "Solo un propietario puede eliminar este proyecto.",
    "Only a review editor can change columns":
        "Solo un editor de la revisión puede cambiar las columnas",
    "Only a review editor can change review settings":
        "Solo un editor de la revisión puede cambiar sus ajustes",
    "Only a review editor can clear cells": "Solo un editor de la revisión puede vaciar celdas",
    "Only a review editor can regenerate cells":
        "Solo un editor de la revisión puede volver a generar celdas",
    "Only a review owner can change who has access.":
        "Solo un propietario de la revisión puede cambiar quién tiene acceso.",
    "Only a workflow owner can change who has access.":
        "Solo un propietario del flujo de trabajo puede cambiar quién tiene acceso.",
    "Only an organization admin can do that.":
        "Solo un administrador de la organización puede hacer eso.",
    "Only an organization owner can do that.":
        "Solo un propietario de la organización puede hacer eso.",
    "Only an organization's item can be shared with the whole organization.":
        "Solo se puede compartir con toda la organización lo que pertenece a ella.",
    "Only an owner of this playbook can change who can open it.":
        "Solo un propietario de este manual puede cambiar quién lo abre.",
    "Only an owner of this playbook can do that.":
        "Solo un propietario de este manual puede hacer eso.",
    "Only current organization members can be assigned a role":
        "Solo se puede dar un rol a los miembros actuales de la organización",
    "Only organization owners and admins can export its audit log.":
        "Solo los propietarios y administradores de la organización pueden exportar su registro de auditoría.",
    "Only organization owners and admins can view its audit log.":
        "Solo los propietarios y administradores de la organización pueden ver su registro de auditoría.",
    "Only organization owners can manage archived work.":
        "Solo los propietarios de la organización pueden administrar el trabajo archivado.",
    "Only organization owners can restore it.":
        "Solo los propietarios de la organización pueden restaurarla.",
    "Only the chat's creator can modify it": "Solo quien creó el chat puede cambiarlo",
    "Only the chat's creator or a project editor can stop this response.":
        "Solo quien creó el chat o un editor del proyecto puede detener esta respuesta.",
    "Only the review's creator can move a review": "Solo quien creó la revisión puede moverla",
    "Only the source document's creator can move it into a version.":
        "Solo quien creó el documento de origen puede convertirlo en una versión.",
    "Only the user who started this turn can answer these questions":
        "Solo quien hizo la pregunta puede responder estas preguntas",
    "OpenAI-compatible endpoint is not configured. Add an API key and base URL in Settings → API Keys.":
        "Falta configurar el endpoint compatible con OpenAI. Agrega una clave de API y una URL base en Ajustes → Claves de API.",
    "Organization membership has an invalid role":
        "El miembro tiene un rol que no es válido en la organización",
    "Organization not found": "No se encontró la organización",
    "Organization not found.": "No se encontró la organización.",
    "Organization or item not found.": "No se encontró la organización o el elemento.",
    "Organization owners always own a public item":
        "Los propietarios de la organización siempre son propietarios de lo que es público",
    "Organization preferences are not available until the database is migrated":
        "Las preferencias de la organización no están disponibles hasta que se actualice la base de datos",
    "Owners cannot leave their chat.": "Los propietarios no pueden salir de su chat.",
    "Parent folder not found": "No se encontró la carpeta que la contiene",
    "Parent project not found": "No se encontró el proyecto al que pertenece",
    "Password must be at least {min} characters.":
        "La contraseña debe tener al menos {min} caracteres.",
    "Password must be at most {max} UTF-8 bytes. Accented characters and emoji can use more than one byte.":
        "La contraseña puede ocupar {max} bytes en UTF-8 como máximo. Las letras con tilde y los emojis pueden ocupar más de un byte.",
    "Paste the full contents of a Google Cloud service-account key file (JSON with type \"service_account\", project_id, client_email and private_key).":
        "Pega el contenido completo del archivo de clave de una cuenta de servicio de Google Cloud (JSON con type \"service_account\", project_id, client_email y private_key).",
    "Playbook import requires a .docx or .pdf file.":
        "Para importar un manual hace falta un archivo .docx o .pdf.",
    "Playbook not found.": "No se encontró el manual.",
    "Profile not found": "No se encontró el perfil",
    "Project not found": "No se encontró el proyecto",
    "Project-owned chats inherit access from their project.":
        "Los chats de un proyecto tienen los mismos accesos que el proyecto.",
    "Project-owned reviews inherit access from their project.":
        "Las revisiones de un proyecto tienen los mismos accesos que el proyecto.",
    "Provide at least one event field to change.":
        "Indica al menos un dato del evento para cambiar.",
    "Provide between 1 and 100 valid review ids": "Elige entre 1 y 100 revisiones válidas",
    "Provide between 1 and 100 valid run ids.": "Elige entre 1 y 100 ejecuciones válidas.",
    "Quick action not found": "No se encontró la acción rápida",
    "Re-enter the API key to change this provider's endpoint.":
        "Escribe de nuevo la clave de API para cambiar la dirección de este proveedor.",
    "Reconnect this connector before reviewing its actions.":
        "Vuelve a conectar este conector antes de revisar sus acciones.",
    "Request body must contain valid JSON.":
        "La solicitud debe traer un JSON válido.",
    "Required Google permissions were not granted. Reconnect and grant the requested access.":
        "Faltan permisos de Google. Vuelve a conectar y acéptalos.",
    "Response style settings are not available yet.":
        "Los ajustes de estilo de respuesta todavía no están disponibles.",
    "Review not found": "No se encontró la revisión",
    "Review row not found": "No se encontró la fila",
    "Role must be admin or member": "El rol debe ser administrador o miembro",
    "Run not found.": "No se encontró la ejecución.",
    "Save a personal key before changing this provider's status.":
        "Guarda una clave propia antes de cambiar el estado de este proveedor.",
    "Save an API key before changing its settings.":
        "Guarda una clave de API antes de cambiar sus ajustes.",
    "Save an organization key before changing this provider's status.":
        "Guarda una clave de la organización antes de cambiar el estado de este proveedor.",
    "Select a default tabular review model in Settings → Model Preferences before generating a column prompt.":
        "Elige un modelo para las revisiones tabulares en Ajustes → Preferencias de modelos antes de generar las instrucciones de una columna.",
    "Select a model before sending a message.": "Elige un modelo antes de enviar un mensaje.",
    "Select a model for this tabular review before running it.":
        "Elige un modelo para esta revisión tabular antes de ejecutarla.",
    "Select a model.": "Elige un modelo.",
    "Select a valid jurisdiction of practice": "Elige una jurisdicción válida",
    "Select a valid professional setting": "Elige un ámbito profesional válido",
    "Select a valid title": "Elige un cargo válido",
    "Select no more than 20 valid practice areas": "Elige 20 áreas de práctica válidas como máximo",
    "Set up an authenticator app before requiring verification on login.":
        "Configura una app de autenticación antes de exigir la verificación al iniciar sesión.",
    "Sign in again to make this change.":
        "Vuelve a iniciar sesión para hacer este cambio.",
    "Sign-up isn't open on this Mike deployment yet, because it can't send confirmation emails. Ask the person who set it up to configure email, or log in if you already have an account.":
        "En esta instalación de Mike todavía no se pueden crear cuentas, porque no puede enviar correos de confirmación. Pide a quien la configuró que active el correo, o inicia sesión si ya tienes una cuenta.",
    "Single sign-on is not available for this domain.":
        "El inicio de sesión único (SSO) no está disponible para este dominio.",
    "Single sign-on is not enabled.": "El inicio de sesión único (SSO) no está activado.",
    "Slack MCP requires administrator setup because Slack does not support dynamic client registration.":
        "El MCP de Slack necesita que un administrador lo configure, porque Slack no admite el registro dinámico de clientes.",
    "Slack's hosted MCP endpoint is https://mcp.slack.com/mcp — other slack.com URLs answer with redirects or HTML error pages.":
        "La dirección MCP de Slack es https://mcp.slack.com/mcp. Las otras direcciones de slack.com responden con redirecciones o páginas de error.",
    "Something went wrong. Please try again.": "Algo salió mal. Inténtalo de nuevo.",
    "Source and target documents must be different.":
        "El documento de origen y el de destino deben ser distintos.",
    "Source document bytes not available.":
        "El archivo del documento de origen no está disponible.",
    "Source document has no active version": "El documento de origen no tiene una versión activa",
    "Source document has no active version.": "El documento de origen no tiene una versión activa.",
    "Source document not found": "No se encontró el documento de origen",
    "Source document not found.": "No se encontró el documento de origen.",
    "Start and end must both be dates or both be timestamps.":
        "El inicio y el término deben ser los dos fechas o los dos horas.",
    "Storage is not configured": "Falta configurar el almacenamiento de archivos",
    "Storage not configured": "Falta configurar el almacenamiento de archivos",
    "Supabase has not recorded a password for this account":
        "Esta cuenta no tiene una contraseña registrada",
    "Supplementary documents must be between 1 byte and {max} MB.":
        "Los documentos de apoyo pueden pesar hasta {max} MB y no pueden estar vacíos.",
    "Supplementary documents must be {max} MB or smaller.":
        "Los documentos de apoyo pueden pesar hasta {max} MB.",
    "Supply at most 100 document IDs.": "Se pueden consultar 100 documentos a la vez como máximo.",
    "Supply both start and end when changing event time.":
        "Para cambiar la hora del evento, indica el inicio y el término.",
    "Tabular workflows need at least one column before they can be opened source.":
        "Un flujo tabular necesita al menos una columna para publicarse como código abierto.",
    "Target project not found": "No se encontró el proyecto de destino",
    "That authenticator was not found.":
        "No se encontró esa app de autenticación.",
    "That email already has a pending invitation": "Ese correo ya tiene una invitación pendiente",
    "That invitation has already been answered": "Esa invitación ya se respondió",
    "That invitation has expired.": "Esa invitación venció.",
    "That person is already a member of this organization":
        "Esa persona ya es miembro de esta organización",
    "That person's access was not found.": "No se encontró el acceso de esa persona.",
    "That sign-in method is already linked to another account.":
        "Esa forma de iniciar sesión ya está vinculada a otra cuenta.",
    "That sign-in method is not linked to this account.":
        "Esa forma de iniciar sesión no está vinculada a esta cuenta.",
    "The Gmail draft changed since it was reviewed. Read it again and retry.":
        "El borrador de Gmail cambió después de revisarlo. Léelo de nuevo y vuelve a intentarlo.",
    "The Google Drive connection changed after this action was reviewed. Review a new action.":
        "La conexión con Google Drive cambió después de revisar esta acción. Pide la acción otra vez.",
    "The Google Drive connection changed. Review the action again.":
        "La conexión con Google Drive cambió. Revisa la acción de nuevo.",
    "The Google connection changed after this action was reviewed. Ask again to review it on the current connection.":
        "La conexión con Google cambió después de revisar esta acción. Pídela otra vez para revisarla con la conexión actual.",
    "The Google connection changed. Review the action again.":
        "La conexión con Google cambió. Revisa la acción de nuevo.",
    "The Google result is too large. Narrow the search or request fewer results.":
        "El resultado de Google es demasiado grande. Acota la búsqueda o pide menos resultados.",
    "The answers do not match the pending questions":
        "Las respuestas no corresponden a las preguntas pendientes",
    "The authentication handoff origin is not allowed.":
        "El origen desde el que se pasó la sesión no está permitido.",
    "The authentication request is invalid.":
        "La solicitud de autenticación no es válida.",
    "The connected sender address is not supported.":
        "No se puede enviar desde la dirección conectada.",
    "The creator is always an owner": "Quien lo creó siempre es propietario",
    "The document could not be read.": "No se pudo leer el documento.",
    "The document could not be read. Check that it is a valid .docx or .pdf file.":
        "No se pudo leer el documento. Comprueba que sea un archivo .docx o .pdf válido.",
    "The document is too large for a complete playbook review. Review a shorter document or selected sections.":
        "El documento es demasiado largo para una revisión completa con el manual. Revisa uno más corto o solo algunas secciones.",
    "The document is too large to import.": "El documento es demasiado largo para importarlo.",
    "The email or password is incorrect.": "El correo o la contraseña no son correctos.",
    "The event version is missing. Read the event again and retry.":
        "Falta la versión del evento. Léelo de nuevo y vuelve a intentarlo.",
    "The image is too large. Use one under 512 KB.":
        "La imagen es demasiado grande. Usa una de menos de 512 KB.",
    "The image must be a PNG, JPEG or WebP file.": "La imagen debe ser PNG, JPEG o WebP.",
    "The import stopped before it finished. Import the playbook again.":
        "La importación se detuvo antes de terminar. Importa el manual de nuevo.",
    "The model could not tie the imported rule “{rule}” to the source document.":
        "El modelo no pudo relacionar la regla importada «{rule}» con el documento de origen.",
    "The model did not return a result for this rule. Review it manually before completing the playbook review.":
        "El modelo no dio un resultado para esta regla. Revísala tú antes de terminar la revisión.",
    "The model did not return structured JSON.": "El modelo no respondió con el formato pedido.",
    "The model returned a review that did not match the expected format. Try again.":
        "El modelo devolvió una revisión con un formato inesperado. Inténtalo de nuevo.",
    "The model returned an empty response. Try again, or pick a different model.":
        "El modelo no respondió nada. Inténtalo de nuevo o elige otro modelo.",
    "The new password must be different from your current one.":
        "La contraseña nueva debe ser distinta de la actual.",
    "The organization's recovery period has ended.":
        "Terminó el plazo para recuperar la organización.",
    "The outcome is uncertain. Check Google Drive before trying again; Mike will not retry this action.":
        "No se sabe si la acción se hizo. Revisa Google Drive antes de intentarlo de nuevo: Mike no la repetirá.",
    "The outcome is uncertain. Check {service} before trying again; Mike will not retry it.":
        "No se sabe si la acción se hizo. Revisa {service} antes de intentarlo de nuevo: Mike no la repetirá.",
    "The playbook contains an invalid field or exceeds a field limit.":
        "El manual tiene un campo que no es válido o que supera su límite.",
    "The playbook could not be imported. Please try again.":
        "No se pudo importar el manual. Inténtalo de nuevo.",
    "The playbook is too large for a complete review. Split it into smaller playbooks.":
        "El manual es demasiado largo para una revisión completa. Divídelo en manuales más cortos.",
    "The playbook is too large to compile in one pass. Split it into smaller playbooks before importing.":
        "El manual es demasiado largo para importarlo de una vez. Divídelo en manuales más cortos.",
    "The playbook must be between 1 byte and {max} MB.":
        "El manual puede pesar hasta {max} MB y no puede estar vacío.",
    "The playbook name is too long.": "El nombre del manual es demasiado largo.",
    "The playbook was edited while the replacement was compiling. Replace it again.":
        "Alguien editó el manual mientras se preparaba el reemplazo. Vuelve a reemplazarlo.",
    "The project creator already has owner access": "Quien creó el proyecto ya es propietario",
    "The recovery period has ended or the selected member is no longer available. Refresh and try again.":
        "Terminó el plazo de recuperación o el miembro elegido ya no está disponible. Actualiza la página e inténtalo de nuevo.",
    "The request body is too large.":
        "La solicitud es demasiado grande.",
    "The request could not be completed. Please try again.":
        "No se pudo completar la solicitud. Inténtalo de nuevo.",
    "The request origin is not allowed.":
        "El origen de la solicitud no está permitido.",
    "The request ran longer than the maximum allowed time and was stopped.":
        "La solicitud superó el tiempo máximo y se detuvo.",
    "The request timed out because it stopped responding. Please try again.":
        "La solicitud se detuvo porque dejó de avanzar. Inténtalo de nuevo.",
    "The response was generated but could not be saved. Keep this document open and review its tracked changes in Word.":
        "La respuesta se generó, pero no se pudo guardar. Deja abierto este documento y revisa sus cambios registrados en Word.",
    "Cancelled by user.": "Respuesta detenida.",
    "The response was generated but could not be saved.":
        "La respuesta está lista, pero no se pudo guardar.",
    "The review failed. Try again.": "La revisión falló. Inténtalo de nuevo.",
    "The review stopped before it finished. Run it again.":
        "La revisión se detuvo antes de terminar. Ejecútala de nuevo.",
    "The review timed out before the model answered. Try again, or review a shorter document.":
        "La revisión tardó demasiado y el modelo no alcanzó a responder. Inténtalo de nuevo o revisa un documento más corto.",
    "The security check failed. Try again.":
        "La verificación de seguridad falló. Inténtalo de nuevo.",
    "The selected model did not finish within {minutes} min. Try again or select another model.":
        "El modelo elegido no terminó dentro del límite de {minutes} min. Inténtalo de nuevo o elige otro modelo.",
    "The selected model returned invalid structured output twice.":
        "El modelo elegido respondió dos veces con un formato que no sirve.",
    "The selected provider": "proveedor elegido",
    "The server's address is not allowed.": "La dirección del servidor no está permitida.",
    "The uploaded document could not be read.": "No se pudo leer el documento que subiste.",
    "The uploaded document is no longer available.":
        "El documento que subiste ya no está disponible.",
    "The uploaded file is not available yet.": "El archivo subido todavía no está disponible.",
    "The uploaded playbook could not be read.": "No se pudo leer el manual que subiste.",
    "The uploaded playbook is empty.": "El manual que subiste está vacío.",
    "The uploaded playbook is no longer available.": "El manual que subiste ya no está disponible.",
    "The uploaded playbook is too large.": "El manual que subiste es demasiado grande.",
    "The verification challenge expired. Try again.":
        "La verificación venció. Inténtalo de nuevo.",
    "The verification code is invalid or expired.":
        "El código de verificación no es válido o ya venció.",
    "The verification code was rejected. Try again.":
        "El código de verificación fue rechazado. Inténtalo de nuevo.",
    "The web search did not complete.": "La búsqueda web no terminó.",
    "The {provider} API key is not configured. Add your own key in Settings → API Keys or contact your administrator.":
        "Falta la clave de API de {provider}. Agrega la tuya en Ajustes → Claves de API o contacta a tu administrador.",
    "The {provider} API key was rejected. If you added your own key, check it in Settings → API Keys; otherwise contact your administrator.":
        "{provider} rechazó la clave de API. Si agregaste la tuya, revísala en Ajustes → Claves de API; si no, contacta a tu administrador.",
    "The {provider} account is out of credits. Top up, or select another model.":
        "La cuenta de {provider} no tiene saldo. Cárgale saldo o elige otro modelo.",
    "The {provider} account this server uses is out of credits. Select another model, or contact support.":
        "La cuenta de {provider} de este servidor no tiene saldo. Elige otro modelo o contacta a soporte.",
    "The {provider} plan doesn't include {model}. Select another model, or upgrade the plan.":
        "El plan de {provider} no incluye {model}. Elige otro modelo o mejora el plan.",
    "These questions have already been answered or are no longer active":
        "Estas preguntas ya se respondieron o ya no están activas",
    "This Drive file changed after it was reviewed. Read it again and review a new action.":
        "El archivo cambió después de revisar la acción. Léelo de nuevo y pide la acción otra vez.",
    "This Drive file could not be read within the processing limits. Open it in Google Drive.":
        "Este archivo superó los límites de lectura. Ábrelo en Google Drive.",
    "This Drive file exceeds this server's {max} MiB download limit. Open it in Google Drive.":
        "Este archivo supera el máximo de {max} MiB de este servidor. Ábrelo en Google Drive.",
    "This Drive file is in Trash. Restore it before changing it.":
        "Este archivo está en la papelera de Google Drive. Restáuralo antes de cambiarlo.",
    "This Drive file or destination changed after it was reviewed. Read it again and review a new action.":
        "El archivo o su destino cambió después de revisar la acción. Léelo de nuevo y pide la acción otra vez.",
    "This Google Drive action requires approval in the assistant.":
        "Esta acción de Google Drive necesita tu aprobación en el asistente.",
    "This Google Drive connection already covers your whole Drive. Reconnect Google Drive to switch to per-file access and add files one at a time.":
        "Esta conexión ya abarca todo tu Google Drive. Vuelve a conectarlo para dar acceso archivo por archivo.",
    "This Google Drive file is unavailable or access is not permitted.":
        "Este archivo de Google Drive no está disponible o no tienes acceso.",
    "This Google Drive tool is turned off in Settings → Connectors.":
        "Esta herramienta de Google Drive está desactivada en Ajustes → Conectores.",
    "This Google action requires approval in the assistant.":
        "Esta acción de Google necesita tu aprobación en el asistente.",
    "This Google tool is turned off in Settings → Connectors.":
        "Esta herramienta de Google está desactivada en Ajustes → Conectores.",
    "This Mike instance is already set up. Log in instead.":
        "Esta instalación de Mike ya está configurada. Inicia sesión con tu cuenta.",
    "This PDF has no text layer, so its content cannot be read. It is most likely scanned and needs OCR before it can be imported.":
        "Este PDF no tiene texto, así que no se puede leer. Lo más probable es que esté escaneado: pásale un reconocimiento de texto (OCR) antes de importarlo.",
    "This account has been suspended. Contact support for help.":
        "Esta cuenta está suspendida. Escribe a soporte para recibir ayuda.",
    "This account is being deleted.": "Esta cuenta se está eliminando.",
    "This action is too large to review in Mike.":
        "Esta acción es demasiado grande para revisarla en Mike.",
    "This action is too large to review in Mike. Use Google directly.":
        "Esta acción es demasiado grande para revisarla en Mike. Hazla en Google.",
    "This authentication handoff is invalid or has expired.":
        "Este traspaso de la sesión no es válido o venció.",
    "This chat includes documents or workflows from a different workspace. Choose ones from this workspace, or start a new chat here.":
        "Este chat incluye documentos o flujos de trabajo de otro espacio de trabajo. Elige los de este espacio o empieza un chat nuevo aquí.",
    "This chat is not shared directly with you.": "Este chat no se compartió contigo directamente.",
    "This connector is set to read-only in Settings → Connectors.":
        "Este conector está en solo lectura en Ajustes → Conectores.",
    "This connector needs to be authorized again.": "Hay que volver a autorizar este conector.",
    "This connector tool was changed, turned off, or removed after it was reviewed.":
        "La herramienta del conector cambió, se desactivó o se quitó después de revisarla.",
    "This document changed. Reopen the latest version and try again.":
        "Este documento cambió. Abre la última versión e inténtalo de nuevo.",
    "This email address can't be used to sign up. Contact support if you think this is a mistake.":
        "Este correo no se puede usar para crear una cuenta. Escribe a soporte si crees que es un error.",
    "This folder contains documents added by other people. Only the project owner can delete it.":
        "Esta carpeta contiene documentos que agregaron otras personas. Solo el propietario del proyecto puede eliminarla.",
    "This is not a valid {provider} model id. Choose a model saved in Model Providers.":
        "Ese no es un modelo válido de {provider}. Elige uno guardado en Proveedores de modelos.",
    "This link or code has expired. Request a new one.":
        "Este enlace o código venció. Pide uno nuevo.",
    "This model provider is turned off. Turn it on in Settings → API Keys or select another model.":
        "Este proveedor de modelos está desactivado. Actívalo en Ajustes → Claves de API o elige otro modelo.",
    "This organization has no default tabular review model. An owner or admin can choose one in Settings → Model Preferences.":
        "Esta organización no tiene un modelo para las revisiones tabulares. Un propietario o administrador puede elegirlo en Ajustes → Preferencias de modelos.",
    "This organization's owners have not allowed members to delete their data in bulk.":
        "Los propietarios de esta organización no permiten que los miembros eliminen sus datos en bloque.",
    "This organization's owners have not allowed members to export their data.":
        "Los propietarios de esta organización no permiten que los miembros exporten sus datos.",
    "This page could not be read.": "No se pudo leer esta página.",
    "This password is too weak. Use at least {min} characters with a mix of letters, numbers and symbols.":
        "Esta contraseña es muy débil. Usa al menos {min} caracteres, con letras, números y símbolos.",
    "This playbook has no source document.": "Este manual no tiene un documento de origen.",
    "This playbook is being replaced. Wait for the import to finish.":
        "Este manual se está reemplazando. Espera a que termine la importación.",
    "This provider does not keep a model list.": "Este proveedor no guarda una lista de modelos.",
    "This response is no longer being generated.": "Esta respuesta ya no está en curso.",
    "This review belongs to an organization and can only be moved to a project in the same organization.":
        "Esta revisión es de una organización y solo se puede mover a un proyecto de la misma organización.",
    "This review is no longer running.": "Esta revisión ya no está en curso.",
    "This review is still running. Delete it once it has finished.":
        "Esta revisión sigue en curso. Elimínala cuando termine.",
    "This review uses documents from the workspace it is in, so it cannot be moved to a project in another one.":
        "Esta revisión usa documentos de su espacio de trabajo, así que no se puede mover a un proyecto de otro.",
    "This sign-in attempt expired. Start again.":
        "Este intento de inicio de sesión venció. Empieza de nuevo.",
    "This sign-in attempt is no longer valid. Start again.":
        "Este intento de inicio de sesión ya no es válido. Empieza de nuevo.",
    "This sign-in method is not available.":
        "Esta forma de iniciar sesión no está disponible.",
    "This sign-in method is not enabled.":
        "Esta forma de iniciar sesión no está activada.",
    "This tabular review is already running elsewhere.":
        "Esta revisión tabular ya está en curso en otra parte.",
    "This tabular review is currently running.": "Esta revisión tabular está en curso.",
    "This tool could not complete its request.": "Esta herramienta no pudo completar su solicitud.",
    "This upload endpoint has been replaced by /upload-sessions.":
        "Esta forma de subir archivos se reemplazó por /upload-sessions.",
    "Too many attempts. Wait a few minutes and try again.":
        "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.",
    "Too many authentication requests. Please try again later.":
        "Demasiadas solicitudes de autenticación. Inténtalo de nuevo más tarde.",
    "Too many chat requests. Please try again later.":
        "Demasiadas solicitudes al asistente. Inténtalo de nuevo más tarde.",
    "Too many data deletion requests. Please try again later.":
        "Demasiadas solicitudes para eliminar datos. Inténtalo de nuevo más tarde.",
    "Too many emails were sent to this address. Wait a few minutes and try again.":
        "Se enviaron demasiados correos a esta dirección. Espera unos minutos e inténtalo de nuevo.",
    "Too many export requests. Please try again later.":
        "Demasiadas exportaciones. Inténtalo de nuevo más tarde.",
    "Too many login attempts. Please try again later.":
        "Demasiados intentos de inicio de sesión. Inténtalo de nuevo más tarde.",
    "Too many playbook imports. Please try again later.":
        "Demasiadas importaciones de manuales. Inténtalo de nuevo más tarde.",
    "Too many requests. Please try again later.":
        "Demasiadas solicitudes. Inténtalo de nuevo más tarde.",
    "Too many tool results. Please try again later.":
        "Demasiadas respuestas de herramientas. Inténtalo de nuevo más tarde.",
    "Too many upload requests. Please try again later.":
        "Hay demasiadas subidas seguidas. Inténtalo más tarde.",
    "Too many upload sessions. Please try again later.":
        "Has iniciado demasiadas subidas. Inténtalo más tarde.",
    "Too many uploads. Please try again later.":
        "Demasiadas subidas de archivos. Inténtalo de nuevo más tarde.",
    "Too many verification attempts. Please try again later.":
        "Demasiados intentos de verificación. Inténtalo de nuevo más tarde.",
    "Too many workflow imports. Please try again later.":
        "Demasiadas importaciones de flujos de trabajo. Inténtalo de nuevo más tarde.",
    "Unable to start single sign-on for this domain.":
        "No se pudo abrir el inicio de sesión único (SSO) para este dominio.",
    "Unable to verify authentication. Please sign in again.":
        "No se pudo verificar tu sesión. Vuelve a iniciar sesión.",
    "Unknown Google Drive tool.": "Esa herramienta de Google Drive no existe.",
    "Unknown Google action.": "Esa acción de Google no existe.",
    "Unknown Google read tool.": "Esa herramienta de Google no existe.",
    "Unknown Google tool.": "Esa herramienta de Google no existe.",
    "Unknown tool.": "Esa herramienta no existe.",
    "Unsupported file type: {type}. Allowed: {allowed}":
        "Tipo de archivo no admitido: {type}. Se admiten: {allowed}",
    "Unsupported provider": "Ese proveedor no está admitido",
    "Upload URLs can only be refreshed for a pending session":
        "Solo se pueden renovar los enlaces de una subida pendiente",
    "Upload batch exceeds the 2 GB total size limit":
        "Los archivos superan el máximo de 2 GB por subida",
    "Upload content type does not match the link":
        "El tipo de archivo no corresponde al enlace de subida",
    "Upload file not found": "No se encontró el archivo de la subida",
    "Upload session cannot be cancelled": "Esta subida ya no se puede cancelar",
    "Upload session expired": "La subida expiró",
    "Upload session is already being completed and cannot be cancelled":
        "La subida ya está terminando y no se puede cancelar",
    "Upload session is not active": "La subida ya no está activa",
    "Upload session not found": "No se encontró la subida",
    "Upload size does not match the link":
        "El tamaño del archivo no corresponde al enlace de subida",
    "Upload status was checked too often. Please try again shortly.":
        "Se consultó demasiadas veces el estado de la subida. Inténtalo en un momento.",
    "Upload the document before adding it.": "Sube el documento antes de agregarlo.",
    "Upload the playbook before importing it.": "Sube el manual antes de importarlo.",
    "Uploaded file type ({uploaded}) does not match version type ({version}).":
        "El tipo del archivo ({uploaded}) no es el de la versión ({version}).",
    "Use valid email addresses.": "Usa correos válidos.",
    "Verify the email address on your sign-in provider first.":
        "Primero verifica tu correo en el servicio con que inicias sesión.",
    "Verify with your authenticator app to continue.":
        "Verifica con tu app de autenticación para continuar.",
    "Version not found": "No se encontró la versión",
    "Web search is unavailable for this model.":
        "La búsqueda web no está disponible con este modelo.",
    "Web search is unavailable: the chosen search service has no API key set up.":
        "La búsqueda web no está disponible: falta la clave de API del servicio elegido.",
    "Web search is unavailable: the search service refused the request. Check its API key, plan and rate limit.":
        "La búsqueda web no está disponible: el servicio rechazó la solicitud. Revisa su clave de API, su plan y su límite de uso.",
    "Web search settings are not available yet.":
        "Los ajustes de la búsqueda web todavía no están disponibles.",
    "Web search settings changed while saving. Try again.":
        "Los ajustes de la búsqueda web cambiaron mientras se guardaban. Inténtalo de nuevo.",
    "Workflow contributions are disabled": "No se admiten aportes de flujos de trabajo",
    "Workflow not found": "No se encontró el flujo de trabajo",
    "Workflow not found or not editable":
        "No se encontró el flujo de trabajo o no lo puedes editar",
    "Workflow not found or not open-sourceable":
        "No se encontró el flujo de trabajo o no se puede publicar",
    "Workspace not found": "No se encontró el espacio de trabajo",
    "Workspace not found.": "No se encontró el espacio de trabajo.",
    "You are already a member of this organization": "Ya eres miembro de esta organización",
    "You are not a member of that organization.": "No eres miembro de esa organización.",
    "You are the only owner of {organizations}, and must appoint another owner or explicitly delete the organization before deleting your account.":
        "Eres la única persona propietaria de {organizations}. Antes de eliminar tu cuenta, nombra a otra persona propietaria o elimina la organización.",
    "You are the only owner of {organizations}. Make another member an owner, or delete the organization, before deleting your account.":
        "Eres la única persona propietaria de {organizations}. Antes de eliminar tu cuenta, nombra propietario a otro miembro o elimina la organización.",
    "You are the only owner of {organizations}. Make another member an owner, or delete the organization, before deleting your account. You are the only owner of {withContent}, and must appoint another owner or explicitly delete the organization before deleting your account.":
        "Eres la única persona propietaria de {organizations}, que tiene otros miembros, y de {withContent}, donde no hay más miembros. Antes de eliminar tu cuenta, nombra a otra persona propietaria en cada una o elimina la organización.",
    "You can view this playbook but not change it.": "Puedes ver este manual, pero no cambiarlo.",
    "You can't remove your only sign-in method.":
        "No puedes quitar tu única forma de iniciar sesión.",
    "You cannot share a chat with yourself.": "No puedes compartir un chat contigo.",
    "You cannot share a playbook with yourself.": "No puedes compartir un manual contigo.",
    "You cannot share a project with yourself.": "No puedes compartir un proyecto contigo.",
    "You cannot share a tabular review with yourself.":
        "No puedes compartir una revisión tabular contigo.",
    "You cannot share a workflow with yourself.":
        "No puedes compartir un flujo de trabajo contigo.",
    "You do not have access to this document.": "No tienes acceso a este documento.",
    "You do not have permission to access private organization content.":
        "No tienes permiso para ver el contenido privado de la organización.",
    "You do not have permission to add documents to this workflow.":
        "No tienes permiso para agregar documentos a este flujo de trabajo.",
    "You do not have permission to delete this chat": "No tienes permiso para eliminar este chat",
    "You do not have permission to delete this document.":
        "No tienes permiso para eliminar este documento.",
    "You do not have permission to delete this review":
        "No tienes permiso para eliminar esta revisión",
    "You do not have permission to delete this version.":
        "No tienes permiso para eliminar esta versión.",
    "You do not have permission to edit content in this project.":
        "No tienes permiso para editar el contenido de este proyecto.",
    "You do not have permission to edit content in this review.":
        "No tienes permiso para editar el contenido de esta revisión.",
    "You do not have permission to manage this memory.":
        "No tienes permiso para administrar esta memoria.",
    "You do not have permission to modify this chat": "No tienes permiso para cambiar este chat",
    "You do not have permission to move this review.":
        "No tienes permiso para mover esta revisión.",
    "You do not have permission to organize documents in this project.":
        "No tienes permiso para ordenar los documentos de este proyecto.",
    "You do not have permission to replace this version.":
        "No tienes permiso para reemplazar esta versión.",
    "You do not have permission to write in this project.":
        "No tienes permiso para escribir en este proyecto.",
    "You have reached the maximum number of authenticators. Remove one first.":
        "Llegaste al máximo de apps de autenticación. Quita una primero.",
    "Your OpenAI-compatible endpoint's base URL does not resolve to a public address. Update it in Model Providers or select another model.":
        "La URL base de tu endpoint compatible con OpenAI no lleva a una dirección pública. Cámbiala en Proveedores de modelos o elige otro modelo.",
    "Your organization's {provider} account is out of credits. Ask an organization admin to add credits or change the key.":
        "La cuenta de {provider} de tu organización no tiene saldo. Pide a un administrador que cargue saldo o cambie la clave.",
    "Your {provider} account is out of credits. Add credits to it, or change the key in Settings → API Keys.":
        "Tu cuenta de {provider} no tiene saldo. Cárgale saldo o cambia la clave en Ajustes → Claves de API.",
    unknown: "desconocido",
    "{email} does not belong to a Mike user.": "{email} no es de una persona que use Mike.",
    "{email} is not a member of this organization.": "{email} no es miembro de esta organización.",
    "{label} models are not available in the desktop app. Select another model.":
        "Los modelos de {label} no están disponibles en la app de escritorio. Elige otro.",
    "{model} isn't available with the {provider} API key. Select another model.":
        "{model} no está disponible con la clave de API de {provider}. Elige otro modelo.",
    "{name} needs an OAuth client. Create one in Google Cloud Console (APIs & Services → Credentials → Create credentials → OAuth client ID → Web application) with authorized redirect URI {redirectUri}, enable the {api}, then set GOOGLE_WORKSPACE_OAUTH_CLIENT_ID and GOOGLE_WORKSPACE_OAUTH_CLIENT_SECRET (or the Google Drive client variables) in backend/.env and restart. The redirect URI is derived from API_PUBLIC_URL, so fix that first if it is not the address browsers use to reach Mike.":
        "{name} necesita un cliente OAuth. Crea uno en Google Cloud Console (APIs y servicios → Credenciales → Crear credenciales → ID de cliente de OAuth → Aplicación web) con el URI de redireccionamiento autorizado {redirectUri}, activa la {api}, define GOOGLE_WORKSPACE_OAUTH_CLIENT_ID y GOOGLE_WORKSPACE_OAUTH_CLIENT_SECRET (o las variables del cliente de Google Drive) en backend/.env y reinicia. El URI de redireccionamiento sale de API_PUBLIC_URL: si no es la dirección con que los navegadores llegan a Mike, corrige eso primero.",
    "{provider} API key is not configured.": "Falta la clave de API ({provider}).",
    "{provider} API key is required to use {model}. Add an API key or select a different tabular review model.":
        "Para usar {model} hace falta una clave de API de {provider}. Agrégala o elige otro modelo para las revisiones tabulares.",
    "{provider} is turned off. Turn it on in Settings → API Keys or select a different tabular review model.":
        "{provider} está desactivado. Actívalo en Ajustes → Claves de API o elige otro modelo para las revisiones tabulares.",
    "{provider} rate limit or quota reached. Wait a moment and try again, or select another model.":
        "Se llegó al límite de uso de {provider}. Espera un momento e inténtalo de nuevo, o elige otro modelo.",
    "{provider} refused the request. Ask an administrator to check the account, or select another model.":
        "{provider} rechazó la solicitud. Pide a un administrador que revise la cuenta o elige otro modelo.",
    "{provider} refused the request. {remedy}": "{provider} rechazó la solicitud. {remedy}",
    "{provider} refused the request: \"{reason}\" {remedy}":
        "{provider} rechazó la solicitud: «{reason}» {remedy}",
    "{provider} stopped responding, so the request was ended. Please try again, or select another model.":
        "{provider} dejó de responder y la solicitud se detuvo. Inténtalo de nuevo o elige otro modelo.",
    "{provider} stream failed.": "Se cortó la respuesta de {provider}.",
    "{service} is not offered on this Mike server.": "Este servidor de Mike no ofrece {service}.",
    "“{model}” is not a model MikeOSS can use. Choose another model.":
        "Mike no puede usar el modelo «{model}». Elige otro.",
};
