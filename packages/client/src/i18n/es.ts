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
};
