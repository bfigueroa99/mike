// Spanish (Chile) for the interface: English source text → Spanish
// (docs/interface-language.md). The catalog test keeps it in step with the
// code: no missing entry and no unused one. Grouped by where the text first
// appears; a text shared by several screens is listed once. What starts in
// packages/ is in packages/client/src/i18n/es.ts.
import type { Catalog } from "@mike/client";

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
    "Unknown folder": "Carpeta desconocida",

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
    Hi: "Hola",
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

    // The assistant's responses
    "Mike couldn't write to the clipboard. Check your browser's clipboard permission, then try again.":
        "Mike no pudo copiar al portapapeles. Revisa el permiso del portapapeles en tu navegador e inténtalo de nuevo.",
    "Response copied": "Respuesta copiada",
    "Copy response": "Copiar respuesta",
    "Sorry, something went wrong.": "Lo siento, algo salió mal.",
    "Thinking...": "Pensando...",
    "Pondering...": "Meditando...",
    "Analyzing...": "Analizando...",
    "Reviewing...": "Revisando...",
    "Reasoning...": "Razonando...",
    "Thought process": "Razonamiento",
    "Connector call stopped": "Llamada al conector detenida",
    "Using connector...": "Usando el conector...",
    "Creating": "Creando",
    "Creation stopped": "Creación detenida",
    "Created": "Creado",
    "Replicating": "Copiando",
    "Replication failed": "No se pudo copiar",
    "Replication stopped": "Copia detenida",
    "Replicated": "Copiado",
    "Editing": "Editando",
    "Edit failed": "No se pudo editar",
    "Edit stopped": "Edición detenida",
    "Edited": "Editado",
    "Reading": "Leyendo",
    "Read": "Leído",
    "Read failed": "No se pudo leer",
    "Read stopped": "Lectura detenida",
    "Recording citations": "Registrando las citas",
    "Citation recording stopped": "Registro de citas detenido",
    "Could not record citations": "No se pudieron registrar las citas",
    "Citations": "Citas",
    "Could not verify quote": "No se pudo verificar la cita",
    "Quote could not be matched to the source text.":
        "La cita no coincide con el texto de la fuente.",
    "Asked for approval": "Pidió aprobación",
    "Asking for approval": "Pidiendo aprobación",
    "Asked for input": "Pidió información",
    "Asking for input": "Pidiendo información",
    Approved: "Aprobado",
    Rejected: "Rechazado",
    Skipped: "Omitido",
    "No documents attached": "No se adjuntaron documentos",
    Documents: "Documentos",
    Approval: "Aprobación",
    Question: "Pregunta",
    "Documents requested": "Documentos solicitados",
    "Couldn't save one or more accepts.": "No se pudo guardar una o más aceptaciones.",
    "Couldn't save one or more rejects.": "No se pudo guardar uno o más rechazos.",
    "Accepting all...": "Aceptando todo...",
    "Accept all": "Aceptar todo",
    "Rejecting all...": "Rechazando todo...",
    "Reject all": "Rechazar todo",

    // Searches in the responses
    "for “{query}”": "para «{query}»",
    "project documents": "los documentos del proyecto",
    "the document library": "la biblioteca de documentos",
    "the template library": "la biblioteca de plantillas",
    "this document": "este documento",
    documents: "los documentos",
    "Search stopped in {scope} for “{query}”": "Se detuvo la búsqueda de «{query}» en {scope}",
    "Searching {scope} for “{query}”": "Buscando «{query}» en {scope}",
    "Search failed in {scope} for “{query}”": "No se pudo buscar «{query}» en {scope}",
    "Searched {scope} for “{query}”": "Se buscó «{query}» en {scope}",
    "Searching the web for “{query}”": "Buscando «{query}» en la web",
    "Searching the web": "Buscando en la web",
    "Web search stopped for “{query}”": "Búsqueda web detenida para «{query}»",
    "Web search stopped": "Búsqueda web detenida",
    "Web search failed for “{query}”": "No se pudo buscar «{query}» en la web",
    "Web search unavailable": "Búsqueda web no disponible",
    "Searched the web for “{query}”": "Se buscó «{query}» en la web",
    "Searched the web": "Se buscó en la web",
    "{count} results": { one: "{count} resultado", other: "{count} resultados" },
    "{count} results for “{query}”": {
        one: "{count} resultado para «{query}»",
        other: "{count} resultados para «{query}»",
    },

    // Case law in the responses
    "Searching case law": "Buscando jurisprudencia",
    "Case law search failed": "No se pudo buscar jurisprudencia",
    "Case law search stopped": "Búsqueda de jurisprudencia detenida",
    "Searched case law": "Se buscó jurisprudencia",
    "{count} cases": { one: "{count} caso", other: "{count} casos" },
    "Fetching {cases}": "Obteniendo {cases}",
    "Case fetch failed": "No se pudieron obtener los casos",
    "Fetch of {cases} stopped": "Se detuvo la obtención de {cases}",
    "Fetched {cases}": "Obtención lista: {cases}",
    "{count} searches": { one: "{count} búsqueda", other: "{count} búsquedas" },
    "{searches} in {cases}": "{searches} en {cases}",
    "Running {searches}": "Ejecutando {searches}",
    "Case searches failed": "No se pudieron hacer las búsquedas en los casos",
    "Stopped {searches}": "Búsqueda detenida: {searches}",
    "Ran {searches}": "Búsqueda lista: {searches}",
    "{count} matches": { one: "{count} coincidencia", other: "{count} coincidencias" },
    "cluster {id}": "grupo {id}",
    case: "caso",
    "for “{query}” in {case}": "para «{query}» en {case}",
    "{count} matches for “{query}” in {case}": {
        one: "{count} coincidencia para «{query}» en {case}",
        other: "{count} coincidencias para «{query}» en {case}",
    },
    "{count} matches in {case}": {
        one: "{count} coincidencia en {case}",
        other: "{count} coincidencias en {case}",
    },
    "Searching case": "Buscando en el caso",
    "Case search failed": "No se pudo buscar en el caso",
    "Case search stopped": "Búsqueda en el caso detenida",
    "Searched case": "Se buscó en el caso",
    "{count} opinions": { one: "{count} opinión", other: "{count} opiniones" },
    "Reading case {case}": "Leyendo el caso {case}",
    "Case read failed {case}": "No se pudo leer el caso {case}",
    "Case read stopped {case}": "Se detuvo la lectura del caso {case}",
    "Read case {case}": "Se leyó el caso {case}",
    "{count} citations": { one: "{count} cita", other: "{count} citas" },
    "Verifying {citations}": "Verificando {citations}",
    "Citation verification failed": "No se pudieron verificar las citas",
    "Verification of {citations} stopped": "Se detuvo la verificación de {citations}",
    "Verified {citations}": "Verificación lista: {citations}",
    "Unknown case": "Caso desconocido",
    "{count} times": "{count} veces",
    "Citation {ref}": "Cita {ref}",
    "Search for “{query}” in {case}": "Búsqueda de «{query}» en {case}",
    "Searched for “{query}” in {case}": "Se buscó «{query}» en {case}",

    // Subagents
    Subagent: "Subagente",
    Subagents: "Subagentes",
    "Started {count} subagents": { one: "Inició un subagente", other: "Inició {count} subagentes" },
    "Resumed {count} subagents": { one: "Retomó un subagente", other: "Retomó {count} subagentes" },
    "Started {started} and resumed {resumed} subagents":
        "Inició {started} y retomó {resumed} subagentes",
    Resumed: "Retomado",
    Running: "En curso",
    "{count} steps": { one: "{count} paso", other: "{count} pasos" },
    "Completed in {steps}": "Terminado en {steps}",
    Completed: "Terminado",
    "Stopped at its limit": "Se detuvo en su límite",
    "partial brief": "informe parcial",
    "Waiting for your approval": "Esperando tu aprobación",
    "Asked Mike a question": "Le hizo una pregunta a Mike",
    "Couldn't finish": "No pudo terminar",
    Stopped: "Detenido",
    "Task from Mike": "Tarea de Mike",
    "Steps appear when the subagent finishes.": "Los pasos aparecen cuando el subagente termina.",
    "Returned a partial brief to Mike": "Entregó un informe parcial a Mike",
    "Returned a brief to Mike": "Entregó un informe a Mike",
    Brief: "Informe",
    "Asked Mike": "Le preguntó a Mike",
    "Subagent stopped": "Subagente detenido",
    "Subagent finished": "Subagente terminado",
    "{count} subagents finished": "{count} subagentes terminados",
    "{count} subagents stopped": "{count} subagentes detenidos",
    "Subagents finished: {finished}; stopped: {stopped}":
        "Subagentes terminados: {finished}; detenidos: {stopped}",

    // Tool activity
    "Preparing text...": "Preparando el texto...",
    "Recording citations...": "Registrando las citas...",
    "Asking for input...": "Pidiendo información...",
    "Creating document...": "Creando el documento...",
    "Creating spreadsheet...": "Creando la planilla...",
    "Creating presentation...": "Creando la presentación...",
    "Editing document...": "Editando el documento...",
    "Reading document...": "Leyendo el documento...",
    "Reading documents...": "Leyendo los documentos...",
    "Searching document...": "Buscando en el documento...",
    "Searching documents...": "Buscando en los documentos...",
    "Copying document...": "Copiando el documento...",
    "Reading workflow...": "Leyendo el flujo de trabajo...",
    "Loading workflows...": "Cargando los flujos de trabajo...",
    "Loading documents...": "Cargando los documentos...",
    "Searching case law...": "Buscando jurisprudencia...",
    "Fetching cases...": "Obteniendo los casos...",
    "Searching case...": "Buscando en el caso...",
    "Reading case...": "Leyendo el caso...",
    "Verifying citations...": "Verificando las citas...",
    "Searching the web...": "Buscando en la web...",
    "Reading web page...": "Leyendo la página web...",
    "Starting a subagent...": "Iniciando un subagente...",
    "Running {name}...": "Ejecutando {name}...",
    "Working...": "Trabajando...",

    // The assistant's windows and panels
    "Could not send these inputs. Please try again.":
        "No se pudieron enviar estas respuestas. Inténtalo de nuevo.",
    "Sending inputs…": "Enviando respuestas…",
    "Inputs sent": "Respuestas enviadas",
    Dismiss: "Cerrar",
    "Mike wants to run this action. Approve it to run it now.":
        "Mike quiere ejecutar esta acción. Apruébala para que se ejecute ahora.",
    Approve: "Aprobar",
    Unskip: "No omitir",
    Skip: "Omitir",
    Confirmed: "Confirmado",
    Confirm: "Confirmar",
    "Type your answer...": "Escribe tu respuesta...",
    Other: "Otro",
    "Add the following documents if available:": "Agrega estos documentos si los tienes:",
    "Delete file?": "¿Eliminar el archivo?",
    "Delete “{name}” and its versions? This cannot be undone.":
        "¿Eliminar «{name}» y sus versiones? Esto no se puede deshacer.",
    "Delete this file and its versions? This cannot be undone.":
        "¿Eliminar este archivo y sus versiones? Esto no se puede deshacer.",
    "Delete file": "Eliminar archivo",
    "Delete failed": "No se pudo eliminar",
    "You do not have permission to delete this file.":
        "No tienes permiso para eliminar este archivo.",
    "This file could not be deleted. Please try again.":
        "No se pudo eliminar este archivo. Inténtalo de nuevo.",
    "Open Documents": "Abrir documentos",
    Use: "Usar",
    "Ask for source documents before launching this workflow.":
        "Pide los documentos de origen antes de iniciar este flujo de trabajo.",
    "Show this action in the Assistant initial view.":
        "Muestra esta acción en la vista inicial del asistente.",
    "Assistant documents": "Documentos del asistente",
    "Add workflow": "Agregar flujo de trabajo",
    "Loading document": "Cargando documento",
    "No content was returned for this document.": "No llegó contenido para este documento.",
    "No document text returned.": "No llegó texto del documento.",
    "Sharing details could not be loaded, so access cannot be changed here.":
        "No se pudieron cargar los datos de acceso, así que aquí no se puede cambiar el acceso.",
    Access: "Acceso",
    Owners: "Propietarios",
    "The chat could not be left. Please try again.":
        "No se pudo salir del chat. Inténtalo de nuevo.",
    "Leave chat?": "¿Salir del chat?",
    "Your shared access will be removed. An owner can share this chat with you again.":
        "Se quitará tu acceso compartido. Un propietario puede volver a compartirte este chat.",
    "Chat not left": "No se salió del chat",
    "Could not load assistant workflows.": "No se pudieron cargar los flujos de trabajo del asistente.",
    "Could not save quick action.": "No se pudo guardar la acción rápida.",
    "Could not create quick action.": "No se pudo crear la acción rápida.",
    "Quick Actions": "Acciones rápidas",
    "New Quick Action": "Nueva acción rápida",
    "Quick Action": "Acción rápida",
    Add: "Agregar",
    "Creating…": "Creando…",
    Create: "Crear",
    "Saving…": "Guardando…",
    Save: "Guardar",
    "Search quick actions...": "Buscar acciones rápidas...",
    "No quick actions found.": "No se encontraron acciones rápidas.",
    Active: "Activa",
    Inactive: "Inactiva",
    Name: "Nombre",
    "Quick action name": "Nombre de la acción rápida",
    "Workflow used": "Flujo de trabajo",
    "Select an assistant workflow": "Elige un flujo de trabajo del asistente",
    Prompt: "Instrucción",
    "Prompt placed in the Assistant composer": "Instrucción que se pone en la caja del asistente",
    "Request document upload": "Pedir que se suban documentos",
    "Workflow commands": "Comandos de flujos de trabajo",

    // Connector actions waiting for approval
    To: "Para",
    Subject: "Asunto",
    Message: "Mensaje",
    Calendar: "Calendario",
    Event: "Evento",
    File: "Archivo",
    "Destination folder": "Carpeta de destino",
    "File type": "Tipo de archivo",
    "New contents": "Contenido nuevo",
    Draft: "Borrador",
    Title: "Título",
    Description: "Descripción",
    Location: "Ubicación",
    Start: "Inicio",
    "End (exclusive for all-day events)": "Fin (excluido en eventos de todo el día)",
    Attendees: "Asistentes",
    "Add labels": "Agregar etiquetas",
    "Remove labels": "Quitar etiquetas",
    Date: "Fecha",
    "Date and time": "Fecha y hora",
    "Time zone": "Zona horaria",
    Email: "Correo",
    "This replaces all file contents with the text shown below. Existing Google Doc formatting is replaced.":
        "Esto reemplaza todo el contenido del archivo por el texto de abajo. Se pierde el formato que tenía el documento de Google.",
    "This moves the item to Google Drive Trash. Trashing a folder affects its contents.":
        "Esto mueve el elemento a la papelera de Google Drive. Mover una carpeta a la papelera afecta a su contenido.",
    "Moving this item may change access inherited from its folder.":
        "Mover este elemento puede cambiar el acceso que hereda de su carpeta.",
    "Google will notify attendees of this change. Deleting an event sends cancellation notices.":
        "Google avisará de este cambio a los asistentes. Eliminar un evento envía avisos de cancelación.",
    "This deletes the draft. Review its contents before approving.":
        "Esto elimina el borrador. Revisa su contenido antes de aprobar.",
    "Requested by subagent:": "Lo pidió el subagente:",
    "This action takes no details.": "Esta acción no lleva detalles.",
    "Current item before this change": "El elemento antes de este cambio",

    // Activity and audit log
    "Audit log": "Registro de auditoría",
    "My Activity": "Mi actividad",
    "Audit log unavailable": "Registro de auditoría no disponible",
    "My Activity unavailable": "Mi actividad no disponible",
    "The audit log could not be loaded.": "No se pudo cargar el registro de auditoría.",
    "Your activity could not be loaded.": "No se pudo cargar tu actividad.",
    "No audit events yet": "Aún no hay eventos de auditoría",
    "No activity yet": "Aún no hay actividad",
    "Actions taken in this organization appear here.":
        "Aquí aparecen las acciones que se hacen en esta organización.",
    "Actions appear here as you use the app.":
        "Las acciones aparecen aquí a medida que usas la aplicación.",
    "Organization Settings": "Ajustes de la organización",
    "Search audit log…": "Buscar en el registro de auditoría…",
    "Search my activity…": "Buscar en mi actividad…",
    "{title} actions": "Acciones: {title}",
    Today: "Hoy",
    "Last 7 days": "Últimos 7 días",
    "Last 30 days": "Últimos 30 días",
    "This month": "Este mes",
    "Last month": "Mes pasado",
    "Custom range": "Rango personalizado",
    "Any date": "Cualquier fecha",
    "Date range": "Rango de fechas",
    "Date range: {range}": "Rango de fechas: {range}",
    "Select date range: {from} – {to}": "Elegir rango de fechas: {from} – {to}",
    "Filter by date range": "Filtrar por rango de fechas",
    "Start date": "Fecha de inicio",
    "End date": "Fecha de término",
    "YYYY-MM-DD": "AAAA-MM-DD",
    "{label} calendar": "Calendario: {label}",
    Month: "Mes",
    Year: "Año",
    Apply: "Aplicar",
    "Choose a start and end date.": "Elige una fecha de inicio y una de término.",
    "Enter a valid date in YYYY-MM-DD format.":
        "Escribe una fecha válida con el formato AAAA-MM-DD.",
    "End date must be on or after start date.":
        "La fecha de término no puede ser anterior a la de inicio.",
    "Dates cannot be in the future.": "Las fechas no pueden ser futuras.",
    "Date & time": "Fecha y hora",
    "Sort by date and time": "Ordenar por fecha y hora",
    "Performed by": "Hecho por",
    Workspace: "Espacio de trabajo",
    "Filter by workspace": "Filtrar por espacio de trabajo",
    "All workspaces": "Todos los espacios de trabajo",
    Action: "Acción",
    "Filter by action": "Filtrar por acción",
    "All actions": "Todas las acciones",
    Affected: "Elemento afectado",
    "Sort by affected": "Ordenar por elemento afectado",
    Feature: "Función",
    "Filter by feature": "Filtrar por función",
    "All features": "Todas las funciones",
    Status: "Estado",
    "Filter by status": "Filtrar por estado",
    "All statuses": "Todos los estados",
    Cancelled: "Cancelado",
    Failed: "Fallido",
    "Select all loaded entries": "Seleccionar todas las entradas cargadas",
    "Select {name}": "Seleccionar {name}",
    "Deselect rows": "Quitar la selección",
    "View details": "Ver detalles",
    "View details for {name}": "Ver detalles de {name}",
    "Open document": "Abrir documento",
    Export: "Exportar",
    "Export selected": "Exportar la selección",
    "Export this entry": "Exportar esta entrada",
    "Export unavailable": "Exportación no disponible",
    "Export audit log": "Exportar registro de auditoría",
    "Export My Activity": "Exportar mi actividad",
    "Export CSV": "Exportar CSV",
    "Exporting…": "Exportando…",
    Cancel: "Cancelar",
    "Current search and filters apply. Up to 2,000 events per export.":
        "Se aplican la búsqueda y los filtros actuales. Hasta 2.000 eventos por exportación.",
    "Select up to 2,000 entries to export at once.":
        "Selecciona hasta 2.000 entradas para exportar a la vez.",
    "Your export could not be created. Please try again.":
        "No se pudo crear la exportación. Inténtalo de nuevo.",
    "The audit log could not be exported. Please try again.":
        "No se pudo exportar el registro de auditoría. Inténtalo de nuevo.",
    "Your activity could not be exported. Please try again.":
        "No se pudo exportar tu actividad. Inténtalo de nuevo.",

    // One recorded event
    "Event details": "Detalles del evento",
    "Technical details": "Detalles técnicos",
    When: "Cuándo",
    Model: "Modelo",
    Document: "Documento",
    "Opening…": "Abriendo…",
    "End access": "Terminar acceso",
    "Open workflow": "Abrir flujo de trabajo",
    "Open review": "Abrir revisión",
    "Open chat": "Abrir chat",
    "Open project": "Abrir proyecto",
    "Read-only": "Solo lectura",
    "Read-only · access is logged": "Solo lectura · el acceso queda registrado",
    "You do not have access to this document.": "No tienes acceso a este documento.",
    "Could not open this item.": "No se pudo abrir este elemento.",
    "Could not end access.": "No se pudo terminar el acceso.",
    "Access unavailable": "Acceso no disponible",
    "You no longer have permission to access this item.":
        "Ya no tienes permiso para acceder a este elemento.",
    "This item is no longer available.": "Este elemento ya no está disponible.",
    "Event ID": "ID del evento",
    "Event code": "Código del evento",
    "Recorded title": "Título registrado",
    "Organization ID": "ID de la organización",
    "Project ID": "ID del proyecto",
    "Document ID": "ID del documento",
    "Chat ID": "ID del chat",
    "Review ID": "ID de la revisión",
    Metadata: "Metadatos",
    "Date unavailable": "Fecha no disponible",
    Yes: "Sí",
    No: "No",
    Role: "Rol",
    "Requested role change": "Cambio de rol solicitado",
    "Previous role": "Rol anterior",
    "Invited role": "Rol de la invitación",
    "Items transferred": "Elementos transferidos",
    "Items archived": "Elementos archivados",
    "Models available": "Modelos disponibles",
    Enabled: "Activo",
    "Scheduled deletion": "Eliminación programada",
    Format: "Formato",
    "Documents exported": "Documentos exportados",
    System: "Sistema",
    "Unknown user": "Usuario desconocido",
    Owner: "Propietario",
    Admin: "Administrador",
    Member: "Miembro",
    Recipient: "Destinatario",
    Provider: "Proveedor",
    Item: "Elemento",
    Organization: "Organización",
    Project: "Proyecto",
    Workflow: "Flujo de trabajo",
    Chat: "Chat",
    Chats: "Chats",
    Review: "Revisión",
    Playbook: "Manual",
    "Playbook run": "Ejecución de manual",
    Account: "Cuenta",
    Memory: "Memoria",
    "Word add-in": "Complemento de Word",
    Tabular: "Tabular",
    "the member": "un miembro",
    "the recipient": "un destinatario",
    "the document": "un documento",
    "{action} failed.": "Falló: {action}.",
    "{action} was cancelled.": "Se canceló: {action}.",
    "{action} is {status}.": "{action}: {status}.",
    "You changed the organization role for {name}.":
        "Cambiaste el rol de {name} en la organización.",
    "{actor} changed the organization role for {name}.":
        "{actor} cambió el rol de {name} en la organización.",
    "You invited {name}.": "Invitaste a {name}.",
    "{actor} invited {name}.": "{actor} invitó a {name}.",
    "You resent an invitation to {name}.": "Reenviaste una invitación a {name}.",
    "{actor} resent an invitation to {name}.": "{actor} reenvió una invitación a {name}.",
    "You uploaded {name}.": "Subiste {name}.",
    "{actor} uploaded {name}.": "{actor} subió {name}.",
    "You edited {name}.": "Editaste {name}.",
    "{actor} edited {name}.": "{actor} editó {name}.",
    "You generated {name}.": "Generaste {name}.",
    "{actor} generated {name}.": "{actor} generó {name}.",
    "{action} by you": "{action} por ti",
    "{action} by {actor}": "{action} por {actor}",

    // What each recorded action is called
    "Private content permission changed": "Cambio de permiso sobre contenido privado",
    "Private content accessed": "Contenido privado abierto",
    "Private content access ended": "Fin del acceso a contenido privado",
    "Provider key saved": "Clave de proveedor guardada",
    "Provider key removed": "Clave de proveedor quitada",
    "Provider key enabled": "Clave de proveedor activada",
    "Provider key disabled": "Clave de proveedor desactivada",
    "Personal keys allowed": "Claves personales permitidas",
    "Personal keys blocked": "Claves personales bloqueadas",
    "Member exports allowed": "Se permitieron exportaciones de miembros",
    "Member exports turned off": "Se desactivaron exportaciones de miembros",
    "Member data deletion allowed": "Se permitió que los miembros eliminen datos",
    "Member data deletion turned off": "Se impidió que los miembros eliminen datos",
    "Workspace preferences updated": "Preferencias del espacio de trabajo actualizadas",
    "Organization created": "Organización creada",
    "Organization deleted": "Organización eliminada",
    "Organization restored": "Organización restaurada",
    "Organization permanently deleted": "Organización eliminada definitivamente",
    "Organization data deleted": "Datos de la organización eliminados",
    "Invitation sent": "Invitación enviada",
    "Invitation accepted": "Invitación aceptada",
    "Invitation declined": "Invitación rechazada",
    "Invitation cancelled": "Invitación cancelada",
    "Invitation resent": "Invitación reenviada",
    "Member role changed": "Rol de miembro cambiado",
    "Member departed": "Miembro dejó la organización",
    "Member removed": "Miembro eliminado de la organización",
    "Member left": "Salida de miembro",
    "Logo updated": "Logo actualizado",
    "Logo removed": "Logo quitado",
    "Models updated": "Modelos actualizados",
    "Departed work transferred": "Trabajo transferido de un exmiembro",
    "Departed work archived": "Trabajo archivado de un exmiembro",
    "Departed work recovered": "Trabajo recuperado de un exmiembro",
    "Departed work deleted": "Trabajo eliminado de un exmiembro",
    "Departed work expired": "Trabajo vencido de un exmiembro",
    "Chat message sent": "Mensaje de chat enviado",
    "Chat message": "Mensaje de chat",
    "Document uploaded": "Documento subido",
    "Document upload": "Subida de documento",
    "Document generated": "Documento generado",
    "Document generation": "Generación de documento",
    "Document edited": "Documento editado",
    "Document edit": "Edición de documento",
    "Workflow applied": "Flujo de trabajo aplicado",
    "Workflow application": "Aplicación de flujo de trabajo",
    "Review created": "Revisión creada",
    "Review creation": "Creación de revisión",
    "Review run completed": "Ejecución de revisión terminada",
    "Review run": "Ejecución de revisión",
    "Playbook created": "Manual creado",
    "Playbook creation": "Creación de manual",
    "Playbook imported": "Manual importado",
    "Playbook import": "Importación de manual",
    "Playbook replaced": "Manual reemplazado",
    "Playbook replacement": "Reemplazo de manual",
    "Playbook deleted": "Manual eliminado",
    "Playbook deletion": "Eliminación de manual",
    "Playbook review run": "Revisión con manual ejecutada",
    "Playbook review": "Revisión con manual",
    "Playbook run deleted": "Ejecución de manual eliminada",
    "Playbook run deletion": "Eliminación de ejecución de manual",
    "Chats exported": "Chats exportados",
    "Chat export": "Exportación de chats",
    "Account data exported": "Datos de la cuenta exportados",
    "Account export": "Exportación de la cuenta",
    "Review exported": "Revisión exportada",
    "Review export": "Exportación de revisión",
    "Memory exported": "Memoria exportada",
    "Memory export": "Exportación de memoria",

    // Memory
    "Personal memory": "Memoria personal",
    "Memory in {organization}": "Memoria en {organization}",
    "Memory file": "Archivo de memoria",
    "Loading memory settings": "Cargando los ajustes de memoria",
    "Loading memory editor": "Cargando el editor de memoria",
    "Memory settings are unavailable": "Los ajustes de memoria no están disponibles",
    "Could not load memory settings. Please try again.":
        "No se pudieron cargar los ajustes de memoria. Inténtalo de nuevo.",
    "Let Mike curate useful details after your own conversations and use them in future answers. Only you can see it.":
        "Deja que Mike guarde detalles útiles después de tus propias conversaciones y los use en respuestas futuras. Solo tú puedes verla.",
    "Let Mike curate useful details after your saved conversations and use them in future answers.":
        "Deja que Mike guarde detalles útiles después de tus conversaciones guardadas y los use en respuestas futuras.",
    "Memory review scheduled": "Revisión de memoria programada",
    "Updating memory…": "Actualizando la memoria…",
    Saved: "Guardado",
    "Project memory changed while you were editing":
        "La memoria del proyecto cambió mientras editabas",
    "Memory changed while you were editing": "La memoria cambió mientras editabas",
    "Reload what is saved now, or keep your draft and let it save over the change.":
        "Carga lo que está guardado ahora, o conserva tu borrador y deja que se guarde sobre el cambio.",
    "Reload latest": "Cargar lo último",
    "Keep my draft": "Conservar mi borrador",
    "Memory update failed": "No se pudo actualizar la memoria",
    "The latest automatic update didn't finish. Existing memory is unchanged.":
        "La última actualización automática no terminó. La memoria que tenías no cambió.",
    "Memory changed while you were editing. Reload the page before saving again.":
        "La memoria cambió mientras editabas. Vuelve a cargar la página antes de guardar otra vez.",
    "Memory could not be saved. Your draft has been kept.":
        "No se pudo guardar la memoria. Tu borrador se conservó.",
    "Memory was turned off while you were editing, so your changes were not saved.":
        "La memoria se desactivó mientras editabas, así que tus cambios no se guardaron.",
    "Memory could not be turned on. Please try again.":
        "No se pudo activar la memoria. Inténtalo de nuevo.",
    "Memory could not be turned off. Please try again.":
        "No se pudo desactivar la memoria. Inténtalo de nuevo.",
    "Turn off and delete your memory in {organization}?":
        "¿Desactivar y eliminar tu memoria en {organization}?",
    "Turn off and delete your Personal memory?": "¿Desactivar y eliminar tu memoria personal?",
    "This will delete the existing memory.md file and your unsaved draft, cancel pending memory updates, and stop future memory updates here until you turn it on again.":
        "Se eliminarán el archivo memory.md y tu borrador sin guardar, se cancelarán las actualizaciones pendientes y la memoria no se actualizará aquí hasta que la vuelvas a activar.",
    "This will delete the existing memory.md file, cancel pending memory updates, and stop future memory updates here until you turn it on again.":
        "Se eliminará el archivo memory.md, se cancelarán las actualizaciones pendientes y la memoria no se actualizará aquí hasta que la vuelvas a activar.",
    Disable: "Desactivar",
    "That preference could not be saved. Please try again.":
        "No se pudo guardar esa preferencia. Inténtalo de nuevo.",
    "Project memory for new projects": "Memoria en los proyectos nuevos",
    "Choose whether memory is enabled by default for projects you create in any workspace. Project owners can still change it for each project.":
        "Elige si la memoria viene activada en los proyectos que crees en cualquier espacio de trabajo. Los propietarios pueden cambiarla en cada proyecto.",

    // Drafting environment
    "Integrated Drafting Environment": "Entorno integrado de redacción",
    "Open a Project to start drafting and reviewing with the help of the Project Assistant.":
        "Abre un proyecto para empezar a redactar y revisar con la ayuda del asistente del proyecto.",
    "New project": "Nuevo proyecto",
    Open: "Abrir",

    // Projects: the list, creating one, its details and its memory
    "the request failed": "la solicitud falló",
    "Project created, but access was not granted to {emails}: {detail}":
        "El proyecto se creó, pero no se pudo dar acceso a {emails}: {detail}",
    "The {count} selected files are still pending and will be attached when you try again.": {
        one: "Queda pendiente {count} archivo seleccionado, que se adjuntará cuando lo intentes de nuevo.",
        other: "Quedan pendientes {count} archivos seleccionados, que se adjuntarán cuando lo intentes de nuevo.",
    },
    "The attached files could not be uploaded. Please try again.":
        "No se pudieron subir los archivos adjuntos. Inténtalo de nuevo.",
    "Could not be added to the project: {names}.": "No se pudo agregar al proyecto: {names}.",
    "Failed to create project": "No se pudo crear el proyecto",
    Details: "Detalles",
    People: "Personas",
    Upload: "Subir",
    Next: "Siguiente",
    Continue: "Continuar",
    "Create project": "Crear proyecto",
    "Project name": "Nombre del proyecto",
    "Add project name": "Agrega el nombre del proyecto",
    "CM number": "N.º de cliente/asunto",
    "Add a CM number...": "Agrega un n.º de cliente/asunto...",
    Practice: "Área de práctica",
    "The project has been created, so its name, CM number and practice can no longer be changed here. Edit them from the project once this finishes.":
        "El proyecto ya se creó, así que aquí no se pueden cambiar su nombre, su n.º de cliente/asunto ni su área de práctica. Edítalos desde el proyecto cuando esto termine.",
    "Project memory": "Memoria del proyecto",
    "Project Memory": "Memoria del proyecto",
    "Enable project memory": "Activar la memoria del proyecto",
    On: "Activada",
    Off: "Desactivada",
    "Project owners": "Propietarios del proyecto",
    "No organization": "Sin organización",
    Organisation: "Organización",
    "Could not update project details.": "No se pudieron actualizar los detalles del proyecto.",
    Updated: "Actualizado",
    "Updating...": "Actualizando...",
    Update: "Actualizar",
    "Project memory changed while you were editing. Reopen memory before saving again.":
        "La memoria del proyecto cambió mientras editabas. Vuelve a abrirla antes de guardar otra vez.",
    "Project memory could not be saved. Your draft has been kept.":
        "No se pudo guardar la memoria del proyecto. Tu borrador se conservó.",
    "Project memory was turned off while you were editing, so your changes were not saved.":
        "La memoria del proyecto se desactivó mientras editabas, así que tus cambios no se guardaron.",
    "Project memory enabled": "Memoria del proyecto activada",
    "Project memory could not be enabled. Please try again.":
        "No se pudo activar la memoria del proyecto. Inténtalo de nuevo.",
    "Project memory could not be disabled. Please try again.":
        "No se pudo desactivar la memoria del proyecto. Inténtalo de nuevo.",
    Done: "Listo",
    "Project memory could not be loaded": "No se pudo cargar la memoria del proyecto",
    "Try again to inspect this project's shared memory.":
        "Inténtalo de nuevo para ver la memoria compartida de este proyecto.",
    "Consists of shared project context curated from chats in this project.":
        "Reúne el contexto compartido del proyecto, tomado de los chats de este proyecto.",
    "Project memory is off": "La memoria del proyecto está desactivada",
    "Turn it on to start a new shared project memory.md for future conversations.":
        "Actívala para empezar un nuevo memory.md compartido del proyecto en las próximas conversaciones.",
    "A project owner can enable memory for future project conversations.":
        "Un propietario del proyecto puede activar la memoria para las próximas conversaciones.",
    "Turn off project memory?": "¿Desactivar la memoria del proyecto?",
    "This will delete the existing project memory.md file and your unsaved draft, cancel pending memory updates, and stop future memory updates until you turn project memory on again.":
        "Se eliminarán el archivo memory.md del proyecto y tu borrador sin guardar, se cancelarán las actualizaciones pendientes y la memoria no se actualizará hasta que la vuelvas a activar.",
    "This will delete the existing project memory.md file, cancel pending memory updates, and stop future memory updates until you turn project memory on again.":
        "Se eliminará el archivo memory.md del proyecto, se cancelarán las actualizaciones pendientes y la memoria no se actualizará hasta que la vuelvas a activar.",
    "Close without saving?": "¿Cerrar sin guardar?",
    "The latest changes could not be saved to this project's memory.md. Closing now discards them.":
        "No se pudieron guardar los últimos cambios en el memory.md de este proyecto. Si cierras ahora, se pierden.",
    "Close without saving": "Cerrar sin guardar",
    "Loading project memory": "Cargando la memoria del proyecto",
    None: "Ninguna",
    "Select practice": "Elige un área de práctica",
    "Enter practice...": "Escribe el área de práctica...",
    Me: "Yo",
    All: "Todos",
    Private: "Privado",
    Public: "Público",
    "Private projects": "Privados",
    "Public projects": "Públicos",
    "My Projects": "Mis proyectos",
    "Shared with Me": "Compartidos conmigo",
    "Could not load projects.": "No se pudieron cargar los proyectos.",
    "Sort by project name": "Ordenar por nombre del proyecto",
    "Filter by access": "Filtrar por acceso",
    "All Access": "Todos los accesos",
    "Sort by CM": "Ordenar por cliente/asunto",
    "Filter by practice": "Filtrar por área de práctica",
    "All Practices": "Todas las áreas",
    "Filter by creator": "Filtrar por creador",
    "Created by {name}": "Creado por {name}",
    "Sort by files": "Ordenar por archivos",
    "Sort by chats": "Ordenar por chats",
    "Sort by tabular reviews": "Ordenar por revisiones tabulares",
    "Sort by created date": "Ordenar por fecha de creación",
    "{names} and {count} more": "{names} y {count} más",
    "{failed} of {total} projects couldn't be deleted ({names}). They are back in the list and still selected.":
        "Proyectos que no se pudieron eliminar: {failed} de {total} ({names}). Volvieron a la lista y siguen seleccionados.",
    "{failed} of {total} projects couldn't be deleted. They are back in the list and still selected.":
        "Proyectos que no se pudieron eliminar: {failed} de {total}. Volvieron a la lista y siguen seleccionados.",
    "Delete {count} projects": "Eliminar {count} proyectos",
    "Search projects…": "Buscar proyectos…",
    "Select all projects": "Seleccionar todos los proyectos",
    CM: "Cliente/asunto",
    Creator: "Creador",
    Files: "Archivos",
    "Tabular Reviews": "Revisiones tabulares",
    "No public projects": "No hay proyectos públicos",
    "No projects shared with you": "No hay proyectos compartidos contigo",
    "Upload documents into projects and to commence chats and tabular reviews with them.":
        "Sube documentos a un proyecto para iniciar chats y revisiones tabulares con ellos.",
    "Delete all selected projects?": "¿Eliminar todos los proyectos seleccionados?",
    "This will permanently delete every selected project you administer, including selected projects not currently shown. Every file within those projects will also be deleted. Projects you cannot delete will be skipped. Selected projects: {count}.":
        "Se eliminarán para siempre todos los proyectos seleccionados que administras, incluso los que no se ven ahora, y todos sus archivos. Los que no puedes eliminar se omitirán. Proyectos seleccionados: {count}.",
    "Private (Shared)": "Privado (compartido)",
    "Shared with everyone in {organization}": "Compartido con todos en {organization}",
    "Shared with everyone in the organisation": "Compartido con toda la organización",
    "Shared with individuals": "Compartido con algunas personas",
    "Shared with {count} users": {
        one: "Compartido con {count} usuario",
        other: "Compartido con {count} usuarios",
    },

    // Practice areas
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
    "Other practice": "Otra",
    "Technology and Telecommunications": "Tecnología y telecomunicaciones",

    // A project's workspace
    "Files could not be uploaded. Please try again.":
        "No se pudieron subir los archivos. Inténtalo de nuevo.",
    "These files could not be opened. Please try again.":
        "No se pudieron abrir estos archivos. Inténtalo de nuevo.",
    Explorer: "Explorador",
    "Explorer actions": "Acciones del explorador",
    "Select project": "Elegir proyecto",
    "New subfolder": "Nueva subcarpeta",
    "Go to project page": "Ir a la página del proyecto",
    "Collapse explorer": "Contraer explorador",
    "Expand explorer": "Expandir explorador",
    "Drop to upload": "Suelta para subir",
    "Document viewer": "Visor de documentos",
    "Drop files here to open": "Suelta archivos aquí para abrirlos",
    "Delete “{name}” and its versions, including any unsaved edits? This cannot be undone.":
        "¿Eliminar «{name}» y sus versiones, incluidos los cambios sin guardar? Esto no se puede deshacer.",
    "Delete this file and its versions, including any unsaved edits? This cannot be undone.":
        "¿Eliminar este archivo y sus versiones, incluidos los cambios sin guardar? Esto no se puede deshacer.",
    "Projects could not be loaded": "No se pudieron cargar los proyectos",
    "Some files were not uploaded": "Algunos archivos no se subieron",
    "Files could not be opened": "No se pudieron abrir los archivos",
    "Download failed": "No se pudo descargar",
    "Delete folder?": "¿Eliminar la carpeta?",
    "This will permanently delete “{name}” and the folders inside it. Total folders: {count}.":
        "Se eliminarán para siempre «{name}» y las carpetas que contiene. Carpetas en total: {count}.",
    "This will permanently delete the folder “{name}”.":
        "Se eliminará para siempre la carpeta «{name}».",
    "{count} documents inside will also be permanently deleted.": {
        one: "También se eliminará para siempre {count} documento que está adentro.",
        other: "También se eliminarán para siempre {count} documentos que están adentro.",
    },
    "The chat was not renamed": "No se cambió el nombre del chat",
    "The chat was not deleted": "No se eliminó el chat",
    "Some chats were not deleted": "Algunos chats no se eliminaron",
    "Delete chat?": "¿Eliminar el chat?",
    "Delete {count} chats?": "¿Eliminar {count} chats?",
    "This cannot be undone.": "Esto no se puede deshacer.",
    "{count} selected chats were skipped because only a project owner can delete them.": {
        one: "Se omitió {count} chat seleccionado porque solo un propietario del proyecto puede eliminarlo.",
        other: "Se omitieron {count} chats seleccionados porque solo un propietario del proyecto puede eliminarlos.",
    },
    "{count} chats were not deleted because the request failed. They remain selected so you can try again.": {
        one: "No se eliminó {count} chat porque la solicitud falló. Sigue seleccionado para que lo intentes de nuevo.",
        other: "No se eliminaron {count} chats porque la solicitud falló. Siguen seleccionados para que lo intentes de nuevo.",
    },
    "Extract data from project documents into tables using AI.":
        "Extrae datos de los documentos del proyecto a tablas con IA.",
    "Delete {count} chats": "Eliminar {count} chats",
    "Sort by chat name": "Ordenar por nombre del chat",
    "Ask questions and get answers grounded in the documents in this project.":
        "Haz preguntas y recibe respuestas basadas en los documentos de este proyecto.",
    "Deleting...": "Eliminando...",
    "Project documents": "Documentos del proyecto",
    Folder: "Carpeta",
    "Project not found": "No se encontró el proyecto",
    "Uploading {name}": "Subiendo {name}",
    "Folder name": "Nombre de la carpeta",
    "No documents in this project.": "Este proyecto no tiene documentos.",
    Download: "Descargar",
    "Delete folder": "Eliminar carpeta",
    "No version history.": "Sin historial de versiones.",
    Original: "Original",
    "[Deleted]": "[Eliminada]",
    "Rename version": "Cambiar nombre de la versión",
    "Create chat": "Crear chat",
    "Create review": "Crear revisión",
    "Back to Projects": "Volver a Proyectos",
    "Back to project documents": "Volver a los documentos del proyecto",
    "Search…": "Buscar…",
    "Edit details": "Editar detalles",
    "Delete project?": "¿Eliminar el proyecto?",
    "This will permanently delete the project and its related documents, chats, and tabular reviews.":
        "Se eliminarán para siempre el proyecto y sus documentos, chats y revisiones tabulares.",
    "You can drag and drop a document from the Explorer to the Chat.":
        "Puedes arrastrar un documento del explorador al chat.",
    "Ask the Chat to explain a difficult passage or summarise a project document.":
        "Pídele al chat que explique un pasaje difícil o resuma un documento del proyecto.",
    "Ask the Chat to edit a project document and save the changes as a new version.":
        "Pídele al chat que edite un documento del proyecto y guarde los cambios como una nueva versión.",
    "The Chat can create a new project document using your instructions and project context.":
        "El chat puede crear un documento nuevo del proyecto con tus instrucciones y el contexto del proyecto.",
    "Ask the Chat to replicate an existing document when you want a new draft based on it.":
        "Pídele al chat que copie un documento existente cuando quieras un borrador nuevo basado en él.",
    "Tip:": "Consejo:",
    "Previous tip": "Consejo anterior",
    "Tip {number} of {total}": "Consejo {number} de {total}",
    "Next tip": "Consejo siguiente",

    // The documents table (UI-ES-C3)
    Size: "Tamaño",
    Version: "Versión",
    Type: "Tipo",
    "That document is not loaded, so its versions cannot be changed. Reload and try again.":
        "Ese documento no está cargado, así que no se pueden cambiar sus versiones. Recarga la página e inténtalo de nuevo.",
    "Uploader only": "Solo quien lo subió",
    "Only the person who uploaded this document can replace this version's file.":
        "Solo la persona que subió este documento puede reemplazar el archivo de esta versión.",
    "Only the person who uploaded this document can delete document versions.":
        "Solo la persona que subió este documento puede eliminar sus versiones.",
    "This folder could not be deleted. Please try again.":
        "No se pudo eliminar esta carpeta. Inténtalo de nuevo.",
    "This document has no file yet, so it can't be renamed.":
        "Este documento todavía no tiene un archivo, así que no se le puede cambiar el nombre.",
    "This document could not be renamed. Please try again.":
        "No se pudo cambiar el nombre de este documento. Inténtalo de nuevo.",
    "Only the person who uploaded this document can delete it.":
        "Solo la persona que subió este documento puede eliminarlo.",
    "You can upload up to {max} supported documents at a time. Nothing was uploaded.":
        "Puedes subir hasta {max} documentos compatibles a la vez. No se subió nada.",
    "This folder could not be uploaded. Please try again.":
        "No se pudo subir esta carpeta. Inténtalo de nuevo.",
    "This folder could not be read. Try selecting it with Upload folder instead.":
        "No se pudo leer esta carpeta. Prueba a elegirla con Subir carpeta.",
    "This version could not be uploaded. Try again.":
        "No se pudo subir esta versión. Inténtalo de nuevo.",
    "This document could not be saved as a new version.":
        "No se pudo guardar este documento como una versión nueva.",
    "Select files in new folder": "Seleccionar los archivos de la carpeta nueva",
    "Rename document": "Cambiar el nombre del documento",
    "Select files in {folder}": "Seleccionar los archivos de {folder}",
    "Collapse {name}": "Contraer {name}",
    "Expand {name}": "Expandir {name}",
    "The selected files and folders could not be downloaded.":
        "No se pudieron descargar los archivos y carpetas seleccionados.",
    "Default ({column})": "Predeterminado ({column})",
    "Default Order": "Orden predeterminado",
    "Sort by name": "Ordenar por nombre",
    "Filter by file type": "Filtrar por tipo de archivo",
    "All Types": "Todos los tipos",
    "Sort by size": "Ordenar por tamaño",
    "Sort by version": "Ordenar por versión",
    "Sort by updated date": "Ordenar por fecha de actualización",
    "All matching files could not be selected. Please try again.":
        "No se pudieron seleccionar todos los archivos que coinciden. Inténtalo de nuevo.",
    "New subfolder inside": "Nueva subcarpeta dentro",
    "Rename folder": "Cambiar el nombre de la carpeta",
    "You are about to save “{source}” as a new version of “{target}”.":
        "Vas a guardar «{source}» como una versión nueva de «{target}».",
    "“{source}” will no longer exist as a separate document and its older versions will be deleted.":
        "«{source}» dejará de existir como documento aparte y se eliminarán sus versiones anteriores.",
    "“{source}” will no longer exist as a separate document.":
        "«{source}» dejará de existir como documento aparte.",
    "This will permanently delete {folders} and {files}.":
        "Esto eliminará para siempre {folders} y {files}.",
    "This will permanently delete {items}.": "Esto eliminará para siempre {items}.",
    "Drop files or folders here to upload": "Suelta archivos o carpetas aquí para subirlos",
    "Extension can't be changed": "No se puede cambiar la extensión",
    "Folder already exists": "La carpeta ya existe",
    "A folder named “{name}” already exists. This folder will be uploaded as “{suggested}”.":
        "Ya existe una carpeta llamada «{name}». Esta carpeta se subirá como «{suggested}».",
    "Delete selected items?": "¿Eliminar los elementos seleccionados?",
    "All nested folders and files contained in the selected folders will also be deleted.":
        "También se eliminarán todas las subcarpetas y los archivos que contienen las carpetas seleccionadas.",
    "Files owned by others will be skipped. This action cannot be undone.":
        "Se omitirán los archivos de otras personas. Esta acción no se puede deshacer.",
    "Save as new version?": "¿Guardar como versión nueva?",
    "Delete document?": "¿Eliminar el documento?",
    "Select all files and folders": "Seleccionar todos los archivos y carpetas",
    "Empty folder": "Carpeta vacía",
    "No matches found": "No se encontraron coincidencias",
    "Upload documents or drop files and folders here":
        "Sube documentos o suelta archivos y carpetas aquí",
    "Only an editor can add documents": "Solo un editor puede agregar documentos",
    "Keep {extension} at the end of the name.": "Deja {extension} al final del nombre.",
    "Keep the file's extension at the end of the name.":
        "Deja la extensión del archivo al final del nombre.",
    "{count} documents could not be moved out of their folders{names}.": {
        one: "No se pudo sacar {count} documento de su carpeta{names}.",
        other: "No se pudieron sacar {count} documentos de sus carpetas{names}.",
    },
    "{count} documents could not be moved{names}.": {
        one: "No se pudo mover {count} documento{names}.",
        other: "No se pudieron mover {count} documentos{names}.",
    },
    "{count} documents could not be deleted{names}. They are still in the list.": {
        one: "No se pudo eliminar {count} documento{names}. Sigue en la lista.",
        other: "No se pudieron eliminar {count} documentos{names}. Siguen en la lista.",
    },
    "{count} folders could not be deleted{names}. They are still in the list and stay selected.": {
        one: "No se pudo eliminar {count} carpeta{names}. Sigue en la lista y seleccionada.",
        other: "No se pudieron eliminar {count} carpetas{names}. Siguen en la lista y seleccionadas.",
    },
    "Delete {count} items": {
        one: "Eliminar {count} elemento",
        other: "Eliminar {count} elementos",
    },
    "“{name}” has {count} versions. Deleting this document will delete all of its versions.": {
        one: "«{name}» tiene {count} versión. Al eliminar este documento se eliminan todas sus versiones.",
        other: "«{name}» tiene {count} versiones. Al eliminar este documento se eliminan todas sus versiones.",
    },
    "{count} folders": { one: "{count} carpeta", other: "{count} carpetas" },
    "{count} files": { one: "{count} archivo", other: "{count} archivos" },

    // Upload progress and scanned PDFs
    "{count} of {total} uploaded": "{count} de {total} subidos",
    "No text layer: this PDF looks scanned, so the assistant cannot read it. Run OCR on it and upload it again.":
        "Sin capa de texto: este PDF parece escaneado, así que el asistente no puede leerlo. Pásale OCR y súbelo de nuevo.",
    "{count} of {total} pages have no text layer (likely scanned), so the assistant cannot read them.": {
        one: "{count} de {total} páginas no tiene capa de texto (parece escaneada), así que el asistente no puede leerla.",
        other: "{count} de {total} páginas no tienen capa de texto (parecen escaneadas), así que el asistente no puede leerlas.",
    },
    "{count} pages have no text layer (likely scanned), so the assistant cannot read them.": {
        one: "{count} página no tiene capa de texto (parece escaneada), así que el asistente no puede leerla.",
        other: "{count} páginas no tienen capa de texto (parecen escaneadas), así que el asistente no puede leerlas.",
    },
    "No text layer": "Sin capa de texto",
    "This PDF looks scanned, so the assistant cannot read it. Run OCR on it and upload it again.":
        "Este PDF parece escaneado, así que el asistente no puede leerlo. Pásale OCR y súbelo de nuevo.",
    "A page has no text layer": "Una página no tiene capa de texto",
    "Some pages have no text layer": "Algunas páginas no tienen capa de texto",
    "{count} of {total} pages look scanned, so the assistant cannot read them.": {
        one: "{count} de {total} páginas parece escaneada, así que el asistente no puede leerla.",
        other: "{count} de {total} páginas parecen escaneadas, así que el asistente no puede leerlas.",
    },
    "{count} pages look scanned, so the assistant cannot read them.": {
        one: "{count} página parece escaneada, así que el asistente no puede leerla.",
        other: "{count} páginas parecen escaneadas, así que el asistente no puede leerlas.",
    },

    // The library (UI-ES-C4)
    Templates: "Plantillas",
    Presets: "Predefinidas",
    "Search documents...": "Buscar documentos...",
    "Search templates...": "Buscar plantillas...",
    "More actions": "Más acciones",
    "Add preset templates": "Agregar plantillas predefinidas",
    "Something went wrong. Please try again.": "Algo salió mal. Inténtalo de nuevo.",
    "Import…": "Importando…",
    Imported: { one: "Importada", other: "Importadas" },
    "Preset templates": "Plantillas predefinidas",
    "Import {count}": "Importar {count}",
    Import: "Importar",
    "Search presets...": "Buscar plantillas predefinidas...",
    "Preset not added": "No se agregó la plantilla",

    // Shared document and file pieces (UI-ES-C5)
    "Add by email...": "Agregar por correo...",
    "Add user": "Agregar persona",
    "Enter a valid email.": "Escribe un correo válido.",
    "{email} does not belong to a Mike user.": "{email} no es de una persona que use Mike.",
    "Could not add this user. Try again.": "No se pudo agregar a esta persona. Inténtalo de nuevo.",
    "Your changes could not be saved, so this edit was left as it is.":
        "No se pudieron guardar tus cambios, así que esta edición quedó como estaba.",
    "Tracked change": "Cambio propuesto",
    "Remove {name}": "Quitar {name}",
    "Name is required.": "El nombre es obligatorio.",
    "File extensions cannot be changed here. Keep {extension} at the end of the name.":
        "La extensión del archivo no se puede cambiar aquí. Deja {extension} al final del nombre.",
    "File extensions cannot be changed here.": "La extensión del archivo no se puede cambiar aquí.",
    "Could not save the new name. Try again.":
        "No se pudo guardar el nombre nuevo. Inténtalo de nuevo.",
    "The new version could not be uploaded. Try again.":
        "No se pudo subir la versión nueva. Inténtalo de nuevo.",
    "This version could not be replaced. Try again.":
        "No se pudo reemplazar esta versión. Inténtalo de nuevo.",
    "Resize document view": "Cambiar el ancho de la vista del documento",
    "Close panel": "Cerrar el panel",
    "Resize document panel": "Cambiar el ancho del panel del documento",
    "Save name": "Guardar el nombre",
    "Edit name": "Editar el nombre",
    "Document Data": "Datos del documento",
    "Uploaded by": "Subido por",
    Uploaded: "Subido",
    Pages: "Páginas",
    Versions: "Versiones",
    Deleted: "Eliminada",
    "Replace {name}": "Reemplazar {name}",
    "Replace version file": "Reemplazar el archivo de la versión",
    "Download {name}": "Descargar {name}",
    "Download version": "Descargar la versión",
    "Delete {name}": "Eliminar {name}",
    "Delete version": "Eliminar la versión",
    "Only the person who uploaded this document can delete its versions":
        "Solo la persona que subió este documento puede eliminar sus versiones",
    "New version not uploaded": "No se subió la versión nueva",
    "Dismiss warning": "Cerrar el aviso",
    "Delete document": "Eliminar documento",
    "Only the person who uploaded this document can delete it":
        "Solo la persona que subió este documento puede eliminarlo",
    "Upload new version": "Subir versión nueva",
    "Replace version?": "¿Reemplazar la versión?",
    "This will wipe “{version}” and replace it with {file}. Save as a new version instead if you want to keep both copies.":
        "Se borrará «{version}» y en su lugar quedará {file}. Si quieres conservar las dos copias, guárdalo como versión nueva.",
    "the selected file": "el archivo elegido",
    Replace: "Reemplazar",
    "Version {number}": "Versión {number}",
    "Add to chat": "Agregar al chat",
    "This file could not be renamed. Please try again.":
        "No se pudo cambiar el nombre de este archivo. Inténtalo de nuevo.",
    "File name": "Nombre del archivo",
    "Rename failed": "No se cambió el nombre",
    "This file action could not be completed. Please try again.":
        "No se pudo completar la acción con este archivo. Inténtalo de nuevo.",
    "File action failed": "No se completó la acción",
    "Document Viewer": "Visor de documentos",
    "Close {name}": "Cerrar {name}",
    Edit: "Editar",
    "Stop editing": "Dejar de editar",
    "Enable editing": "Activar la edición",
    "Not saved": "Sin guardar",
    "Open link": "Abrir enlace",
    "This file could not be downloaded. Please try again.":
        "No se pudo descargar este archivo. Inténtalo de nuevo.",
    "Upload folder": "Subir carpeta",
    "Retry loading document versions": "Volver a cargar las versiones del documento",
    "Could not load versions. Click to retry.":
        "No se pudieron cargar las versiones. Haz clic para intentarlo de nuevo.",
    "Choose document version, currently V{number}":
        "Elegir la versión del documento; ahora, la V{number}",
    "Choose document version": "Elegir la versión del documento",
    "Save changes before switching versions": "Guarda los cambios antes de cambiar de versión",
    Current: "Actual",
    "Select all files in {name}": "Seleccionar todos los archivos de {name}",
    "Expand {name} and load all files before selecting it":
        "Expande {name} y carga todos sus archivos antes de seleccionar todo",
    Empty: "Sin archivos",
    "Search...": "Buscar...",
    "No documents yet": "Aún no hay documentos",
    "File directory": "Directorio de archivos",
    "No templates yet": "Aún no hay plantillas",
    "Loading project files": "Cargando los archivos del proyecto",
    "{count} files selected": {
        one: "{count} archivo seleccionado",
        other: "{count} archivos seleccionados",
    },
    "Filter by person": "Filtrar por persona",
    "Performed by {name}": "Hecho por {name}",
    "Search people": "Buscar personas",
    "Search name or email": "Buscar por nombre o correo",
    "All people": "Todas las personas",
    "Loading people": "Cargando personas",
    "No people found.": "No se encontraron personas.",
    "Could not load people.": "No se pudieron cargar las personas.",
    "Loading people…": "Cargando personas…",
    "Load more people": "Cargar más personas",
    View: "Ver",
    "Edit CM No.": "Editar n.º de cliente/asunto",
    "Show all versions": "Mostrar todas las versiones",
    "Remove from subfolder": "Sacar de la subcarpeta",
    "Clear results": "Borrar resultados",
    Activate: "Activar",
    Deactivate: "Desactivar",
    "Open row actions": "Abrir las acciones de la fila",
    "Retry loading": "Volver a cargar",
    "Load more": "Cargar más",
    "Toolbar actions": "Acciones de la barra",

    // Shared document types
    Case: "Caso",

    // Document viewers
    "This comment could not be shown in the document.":
        "No se pudo mostrar este comentario en el documento.",
    "This comment could not be deleted. Please try again.":
        "No se pudo eliminar este comentario. Inténtalo de nuevo.",
    "Comment by {name}": "Comentario de {name}",
    "Unknown author": "Autor desconocido",
    "Actions for comment by {name}": "Acciones del comentario de {name}",
    "Actions for reply by {name}": "Acciones de la respuesta de {name}",
    "Empty comment": "Comentario vacío",
    Resolved: "Resuelto",
    Reply: "Responder",
    "This document is read-only.": "Este documento es de solo lectura.",
    "An author name is required to add comments.": "Para comentar hace falta un nombre de autor.",
    "Select text in the document, then choose New comment.":
        "Selecciona texto en el documento y después elige Comentario nuevo.",
    "Select the passage again, then choose New comment.":
        "Vuelve a seleccionar el pasaje y después elige Comentario nuevo.",
    "The selected passage changed. Your draft is still here; cancel and select the passage again before adding the comment.":
        "El pasaje seleccionado cambió. Tu borrador sigue aquí: cancela y vuelve a seleccionar el pasaje antes de agregar el comentario.",
    "This comment could not be added. Your draft is still here; try again or cancel to choose another passage.":
        "No se pudo agregar este comentario. Tu borrador sigue aquí: inténtalo de nuevo o cancela para elegir otro pasaje.",
    "Comment added.": "Comentario agregado.",
    "This comment could not be added. Your draft is still here; please try again.":
        "No se pudo agregar este comentario. Tu borrador sigue aquí: inténtalo de nuevo.",
    "New comment": "Comentario nuevo",
    "Write a comment…": "Escribe un comentario…",
    "This document is read-only. Your draft is kept until you cancel.":
        "Este documento es de solo lectura. Tu borrador se conserva hasta que canceles.",
    "Add comment": "Agregar comentario",
    "Your edit could not be saved. Your draft is kept; please try again.":
        "No se pudo guardar tu edición. Tu borrador se conserva: inténtalo de nuevo.",
    "Edit comment": "Editar comentario",
    "Your reply could not be added. Your draft is kept; please try again.":
        "No se pudo agregar tu respuesta. Tu borrador se conserva: inténtalo de nuevo.",
    "Reply to comment": "Responder al comentario",
    "Write a reply…": "Escribe una respuesta…",
    "Navigation pane": "Panel de navegación",
    More: "Más",
    "Zoom in": "Acercar",
    "Zoom out": "Alejar",
    "This action could not be applied. Please try again.":
        "No se pudo aplicar esta acción. Inténtalo de nuevo.",
    "View comment": "Ver comentario",
    "Delete comment": "Eliminar comentario",
    "Accept tracked change": "Aceptar cambio propuesto",
    "Reject tracked change": "Rechazar cambio propuesto",
    "Unable to update document": "No se pudo actualizar el documento",
    "Document comments": "Comentarios del documento",
    Comments: "Comentarios",
    "Close comments": "Cerrar comentarios",
    "No comments.": "No hay comentarios.",
    "Changes not saved": "Cambios sin guardar",
    "This document could not be downloaded. Your edits are still open; please try again.":
        "No se pudo descargar este documento. Tus ediciones siguen abiertas: inténtalo de nuevo.",
    "This document could not be displayed. Please download it to view it.":
        "No se pudo mostrar este documento. Descárgalo para verlo.",
    "Couldn't open this document": "No se pudo abrir este documento",
    "This document can't be displayed here. Download it to open it in Word.":
        "Este documento no se puede mostrar aquí. Descárgalo para abrirlo en Word.",
    "Some document fonts could not be loaded. Text may look different.":
        "No se pudieron cargar algunas fuentes del documento. El texto puede verse distinto.",
    "Failed to load document.": "No se pudo cargar el documento.",
    "Legacy or encrypted Excel files cannot be previewed here.":
        "Aquí no se pueden previsualizar archivos de Excel antiguos o cifrados.",
    "For preview, save an unencrypted .xlsx copy and upload it.":
        "Para previsualizarlo, guarda una copia .xlsx sin cifrar y súbela.",
    "This spreadsheet could not be displayed.": "No se pudo mostrar esta planilla.",
    "Download the original, or try saving a new .xlsx copy.":
        "Descarga el original o prueba a guardar una copia .xlsx nueva.",
    "Failed to load spreadsheet.": "No se pudo cargar la planilla.",
    "This document changed elsewhere. Download your edits before reopening the latest version.":
        "Este documento cambió en otro lugar. Descarga tus ediciones antes de volver a abrir la última versión.",
    "Changes could not be saved. Your edits are still open. Press Cmd/Ctrl+S to retry, or download a copy.":
        "No se pudieron guardar los cambios. Tus ediciones siguen abiertas. Presiona Cmd/Ctrl+S para reintentar o descarga una copia.",
    "This document could not be loaded. Please try again.":
        "No se pudo cargar este documento. Inténtalo de nuevo.",

    // Assistant, the rest
    "{count} files added": { one: "{count} archivo agregado", other: "{count} archivos agregados" },
    "+ Add": "+ Agregar",
    "Couldn't save accept — reverted.": "No se pudo guardar la aceptación, así que se deshizo.",
    "Couldn't save reject — reverted.": "No se pudo guardar el rechazo, así que se deshizo.",
    "Could not load this document.": "No se pudo cargar este documento.",
    "This source is temporarily rate limited. Please try again in about {count} seconds.": {
        one: "Esta fuente limitó las consultas por un momento. Inténtalo de nuevo en {count} segundo.",
        other: "Esta fuente limitó las consultas por un momento. Inténtalo de nuevo en unos {count} segundos.",
    },
    "This source is temporarily rate limited. Please try again shortly.":
        "Esta fuente limitó las consultas por un momento. Inténtalo de nuevo en unos segundos.",
    "Could not load this document. Please try again shortly.":
        "No se pudo cargar este documento. Inténtalo de nuevo en unos segundos.",
    "Case {id}": "Caso {id}",
    "{count} tracked changes across {documents} documents": {
        one: "{count} cambio propuesto en {documents} documentos",
        other: "{count} cambios propuestos en {documents} documentos",
    },
    "{count} tracked changes": {
        one: "{count} cambio propuesto",
        other: "{count} cambios propuestos",
    },
    "{count} resolved tracked changes across {documents} documents": {
        one: "{count} cambio propuesto resuelto en {documents} documentos",
        other: "{count} cambios propuestos resueltos en {documents} documentos",
    },
    "{count} resolved tracked changes": {
        one: "{count} cambio propuesto resuelto",
        other: "{count} cambios propuestos resueltos",
    },
    "Removed {count} citations": {
        one: "Se quitó {count} cita",
        other: "Se quitaron {count} citas",
    },
    "{removed} and {recorded}": "{removed} y {recorded}",
    "recorded {count} citations": { one: "se registró {count}", other: "se registraron {count}" },
    "Recorded {count} citations": {
        one: "Se registró {count} cita",
        other: "Se registraron {count} citas",
    },
    "{count} quotes not found in the source": {
        one: "{count} texto citado no está en la fuente",
        other: "{count} textos citados no están en la fuente",
    },
    "{count} citations refused": {
        one: "{count} cita rechazada",
        other: "{count} citas rechazadas",
    },
    from: "de",

    // Assistant, the rest
    Bold: "Negrita",
    "Not bold": "Sin negrita",
    Italic: "Cursiva",
    "Not italic": "Sin cursiva",
    Underlined: "Subrayado",
    "Not underlined": "Sin subrayado",
    "No reasoning": "Sin razonamiento",
    "{tokens} tokens": "{tokens} tokens",
    "{tokens} budget allocated": "presupuesto de {tokens}",
    "Main: {run}.": "Principal: {run}.",
    "Subagents total: {tokens} tokens.": "Subagentes, en total: {tokens} tokens.",
    // Tabular reviews: list, new review and columns
    "All reviews": "Todas",
    "In Project": "En un proyecto",
    Standalone: "Independientes",
    "Review created, but access was not granted to {people}: {detail}":
        "La revisión se creó, pero no se dio acceso a {people}: {detail}",
    "Search reviews…": "Buscar revisiones…",
    "New tabular review": "Nueva revisión tabular",
    "New Tabular Review": "Nueva revisión tabular",
    "Extract data from documents into tables using AI.":
        "Extrae datos de tus documentos y ordénalos en tablas con IA.",
    "Delete all selected reviews?": "¿Eliminar todas las revisiones seleccionadas?",
    "This will permanently delete every selected review you administer, including selected reviews not currently shown. Their review results and associated data will also be deleted. Reviews you cannot delete will be skipped. {count} reviews are selected.": {
        one: "Se eliminarán para siempre las revisiones seleccionadas que administras, incluso las que ahora no se muestran, junto con sus resultados y datos asociados. Las que no puedes eliminar se omitirán. Hay {count} revisión seleccionada.",
        other: "Se eliminarán para siempre las revisiones seleccionadas que administras, incluso las que ahora no se muestran, junto con sus resultados y datos asociados. Las que no puedes eliminar se omitirán. Hay {count} revisiones seleccionadas.",
    },
    "New column": "Nueva columna",
    "Add columns": "Agregar columnas",
    "Column {number}": "Columna {number}",
    "Remove column": "Quitar columna",
    "Column title": "Título de la columna",
    "Column name": "Nombre de la columna",
    "Column presets": "Columnas predefinidas",
    "No Preset": "Sin columna predefinida",
    Tags: "Etiquetas",
    "Add tag…": "Agregar etiqueta…",
    "Add tags…": "Agregar etiquetas…",
    "Press Enter or comma to add a tag.": "Presiona Enter o coma para agregar una etiqueta.",
    "Auto-Generate Prompt": "Generar instrucción",
    "Auto-generate": "Generar",
    "Write the analysis prompt — describe what Mike should extract from each document for this column…":
        "Escribe la instrucción de análisis: qué debe extraer Mike de cada documento para esta columna…",
    "Add another column": "Agregar otra columna",
    "Could not create the review.": "No se pudo crear la revisión.",
    "The selected files could not be uploaded. Please try again.":
        "No se pudieron subir los archivos seleccionados. Inténtalo de nuevo.",
    "Loading templates...": "Cargando plantillas...",
    "No template - start from scratch": "Sin plantilla: empezar desde cero",
    "No projects found": "No se encontraron proyectos",
    "Uploading...": "Subiendo...",
    "Creating...": "Creando...",
    "Saving...": "Guardando...",
    "Applying...": "Aplicando...",
    "The review has been created — add documents from the review itself.":
        "La revisión ya se creó: agrega los documentos desde ella.",
    "The review has been created — its details and access can be changed from the review itself.":
        "La revisión ya se creó: sus detalles y su acceso se cambian desde ella.",
    "Review name": "Nombre de la revisión",
    "Workflow template": "Plantilla de flujo de trabajo",
    "Create under a project": "Crear dentro de un proyecto",
    "Select project...": "Seleccionar proyecto...",
    "Document grouping": "Agrupación de documentos",
    "Treat documents in the same folder as one review row":
        "Tratar los documentos de una misma carpeta como una sola fila",
    "Review owners": "Propietarios de la revisión",
    "The review has been created, so its documents can no longer be changed here. Add documents from the review once access has been granted.":
        "La revisión ya se creó, así que aquí no se pueden cambiar sus documentos. Agrégalos desde la revisión cuando se haya dado el acceso.",
    "Sort by review name": "Ordenar por nombre de la revisión",
    "Sort by columns": "Ordenar por columnas",
    "Sort by documents": "Ordenar por documentos",
    "Select all reviews": "Seleccionar todas las revisiones",
    Columns: "Columnas",
    "Filter by project": "Filtrar por proyecto",
    "All Projects": "Todos los proyectos",
    "Unable to load reviews": "No se pudieron cargar las revisiones",
    "Check your connection and try again.": "Revisa tu conexión e inténtalo de nuevo.",
    "No reviews found": "No se encontraron revisiones",
    "Untitled Review": "Revisión sin título",
    "Delete {count} reviews": {
        one: "Eliminar {count} revisión",
        other: "Eliminar {count} revisiones",
    },
    "Edit Column": "Editar columna",
    Close: "Cerrar",
    Label: "Nombre",
    "Could not update tabular review details.":
        "No se pudieron actualizar los detalles de la revisión tabular.",
    "Move under a project": "Mover a un proyecto",
    "Free Text": "Texto libre",
    "Bulleted list": "Lista con viñetas",
    Number: "Número",
    Percentage: "Porcentaje",
    "Monetary Amount": "Monto",
    Currency: "Moneda",
    "Yes / No": "Sí / No",
    Text: "Texto",
    Parties: "Partes del contrato",
    "Governing Law": "Ley que rige el contrato",
    "Effective Date": "Fecha de entrada en vigencia",
    Term: "Duración",
    Termination: "Causales de término",
    "Change of Control": "Cambio de control",
    Confidentiality: "Confidencialidad",
    Assignment: "Cesión",
    "Payment & Fees": "Pagos y honorarios",
    Amendment: "Modificaciones",
    Indemnity: "Indemnidad",
    Warranties: "Declaraciones y garantías",
    "Force Majeure": "Fuerza mayor",
    "{count} selected reviews were skipped because only a review owner can delete them.": {
        one: "Se omitió {count} revisión seleccionada porque solo su propietario puede eliminarla.",
        other: "Se omitieron {count} revisiones seleccionadas porque solo sus propietarios pueden eliminarlas.",
    },
    "{count} reviews were not deleted because the request failed. They remain selected so you can try again.": {
        one: "{count} revisión no se eliminó porque falló la solicitud. Sigue seleccionada para que lo intentes de nuevo.",
        other: "{count} revisiones no se eliminaron porque falló la solicitud. Siguen seleccionadas para que lo intentes de nuevo.",
    },

    // Tabular reviews: the open review
    "Anything already shown is kept.": "Se conserva lo que ya se mostró.",
    "Chat unavailable": "Chat no disponible",
    "This chat’s messages could not be loaded. Please try again.":
        "No se pudieron cargar los mensajes de este chat. Inténtalo de nuevo.",
    "Resize document pane": "Cambiar el ancho del documento",
    Citation: "Cita",
    "Citation {number}": "Cita {number}",
    "Collapse document pane": "Ocultar el documento",
    "Expand document pane": "Mostrar el documento",
    Regenerate: "Volver a generar",
    Column: "Columna",
    Flag: "Señal",
    Results: "Resultados",
    Reasoning: "Razonamiento",
    "Previous row": "Fila anterior",
    "Previous column": "Columna anterior",
    "Next column": "Columna siguiente",
    "Next row": "Fila siguiente",
    "{sheet}, cell {cell}": "{sheet}, celda {cell}",
    "Page {page}": "Página {page}",
    "Folder / document": "Carpeta o documento",
    "Add columns and documents to get started.": "Agrega columnas y documentos para empezar.",
    "Select all folders and documents": "Seleccionar todas las carpetas y documentos",
    "Select all documents": "Seleccionar todos los documentos",
    "See details": "Ver detalles",
    "Mike lost contact with the run in progress. Results already saved are still here.":
        "Mike perdió el contacto con la ejecución en curso. Los resultados ya guardados siguen aquí.",
    "The files uploaded, but the review could not be refreshed. Reload to see them.":
        "Los archivos se subieron, pero no se pudo actualizar la revisión. Recarga la página para verlos.",
    "“{name}” could not be uploaded.": "No se pudo subir «{name}».",
    "{count} files could not be uploaded: {names}.":
        "No se pudieron subir {count} archivos: {names}.",
    "The cell is still being generated, but Mike lost contact with the run. Reload to see the result.":
        "La celda se sigue generando, pero Mike perdió el contacto con la ejecución. Recarga la página para ver el resultado.",
    "The review could not be completed. Please try again.":
        "No se pudo completar la revisión. Inténtalo de nuevo.",
    "A result arrived that Mike couldn't display. Reload to see it.":
        "Llegó un resultado que Mike no pudo mostrar. Recarga la página para verlo.",
    "The table may be out of date. Reload to see the latest results.":
        "La tabla puede estar desactualizada. Recarga la página para ver los últimos resultados.",
    "This column could not be saved. Try again.":
        "No se pudo guardar esta columna. Inténtalo de nuevo.",
    "The documents were not removed and are still selected.":
        "Los documentos no se quitaron y siguen seleccionados.",
    "Review creator only": "Solo quien creó la revisión",
    "Only the person who created this review can move it to another project.":
        "Solo quien creó esta revisión puede moverla a otro proyecto.",
    "The workflow's columns were applied, but the old results could not be cleared. Clear them from the Actions menu.":
        "Se aplicaron las columnas del flujo de trabajo, pero no se pudieron borrar los resultados anteriores. Bórralos desde el menú Acciones.",
    "The workflow was applied, but the latest results could not be loaded.":
        "Se aplicó el flujo de trabajo, pero no se pudieron cargar los últimos resultados.",
    "Back to project": "Volver al proyecto",
    "Back to Tabular Reviews": "Volver a Revisiones tabulares",
    "Search rows…": "Buscar filas…",
    "Apply workflow": "Aplicar flujo de trabajo",
    "Close chat": "Cerrar chat",
    "Review generation": "Generación de la revisión",
    "Stopping generation": "Deteniendo la generación",
    "Stop generation": "Detener la generación",
    "Run review": "Ejecutar la revisión",
    "Stopping…": "Deteniendo…",
    Stop: "Detener",
    Run: "Ejecutar",
    "Delete tabular review?": "¿Eliminar la revisión tabular?",
    "This will permanently delete the tabular review and its generated cells.":
        "Se eliminarán para siempre la revisión tabular y sus celdas generadas.",
    "Review stopped": "Revisión detenida",
    "Select a model for this tabular review before running it.":
        "Elige un modelo para esta revisión tabular antes de ejecutarla.",
    "Tabular review is already running": "La revisión tabular ya está en ejecución",
    "This review is being run in another tab or by another collaborator. Wait for that run to finish or be stopped before trying again.":
        "Esta revisión se está ejecutando en otra pestaña o la ejecuta otro colaborador. Espera a que termine o se detenga antes de volver a intentarlo.",
    "Checking…": "Comprobando…",
    "Check again": "Comprobar de nuevo",
    "A newer version is available": "Hay una versión más reciente",
    "Load the latest version of this tabular review before running it.":
        "Carga la última versión de esta revisión tabular antes de ejecutarla.",
    "Load latest": "Cargar la última",
    Green: "Verde",
    Grey: "Gris",
    Yellow: "Amarilla",
    Red: "Roja",
    Error: "Error",

    // Tabular reviews: messages
    "The answer stopped before it finished.": "La respuesta se detuvo antes de terminar.",
    "The {provider} API key was rejected. If it is your own key, check it in Settings → API Keys; otherwise contact your administrator.":
        "Se rechazó la clave de API de {provider}. Si es tu propia clave, revísala en las claves de API de Ajustes; si no, contacta a tu administrador.",
    "That API key was rejected. If it is your own key, check it in Settings → API Keys; otherwise contact your administrator.":
        "Se rechazó esa clave de API. Si es tu propia clave, revísala en las claves de API de Ajustes; si no, contacta a tu administrador.",
    // Workflows
    "Other language": "Otro",
    "Other jurisdiction": "Otra",
    "Workflow created, but access was not granted to {people}: {detail}":
        "El flujo de trabajo se creó, pero no se dio acceso a {people}: {detail}",
    "Failed to update workflow": "No se pudo actualizar el flujo de trabajo",
    "Failed to create workflow": "No se pudo crear el flujo de trabajo",
    "Choose a .md or .markdown file.": "Elige un archivo .md o .markdown.",
    "Could not read that markdown file.": "No se pudo leer ese archivo markdown.",
    Jurisdiction: "Jurisdicción",
    "Select jurisdiction": "Seleccionar jurisdicción",
    "Select state...": "Seleccionar estado...",
    "Select province...": "Seleccionar provincia...",
    "Enter jurisdiction…": "Escribe la jurisdicción…",
    "View and Edit details": "Ver y editar detalles",
    "New workflow": "Nuevo flujo de trabajo",
    "Add Assets": "Agregar archivos",
    "Create workflow": "Crear flujo de trabajo",
    "Upload markdown": "Subir markdown",
    "Workflow owners": "Propietarios del flujo de trabajo",
    "Add workflow name": "Nombre del flujo de trabajo",
    Language: "Idioma",
    "Job title": "Cargo",
    "Enter language…": "Escribe el idioma…",
    "Practice area": "Área de práctica",
    "Select practice area": "Seleccionar área de práctica",
    "Enter practice area…": "Escribe el área de práctica…",
    "The {count} selected files are still pending and will be copied when you try again.": {
        one: "El archivo seleccionado sigue pendiente y se copiará cuando lo intentes de nuevo.",
        other: "Los {count} archivos seleccionados siguen pendientes y se copiarán cuando lo intentes de nuevo.",
    },
    "Workflow created, but {count} assets could not be copied. Press Create again to retry the copies.": {
        one: "El flujo de trabajo se creó, pero no se pudo copiar {count} archivo. Presiona Crear flujo de trabajo de nuevo para reintentarlo.",
        other: "El flujo de trabajo se creó, pero no se pudieron copiar {count} archivos. Presiona Crear flujo de trabajo de nuevo para reintentarlos.",
    },
    "Failed to submit workflow for review.": "No se pudo enviar el flujo de trabajo a revisión.",
    Submitted: "Enviado",
    "Update open-source submission": "Actualizar el envío a código abierto",
    "Open source": "Código abierto",
    "Submitting...": "Enviando...",
    "Update submission": "Actualizar envío",
    "Submit for review": "Enviar a revisión",
    "Workflow submitted": "Flujo de trabajo enviado",
    "Your workflow snapshot has been submitted for review. You'll be notified by email if it is accepted.":
        "La copia de tu flujo de trabajo se envió a revisión. Te avisaremos por correo si se acepta.",
    "Closing in {seconds}": "Se cierra en {seconds}",
    "Contribute to open source legal": "Contribuye al código abierto legal",
    "Submit a snapshot of this workflow for review. If accepted, it will be shared under the Apache License 2.0 in this public repository:":
        "Envía una copia de este flujo de trabajo a revisión. Si se acepta, se compartirá con la licencia Apache 2.0 en este repositorio público:",
    "(you'll be notified by email if your workflow is accepted).":
        "(te avisaremos por correo si se acepta).",
    "You already have a pending submission. This will replace that pending snapshot.":
        "Ya tienes un envío pendiente. Este reemplazará esa copia.",
    "Contributor attribution": "Autoría",
    Anonymous: "Anónima",
    "Disclose details": "Con mis datos",
    "Full Name": "Nombre completo",
    "Jane Doe": "María Pérez",
    "Acme LLP": "Estudio Pérez y Asociados",
    "Senior Associate": "Abogada asociada",
    "I consent to disclosing the personal information above in the public":
        "Acepto que estos datos personales se publiquen en el repositorio público",
    "GitHub repository and on the mikeoss.com website.": "de GitHub y en el sitio mikeoss.com.",
    "Workflow not submitted": "No se envió el flujo de trabajo",
    "Selected workflow": "Flujo de trabajo elegido",
    "Project assistant": "Asistente de un proyecto",
    "Tabular reviews": "Revisiones tabulares",
    "Project tabular reviews": "Revisiones de un proyecto",
    "Select workflow": "Elegir flujo de trabajo",
    "New Review": "Revisión nueva",
    "Attach Documents": "Adjuntar documentos",
    "Starting…": "Iniciando…",
    "Start Chat": "Iniciar chat",
    "Create Review": "Crear revisión",
    "Use in": "Usar en",
    "Loading projects...": "Cargando proyectos...",
    "Additional message": "Mensaje adicional",
    "Add any additional instructions...": "Agrega instrucciones si hacen falta...",
    "Column Title": "Título de la columna",
    "No prompt defined.": "Sin instrucción.",
    "Save changes": "Guardar cambios",
    Copy: "Copiar",
    "Show rendered SKILL.md": "Mostrar SKILL.md con formato",
    "Show raw SKILL.md": "Mostrar SKILL.md sin formato",
    "No instructions provided.": "Sin instrucciones.",
    Assets: "Archivos",
    "Add-ons": "Complementos",
    "Importing…": "Importando…",
    Contributor: "Autoría",
    General: "General",
    "Show less": "Mostrar menos",
    "Show more": "Mostrar más",
    "No assets included.": "No incluye archivos.",
    "Unable to load assets.": "No se pudieron cargar los archivos.",
    "An upload is already in progress. Wait for it to finish, then add the files again.":
        "Ya hay una subida en curso. Espera a que termine y vuelve a agregar los archivos.",
    "“{name}” could not be uploaded. Try again.": "No se pudo subir “{name}”. Inténtalo de nuevo.",
    "Those files could not be uploaded. Try again.":
        "No se pudieron subir esos archivos. Inténtalo de nuevo.",
    "Files are already being added. Wait for them to finish, then add the saved files again.":
        "Ya se están agregando archivos. Espera a que terminen y vuelve a agregar los archivos guardados.",
    "Unable to add saved files.": "No se pudieron agregar los archivos guardados.",
    "Unable to load asset versions.": "No se pudieron cargar las versiones del archivo.",
    "Version upload failed.": "No se pudo subir la versión.",
    "Download failed.": "No se pudo descargar.",
    "Delete failed.": "No se pudo eliminar.",
    "{failed} of {total} assets could not be deleted.":
        "No se pudieron eliminar {failed} de {total} archivos.",
    "Delete {count} assets": "Eliminar {count} archivos",
    "Select all assets": "Seleccionar todos los archivos",
    "Upload assets that this workflow can use when it runs.":
        "Sube archivos que este flujo de trabajo pueda usar al ejecutarse.",
    "Delete {count} assets?": "¿Eliminar {count} archivos?",
    "Delete asset?": "¿Eliminar el archivo?",
    "will be permanently deleted.": "se eliminará para siempre.",
    "These {count} assets will be permanently deleted.":
        "Estos {count} archivos se eliminarán para siempre.",
    "The change was saved, but this list could not be reloaded. Reopen Access to see the current one.":
        "El cambio se guardó, pero no se pudo recargar esta lista. Vuelve a abrir Acceso para ver la actual.",
    "Delete {count} columns": "Eliminar {count} columnas",
    "Back to Workflows": "Volver a Flujos de trabajo",
    "Couldn't load this workflow": "No se pudo cargar este flujo de trabajo",
    "The workflow could not be loaded. It has not been changed.":
        "No se pudo cargar el flujo de trabajo. No se modificó.",
    "Workflow not found.": "No se encontró el flujo de trabajo.",
    "your account name": "el nombre de tu cuenta",
    "Download workflow": "Descargar flujo de trabajo",
    "Open source this": "Publicar como código abierto",
    "Drop files here to add as workflow assets":
        "Suelta archivos aquí para agregarlos al flujo de trabajo",
    "Couldn't save": "No se pudo guardar",
    "Open workflow access": "Abrir el acceso al flujo de trabajo",
    "Workflow actions": "Acciones del flujo de trabajo",
    "Delete workflow?": "¿Eliminar el flujo de trabajo?",
    "Deleting this default workflow also permanently deletes its corresponding Quick Action. The default workflow will not be created again automatically.":
        "Al eliminar este flujo de trabajo predeterminado también se elimina para siempre su acción rápida. No se volverá a crear automáticamente.",
    "This workflow will be permanently deleted.":
        "Este flujo de trabajo se eliminará para siempre.",
    "Workflow prompt": "Instrucción del flujo de trabajo",
    "Add Column": "Agregar columna",
    "Add columns to define what this tabular review workflow extracts from each document.":
        "Agrega columnas para definir qué extrae este flujo de trabajo de cada documento.",
    "Collapse prompt": "Contraer instrucción",
    "Expand prompt": "Expandir instrucción",
    "Unable to load add-ons.": "No se pudieron cargar los complementos.",
    "Add-on not imported": "No se importó el complemento",
    "Could not import “{name}”.": "No se pudo importar “{name}”.",
    "Some add-ons not imported": "Algunos complementos no se importaron",
    "Some selected add-ons could not be imported.":
        "No se pudieron importar algunos de los complementos seleccionados.",
    "Some workflows not deleted": "Algunos flujos de trabajo no se eliminaron",
    "Some selected workflows could not be deleted.":
        "No se pudieron eliminar algunos de los flujos de trabajo seleccionados.",
    "Import ({count})": "Importar ({count})",
    "This will permanently delete every selected workflow, including matching workflows that are not currently shown. If any are default workflows, their corresponding Quick Actions will also be deleted and will not be recreated automatically.":
        "Se eliminarán para siempre todos los flujos de trabajo seleccionados, incluso los que ahora no se muestran. Si alguno es predeterminado, también se eliminará su acción rápida y no se volverá a crear automáticamente.",
    "The selected workflows will be permanently deleted.":
        "Los flujos de trabajo seleccionados se eliminarán para siempre.",
    "Search add-ons…": "Buscar complementos…",
    "Search workflows…": "Buscar flujos de trabajo…",
    "Unable to load workflows.": "No se pudieron cargar los flujos de trabajo.",
    "Delete workflows?": "¿Eliminar los flujos de trabajo?",
    "Select all deletable workflows": "Seleccionar todos los flujos de trabajo que puedes eliminar",
    "Sort by workflow name": "Ordenar por nombre del flujo de trabajo",
    "Filter by workflow type": "Filtrar por tipo de flujo de trabajo",
    "Filter by jurisdiction": "Filtrar por jurisdicción",
    "All Jurisdictions": "Todas las jurisdicciones",
    "Filter by language": "Filtrar por idioma",
    "All Languages": "Todos los idiomas",
    "Create a reusable workflow or import one from Add-ons.":
        "Crea un flujo de trabajo reutilizable o importa uno desde Complementos.",
    "No matching workflows": "Ningún flujo de trabajo coincide",
    "Adjust the table filters to see more workflows.":
        "Ajusta los filtros de la tabla para ver más flujos de trabajo.",
    "Shared workflows cannot be deleted": "Los flujos de trabajo compartidos no se pueden eliminar",
    "Pack imported": "Paquete importado",
    "Add-on imported": "Complemento importado",
    "Select all add-ons": "Seleccionar todos los complementos",
    "This pack is empty.": "Este paquete está vacío.",
    "No add-ons found.": "No se encontraron complementos.",
    Pack: "Paquete",
    "Delete {count} workflows": {
        one: "Eliminar {count} flujo de trabajo",
        other: "Eliminar {count} flujos de trabajo",
    },
    "The selected workflows will be permanently deleted. {count} are default workflows, so their corresponding Quick Actions will also be deleted. Deleted defaults will not be created again automatically.": {
        one: "Los flujos de trabajo seleccionados se eliminarán para siempre. {count} es predeterminado, así que también se eliminará su acción rápida. Los predeterminados que elimines no se volverán a crear automáticamente.",
        other: "Los flujos de trabajo seleccionados se eliminarán para siempre. {count} son predeterminados, así que también se eliminarán sus acciones rápidas. Los predeterminados que elimines no se volverán a crear automáticamente.",
    },
    "{count} workflows": { one: "{count} flujo de trabajo", other: "{count} flujos de trabajo" },
    "No workflows found": "No se encontraron flujos de trabajo",
    "No tabular workflows found": "No se encontraron flujos de trabajo tabulares",
    "No assistant workflows found": "No se encontraron flujos de trabajo del asistente",
    "Search workflows...": "Buscar flujos de trabajo...",
    "Loading workflow columns": "Cargando las columnas del flujo de trabajo",
    "Loading workflow prompt": "Cargando la instrucción del flujo de trabajo",
    "No columns defined": "Sin columnas",

    // Workflows
    Palestine: "Palestina",

    // Playbooks
    "New playbook": "Nuevo manual",
    "Playbook name": "Nombre del manual",
    "Add playbook name": "Agrega el nombre del manual",
    "Represented party": "Parte representada",
    "Buyer, Licensee": "Comprador, licenciatario",
    "Document types": "Tipos de documento",
    "NDA, MSA": "Acuerdo de confidencialidad, contrato marco",
    Jurisdictions: "Jurisdicciones",
    "Choose jurisdictions": "Elegir jurisdicciones",
    "England and Wales, New York": "Chile, Inglaterra y Gales",
    "What this playbook is for": "Para qué sirve este manual",
    "Updating…": "Actualizando…",
    "Untitled rule": "Regla sin título",
    "New topic": "Nuevo tema",
    "{name} (copy)": "{name} (copia)",
    "Duplicate rule": "Duplicar regla",
    "Delete rule": "Eliminar regla",
    "Move out of topic": "Sacar del tema",
    "Add rule": "Agregar regla",
    "Remove topic (keep rules)": "Quitar el tema (conserva las reglas)",
    "Add topic": "Agregar tema",
    Undo: "Deshacer",
    "Rule actions for {name}": "Acciones de la regla {name}",
    "Topics and rules": "Temas y reglas",
    Rules: "Reglas",
    "Rules actions": "Acciones de las reglas",
    "Choose a rule": "Elige una regla",
    "Add a rule to get started.": "Agrega una regla para empezar.",
    "Collapse topic {name}": "Contraer el tema {name}",
    "Expand topic {name}": "Expandir el tema {name}",
    "Topic {number} name": "Nombre del tema {number}",
    "Topic actions for {name}": "Acciones del tema {name}",
    "Untitled topic": "Tema sin título",
    "Rule editor": "Editor de la regla",
    "Rule name and actions": "Nombre y acciones de la regla",
    Rule: "Regla",
    "Rule actions": "Acciones de la regla",
    "Rule sections": "Secciones de la regla",
    "Edit rule": "Editar regla",
    "No rules yet": "Aún no hay reglas",
    "This playbook has no rules yet.": "Este manual aún no tiene reglas.",
    "Add a rule to start building this playbook.":
        "Agrega una regla para empezar a armar este manual.",
    "Retry failed documents": "Reintentar los documentos que fallaron",
    "Start review": "Iniciar la revisión",
    "New run": "Nueva ejecución",
    "Add documents": "Agregar documentos",
    Scope: "Alcance",
    "Full review": "Revisión completa",
    "Issues only": "Solo problemas",
    "Reports only unacceptable, missing, and needs-review terms.":
        "Informa solo los términos inaceptables, los que faltan y los que hay que revisar.",
    "Checks every rule, and lists what passed as well as what needs attention.":
        "Revisa todas las reglas e informa tanto lo que cumple como lo que necesita atención.",
    Posture: "Postura",
    Strict: "Estricta",
    Permissive: "Permisiva",
    "An acceptable fallback position passes, and the review says which one applied.":
        "Una posición alternativa aceptable se aprueba, y la revisión dice cuál se aplicó.",
    "Clauses that only meet a fallback position are flagged for review.":
        "Las cláusulas que solo cumplen una posición alternativa se marcan para revisar.",
    "Review model": "Modelo de la revisión",
    "Additional instructions": "Instrucciones adicionales",
    "Optional.": "Opcional.",
    "Start {count} reviews": {
        one: "Iniciar {count} revisión",
        other: "Iniciar {count} revisiones",
    },
    "Loading playbook": "Cargando el manual",
    "Resize rules panel": "Cambiar el ancho del panel de reglas",
    "{width} pixels": "{width} píxeles",
    "Drag to resize, or use the left and right arrow keys":
        "Arrastra para cambiar el ancho, o usa las flechas izquierda y derecha",
    "Search playbooks...": "Buscar manuales...",
    "No playbooks found": "No se encontraron manuales",
    Represented: "Representa a",
    "Preview of {name}": "Vista previa de {name}",
    "Clear selection": "Quitar la selección",
    "Drag and drop PDF, DOCX, or TXT files here, or click to choose saved files or upload more.":
        "Arrastra aquí archivos PDF, DOCX o TXT, o haz clic para elegir archivos guardados o subir otros.",
    "Drop more documents here, or click to add more.":
        "Suelta más documentos aquí, o haz clic para agregar otros.",
    "Drop documents to add them": "Suelta los documentos para agregarlos",
    "{started} of {count} started": {
        one: "{started} de {count} iniciado",
        other: "{started} de {count} iniciados",
    },
    "Standard position": "Posición estándar",
    Standard: "Estándar",
    "None yet.": "Todavía no hay nada.",
    "Fallback positions": "Posiciones alternativas",
    Fallback: "Alternativa",
    "Unacceptable positions": "Posiciones inaceptables",
    Unacceptable: "Inaceptable",
    Illustrative: "Ilustrativa",
    Preferred: "Preferida",
    Verbatim: "Literal",
    "Previously accepted": "Aceptada antes",
    "Conflicts with this unacceptable position.": "Contradice esta posición inaceptable.",
    "Conflicts with this acceptable position.": "Contradice esta posición aceptable.",
    "paragraph {number}": "párrafo {number}",
    "table {table}, row {row}, cell {cell}": "tabla {table}, fila {row}, celda {cell}",
    Overview: "Resumen",
    Positions: "Posiciones",
    Escalation: "Escalamiento",
    "Source: {places}": "Origen: {places}",
    Clause: "Cláusula",
    "Whole agreement": "Contrato completo",
    "Choose whether this rule applies to individual clauses or the agreement as a whole.":
        "Elige si esta regla se aplica a cada cláusula o al contrato completo.",
    Requirement: "Exigencia",
    Optional: "Opcional",
    Required: "Obligatorio",
    "If the contract doesn’t contain this term, the review flags it as missing and suggests a clause to add.":
        "Si el contrato no contiene este término, la revisión lo marca como faltante y sugiere una cláusula para agregar.",
    "The review doesn’t flag the contract when this term is absent.":
        "La revisión no marca el contrato cuando este término no está.",
    "Concept to detect": "Concepto que se busca",
    "Describe the term so the review can find it in any contract.":
        "Describe el término para que la revisión lo encuentre en cualquier contrato.",
    "Additional guidance": "Orientación adicional",
    "Context or priorities the review should apply to this rule.":
        "Contexto o prioridades que la revisión debe aplicar a esta regla.",
    "Applies only when": "Se aplica solo cuando",
    "One condition per line. Leave empty if the rule always applies.":
        "Una condición por línea. Déjalo vacío si la regla se aplica siempre.",
    Escalations: "Escalamientos",
    "Describe a situation the review may meet and what the reviewer should do then. An escalation is saved once “Then do this” is filled in.":
        "Describe una situación que la revisión puede encontrar y qué debe hacer entonces quien revisa. Un escalamiento se guarda cuando completas «Hacer esto».",
    "Add escalation": "Agregar escalamiento",
    "Escalation {number}": "Escalamiento {number}",
    "Actions for escalation {number}": "Acciones del escalamiento {number}",
    Duplicate: "Duplicar",
    "When this happens": "Cuando ocurra esto",
    "Then do this": "Hacer esto",
    "{position} removed": "Posición quitada: {position}",
    "Its criteria went with it. Undo to put it back.":
        "También se quitaron sus criterios. Deshaz para recuperarla.",
    "Its criteria and sample clauses went with it. Undo to put it back.":
        "También se quitaron sus criterios y sus cláusulas de ejemplo. Deshaz para recuperarla.",
    "Its sample clauses went with it. Undo to put it back.":
        "También se quitaron sus cláusulas de ejemplo. Deshaz para recuperarla.",
    "Sample clause removed": "Cláusula de ejemplo quitada",
    "Clause {number} was removed from “{position}”. Undo to put it back.":
        "Se quitó la cláusula {number} de «{position}». Deshaz para recuperarla.",
    "Name of “{position}”": "Nombre de «{position}»",
    "Actions for “{name}”": "Acciones de «{name}»",
    "Move up": "Subir un lugar",
    "Move down": "Bajar un lugar",
    "Remove position": "Quitar posición",
    Criteria: "Criterios",
    "Sample clauses": "Cláusulas de ejemplo",
    "Add clause": "Agregar cláusula",
    "Clause {number}": "Cláusula {number}",
    "Clause {number} usage": "Uso de la cláusula {number}",
    "Remove clause {number}": "Quitar la cláusula {number}",
    "Remove clause": "Quitar cláusula",
    "Missing from the contract": "Falta",
    "Needs review": "Por revisar",
    Acceptable: "Aceptable",
    "Not applicable": "No se aplica",
    "Outside scope": "Fuera del alcance",
    Issues: "Problemas",
    "In progress": "En curso",
    "{count} to review": "{count} por revisar",
    "No issues": "Sin problemas",
    "Review failed": "Falló",
    "Reviewed document": "Documento revisado",
    "Close document": "Cerrar documento",
    "Run results": "Resultados de la ejecución",
    "View document": "Ver documento",
    "Reviewing {name}…": "Revisando {name}…",
    "The review keeps running if you leave this page. Its findings appear here when it finishes.":
        "La revisión sigue aunque salgas de esta página. Sus hallazgos aparecen aquí cuando termina.",
    "No runs yet": "Aún no hay ejecuciones",
    "Run this playbook on a contract to see your findings here.":
        "Ejecuta este manual sobre un contrato para ver aquí los hallazgos.",
    "Resize runs panel": "Cambiar el ancho del panel de ejecuciones",
    "Your runs": "Tus ejecuciones",
    ", running": ", en curso",
    "Run details": "Detalles de la ejecución",
    Started: "Inicio",
    "Summary of results": "Resumen de los resultados",
    "This review used extracted text from “{name}”. For a formatting-preserving Word redline, provide the original DOCX in Assistant; if it is unavailable, Mike can create a text-reconstructed DOCX and will warn that formatting may differ.":
        "Esta revisión usó el texto extraído de «{name}». Para tener las correcciones en Word sin perder el formato, entrega el DOCX original en el asistente; si no lo tienes, Mike puede crear un DOCX a partir del texto y avisará que el formato puede cambiar.",
    Findings: "Hallazgos",
    "Findings to show": "Hallazgos que se muestran",
    "All findings": "Todos los hallazgos",
    "No issues found.": "No se encontraron problemas.",
    "No findings.": "Sin hallazgos.",
    "Removed:": "Quitado:",
    "Added:": "Agregado:",
    Where: "Dónde",
    Assessment: "Evaluación",
    "Contract language": "Texto del contrato",
    "Recommended clause to add": "Cláusula que se recomienda agregar",
    "Recommended change": "Cambio recomendado",
    "Recommended changes": "Cambios recomendados",
    "{count} issues": { one: "{count} problema", other: "{count} problemas" },
    "Has issues": "Con problemas",
    "Open playbook": "Abrir manual",
    "Playbook runs": "Ejecuciones de manuales",
    "Select all runs": "Seleccionar todas las ejecuciones",
    "Filter by playbook": "Filtrar por manual",
    "All Playbooks": "Todos los manuales",
    Outcome: "Resultado",
    "Filter by outcome": "Filtrar por resultado",
    "All Outcomes": "Todos los resultados",
    "Filter by scope": "Filtrar por alcance",
    "All Scopes": "Todos los alcances",
    "Filter by posture": "Filtrar por postura",
    "All Postures": "Todas las posturas",
    "Run on": "Fecha",
    "Couldn’t load runs": "No se pudieron cargar las ejecuciones",
    "No matching runs": "Ninguna ejecución coincide",
    "Try another document or playbook name.": "Prueba con otro nombre de documento o de manual.",
    "Reviews you run with a playbook appear here.":
        "Aquí aparecen las revisiones que ejecutas con un manual.",
    "Adjust the table filters to see more runs.":
        "Cambia los filtros de la tabla para ver más ejecuciones.",
    "Clear filters": "Quitar los filtros",
    "Actions for {name}": "Acciones de {name}",
    "Delete {count} runs": {
        one: "Eliminar {count} ejecución",
        other: "Eliminar {count} ejecuciones",
    },
    Remove: "Quitar",
    "Resize references panel": "Cambiar el ancho del panel de referencias",
    "Reference documents": "Documentos de referencia",
    References: "Referencias",
    "Add reference document": "Agregar documento de referencia",
    "Upload a file": "Subir un archivo",
    "Choose from documents": "Elegir de los documentos",
    "Loading reference documents": "Cargando los documentos de referencia",
    Adding: "Agregando",
    "Reference document": "Documento de referencia",
    "No reference documents": "Sin documentos de referencia",
    "Add documents the rules can refer to, such as policies or templates.":
        "Agrega documentos a los que las reglas puedan remitir, como políticas o plantillas.",
    "This playbook has no reference documents.": "Este manual no tiene documentos de referencia.",
    "Remove “{name}”?": "¿Quitar «{name}»?",
    "Reviews will no longer be able to read it. The original, if it is in your documents, is not affected.":
        "Las revisiones ya no podrán leerlo. Si el original está en tus documentos, no cambia.",
    "Some files were not added": "Algunos archivos no se agregaron",
    "References must be .docx or .pdf files.": "Las referencias deben ser archivos .docx o .pdf.",
    "Unknown creator": "Creador desconocido",
    "Select all playbooks": "Seleccionar todos los manuales",
    "All Creators": "Todos los creadores",
    "Filter by document type": "Filtrar por tipo de documento",
    "Filter by represented party": "Filtrar por parte representada",
    "All Parties": "Todas las partes",
    "Couldn’t load playbooks": "No se pudieron cargar los manuales",
    "No matching playbooks": "Ningún manual coincide",
    "No shared playbooks": "No hay manuales compartidos",
    "No public playbooks": "No hay manuales públicos",
    "No playbooks yet": "Aún no hay manuales",
    "Try another name or description.": "Prueba con otro nombre o descripción.",
    "Playbooks shared with your email address will appear here.":
        "Aquí aparecerán los manuales compartidos con tu correo.",
    "Playbooks made public to this workspace will appear here.":
        "Aquí aparecerán los manuales públicos de este espacio de trabajo.",
    "Turn a Word negotiation guide into rules, or write your own.":
        "Convierte en reglas una guía de negociación en Word, o escribe las tuyas.",
    "Adjust the table filters to see more playbooks.":
        "Cambia los filtros de la tabla para ver más manuales.",
    "Imported playbook": "Manual importado",
    Compiling: "Compilando",
    "Compiling…": "Compilando…",
    "Delete {count} playbooks": {
        one: "Eliminar {count} manual",
        other: "Eliminar {count} manuales",
    },
    Runs: "Ejecuciones",
    "Playbook toolbar": "Barra del manual",
    "Playbook view": "Vista del manual",
    "The change was saved, but this list could not be reloaded. Reopen People to see the current one.":
        "El cambio se guardó, pero no se pudo volver a cargar esta lista. Abre de nuevo Personas para ver la actual.",
    "The playbook could not be imported. Please try again.":
        "No se pudo importar el manual. Inténtalo de nuevo.",
    "“{name}” wasn’t imported": "No se importó «{name}»",
    "New playbook ready": "Nuevo manual listo",
    "“{name}” has been compiled. Open to view.": "«{name}» ya está compilado. Ábrelo para verlo.",
    "Some files weren’t added. Choose PDF, DOCX, or TXT documents.":
        "Algunos archivos no se agregaron. Elige documentos PDF, DOCX o TXT.",
    "Choose a Word (.docx) or PDF playbook.": "Elige un manual en Word (.docx) o PDF.",
    "Couldn’t save": "No se pudo guardar",
    "Playbook people": "Personas del manual",
    "Playbook actions": "Acciones del manual",
    "Replace from file": "Reemplazar desde un archivo",
    "Delete playbook": "Eliminar manual",
    "Run playbook": "Ejecutar manual",
    "Run in assistant": "Ejecutar en el asistente",
    "Search runs…": "Buscar ejecuciones…",
    "Search playbooks…": "Buscar manuales…",
    "My playbooks": "Mis manuales",
    "Shared with me": "Compartidos conmigo",
    "Playbook owners": "Propietarios del manual",
    "Import playbook": "Importar manual",
    "Add document": "Agregar documento",
    "Delete run?": "¿Eliminar la ejecución?",
    "Delete runs?": "¿Eliminar las ejecuciones?",
    "The run of “{name}” and its findings will be deleted. Tracked changes it made stay on the document.":
        "Se eliminarán la ejecución sobre «{name}» y sus hallazgos. Los cambios propuestos que hizo quedan en el documento.",
    "Delete playbook?": "¿Eliminar el manual?",
    "Delete playbooks?": "¿Eliminar los manuales?",
    "“{name}” and its rules will be deleted.": "Se eliminarán «{name}» y sus reglas.",
    Compile: "Compilar",
    "Compiling your playbook": "Compilando tu manual",
    "This can take a few minutes. You can close this window and we’ll let you know when it’s ready.":
        "Puede tardar unos minutos. Puedes cerrar esta ventana y te avisaremos cuando esté listo.",
    "Playbook name (optional)": "Nombre del manual (opcional)",
    "Drag and drop a Word or PDF playbook here, or click to choose a saved file or upload one.":
        "Arrastra aquí un manual en Word o PDF, o haz clic para elegir un archivo guardado o subir uno.",
    "Drop another file here, or click to choose a different one.":
        "Suelta otro archivo aquí, o haz clic para elegir uno distinto.",
    "Compilation model": "Modelo para compilar",
    "No compilation model is available.": "No hay un modelo disponible para compilar.",
    "Configure an API key": "Configura una clave de API",
    "or enable a local model.": "o activa un modelo local.",
    "The compiled rules replace the current ones; completed reviews keep the rules they used. You can still edit the rules by hand afterwards.":
        "Las reglas compiladas reemplazan a las actuales; las revisiones terminadas conservan las reglas que usaron. Después puedes seguir editando las reglas a mano.",
    "You can edit the rules by hand once the playbook is created.":
        "Puedes editar las reglas a mano cuando el manual esté creado.",
    "Import from file": "Importar desde un archivo",
    "Start from scratch": "Empezar desde cero",
    "{count} selected runs and their findings will be deleted. Tracked changes they made stay on their documents.": {
        one: "Se eliminará {count} ejecución seleccionada con sus hallazgos. Los cambios propuestos que hizo quedan en el documento.",
        other: "Se eliminarán {count} ejecuciones seleccionadas con sus hallazgos. Los cambios propuestos que hicieron quedan en sus documentos.",
    },
    "{count} selected playbooks and their rules will be deleted.": {
        one: "Se eliminará {count} manual seleccionado con sus reglas.",
        other: "Se eliminarán {count} manuales seleccionados con sus reglas.",
    },
    "England and Wales": "Inglaterra y Gales",
    Scotland: "Escocia",
    "Northern Ireland": "Irlanda del Norte",
    "New rule {number}": "Nueva regla {number}",
    "Describe the contract term this rule looks for.":
        "Describe el término del contrato que busca esta regla.",
    "New rule": "Nueva regla",
    "{count} rules": { one: "{count} regla", other: "{count} reglas" },
    "Private playbooks": "Privados",
    "Public playbooks": "Públicos",
    "Review started": "Iniciada",
    "Couldn’t start": "No se pudo iniciar",

    // Confirmations
    "Replacing...": "Reemplazando...",
    "Disabling...": "Desactivando...",
    "Leaving...": "Saliendo...",
    "Removing...": "Quitando...",
    "Continuing…": "Continuando…",
    // Settings
    Personal: "Personal",
    "Your name, photo, email and plan.": "Tu nombre, foto, correo y plan.",
    Personalisation: "Personalización",
    "Your background, and how Mike shapes its answers.":
        "Tu perfil profesional y cómo da forma Mike a sus respuestas.",
    Appearance: "Apariencia",
    "Light or dark mode.": "Modo claro u oscuro.",
    Security: "Seguridad",
    "Your password and multi-factor authentication.":
        "Tu contraseña y la autenticación multifactor.",
    "A log of what you have done in Mike.": "Un registro de lo que has hecho en Mike.",
    Organizations: "Organizaciones",
    "The organizations you belong to, and your invitations.":
        "Las organizaciones a las que perteneces y tus invitaciones.",
    "What Mike remembers about you, and whether it remembers at all.":
        "Lo que Mike recuerda de ti, y si recuerda algo.",
    Connectors: "Conectores",
    "The data sources and tools Mike can use in this workspace.":
        "Las fuentes de datos y herramientas que Mike puede usar en este espacio de trabajo.",
    Features: "Funciones",
    "Quick actions, web search and the details shown under each response.":
        "Las acciones rápidas, la búsqueda web y los detalles que aparecen bajo cada respuesta.",
    "Model Preferences": "Preferencias de modelos",
    "The models Mike uses for titles, reviews, memory and subagents.":
        "Los modelos que Mike usa para títulos, revisiones, memoria y subagentes.",
    "API Keys": "Claves de API",
    "Your own keys for model providers such as Anthropic and OpenAI.":
        "Tus propias claves de proveedores de modelos como Anthropic y OpenAI.",
    Usage: "Uso",
    "Requests and tokens on API keys, with estimates at list price.":
        "Solicitudes y tokens de las claves de API, con estimaciones a precio de lista.",
    "Privacy & Data": "Privacidad y datos",
    "Export your data, or delete it in bulk.": "Exporta tus datos o elimínalos todos juntos.",
    "pending invitations": { one: "invitación pendiente", other: "invitaciones pendientes" },
    "Back to {area}": "Volver a {area}",
    "Managed by your organization": "Lo administra tu organización",
    "{subject} in {organization} are set by its owners and admins for everyone working there.":
        "Los propietarios y administradores de {organization} configuran la sección «{subject}» para todas las personas que trabajan ahí.",
    "Could not load this workspace's settings.":
        "No se pudieron cargar los ajustes de este espacio de trabajo.",
    "Search settings": "Buscar en los ajustes",
    "Settings search results": "Resultados de la búsqueda en los ajustes",
    Matches: "Coincidencias",
    Related: "Relacionados",
    "{count} settings found": {
        one: "{count} ajuste encontrado",
        other: "{count} ajustes encontrados",
    },
    "No settings match “{query}”.": "Ningún ajuste coincide con «{query}».",
    "a, an, the, and, or, of, to, for, in, on, my, me, i, is, it, do, how, can, where, find, change, set, setting, settings, want, with, up":
        "a, al, el, la, los, las, lo, un, una, unos, unas, y, e, o, u, de, del, en, para, por, con, mi, mis, me, se, es, que, yo, cómo, dónde, puedo, puede, quiero, hacer, hago, encontrar, encuentro, buscar, busco, cambiar, cambio, poner, pongo, ajuste, ajustes, configuración, configurar",
    "Your display name and profile photo.": "Tu nombre visible y tu foto de perfil.",
    "name, display name, photo, picture, avatar, upload photo, username, nickname":
        "nombre, nombre visible, foto, imagen, avatar, subir foto, usuario, nombre de usuario, apodo",
    "The email address you sign in with, and how to change it.":
        "El correo con el que inicias sesión y cómo cambiarlo.",
    "email address, change email, update email, login email, sign in, mail":
        "correo electrónico, dirección de correo, cambiar correo, actualizar correo, iniciar sesión, email, mail",
    "The plan your account is on.": "El plan de tu cuenta.",
    "plan, subscription, billing, free, pro, tier, upgrade, pricing, usage":
        "plan, suscripción, facturación, pago, gratis, pro, nivel, mejorar plan, precios, uso",
    "Permanently delete your account and personal workspace.":
        "Elimina para siempre tu cuenta y tu espacio de trabajo personal.",
    "danger zone, remove account, close account, deactivate, cancel account, erase":
        "zona de peligro, borrar cuenta, cerrar cuenta, borro mi cuenta, elimino mi cuenta, cierro mi cuenta, desactivar, cancelar cuenta, dar de baja, borrar",
    "Your background": "Tu perfil profesional",
    "Your title, professional setting, jurisdiction and practice areas, so responses fit your context.":
        "Tu cargo, tu ámbito profesional, tu jurisdicción y tus áreas de práctica, para que las respuestas se ajusten a tu contexto.",
    "role, job title, profession, jurisdiction, country, practice area, practice areas, law firm, in-house, lawyer, solicitor, attorney, context, personalization, profile, about me":
        "rol, cargo, profesión, jurisdicción, país, área de práctica, áreas de práctica, estudio jurídico, fiscalía de empresa, abogado, abogada, contexto, personalización, perfil, sobre mí",
    "Response style": "Estilo de respuesta",
    "How Mike shapes its answers: verbosity, tone and language.":
        "Cómo da forma Mike a sus respuestas: extensión, tono e idioma.",
    "verbosity, concise, detailed, tone, language, formal, casual, length, short answers, long answers, writing style, output style, translate, locale":
        "extensión, conciso, detallado, tono, idioma, lengua, formal, informal, largo, respuestas cortas, respuestas largas, estilo de escritura, traducir, español, inglés",
    "Whether Mike remembers durable information from your conversations.":
        "Si Mike recuerda información duradera de tus conversaciones.",
    "remember, forget, memories, recall, context, history, learn, retain, memorise, memorize":
        "recordar, recuerda, olvidar, recuerdos, contexto, historial, aprender, guardar, memorizar",
    "Read and edit what Mike has remembered about you.":
        "Lee y edita lo que Mike ha recordado de ti.",
    "edit memory, memory notes, what mike knows, saved facts, clear memory, memory contents":
        "editar memoria, notas de la memoria, qué sabe mike, datos guardados, borrar memoria, contenido de la memoria",
    "theme, dark, light mode, night mode, colour, color, palette, display, look, contrast, black background":
        "tema, oscuro, modo claro, modo noche, color, colores, paleta, pantalla, aspecto, contraste, fondo negro, dark mode",
    "shortcuts, start screen, home screen, suggestions, prompt suggestions, assistant, buttons":
        "atajos, pantalla de inicio, inicio, sugerencias, asistente, botones",
    "token count, tokens, usage, model name, reasoning effort, metadata, debug, stats, show model, cost":
        "cantidad de tokens, tokens, uso, nombre del modelo, esfuerzo de razonamiento, metadatos, estadísticas, mostrar modelo, costo",
    "Download your chats, tabular reviews, account JSON and memory.":
        "Descarga tus chats, tus revisiones tabulares, el JSON de tu cuenta y tu memoria.",
    "download, backup, export chats, export reviews, json, take my data, data portability, gdpr, archive, copy of my data":
        "descargar, respaldo, copia de seguridad, exportar chats, exportar revisiones, json, llevarme mis datos, portabilidad de datos, archivo, copia de mis datos",
    "Delete all your chats, tabular reviews, projects or memory.":
        "Elimina todos tus chats, revisiones tabulares, proyectos o memoria.",
    "delete chats, delete all chats, clear history, delete projects, delete reviews, delete memory, wipe, erase, purge, remove data, clear everything, gdpr":
        "eliminar chats, eliminar todos los chats, borrar historial, eliminar proyectos, eliminar revisiones, eliminar memoria, borrar, limpiar, vaciar, borrar datos, borrar todo, borro mis chats, elimino mis chats, borro mis datos",
    "activity log, audit, audit log, history, events, recent actions, what did i do, timeline, sessions":
        "registro de actividad, auditoría, registro, historial, eventos, acciones recientes, qué hice, cronología, sesiones",
    "Multi-Factor Authentication": "Autenticación multifactor",
    "Add an authenticator app to protect sensitive actions, and ask for a code on every login.":
        "Agrega una app de autenticación para proteger las acciones delicadas y pide un código en cada inicio de sesión.",
    "mfa, 2fa, two factor, two-factor, two step, authenticator, authenticator app, totp, verification code, login verification, one time code, otp, google authenticator, authy, secure account, protect account":
        "mfa, 2fa, doble factor, dos factores, dos pasos, verificación en dos pasos, autenticador, app de autenticación, totp, código de verificación, verificación al iniciar sesión, código de un solo uso, otp, google authenticator, authy, proteger cuenta",
    Password: "Contraseña",
    "Set a password or send yourself a password-reset link.":
        "Crea una contraseña o envíate un enlace para restablecerla.",
    "change password, reset password, forgot password, new password, passcode, credentials, login, sign in":
        "cambiar contraseña, restablecer contraseña, olvidé mi contraseña, nueva contraseña, clave, cambiar mi clave, olvidé mi clave, credenciales, iniciar sesión, password",
    "Chat title generation": "Títulos de los chats",
    "Which model names your chats.": "El modelo que pone nombre a tus chats.",
    "chat titles, conversation name, auto title, naming, cheap model, low cost model":
        "título del chat, nombre de la conversación, título automático, modelo barato, modelo económico",
    "Tabular review model": "Modelo de las revisiones tabulares",
    "The model preselected when you create a tabular review.":
        "El modelo que aparece elegido al crear una revisión tabular.",
    "tabular, review model, table review, spreadsheet, extraction model, default model":
        "tabular, modelo de revisión, tabla, planilla, modelo de extracción, modelo predeterminado",
    "Memory curation model": "Modelo que cuida la memoria",
    "The model that decides what is worth remembering after a conversation.":
        "El modelo que decide qué vale la pena recordar después de una conversación.",
    "memory model, curation, remember, default model":
        "modelo de la memoria, recordar, modelo predeterminado",
    "The default model and reasoning effort for the subagents Mike hands work to.":
        "El modelo y el esfuerzo de razonamiento predeterminados de los subagentes a los que Mike les pasa trabajo.",
    "subagent, sub-agent, agents, reasoning, reasoning effort, thinking, delegate, parallel, worker model, effort level":
        "subagente, agentes, razonamiento, esfuerzo de razonamiento, pensar, delegar, en paralelo, nivel de esfuerzo",
    "Add your own API keys for model providers such as Anthropic, OpenAI, Google and Azure.":
        "Agrega tus propias claves de API de proveedores de modelos como Anthropic, OpenAI, Google y Azure.",
    "byok, bring your own keys, api key, api keys, key, keys, token, secret, credentials, provider, providers, model provider, anthropic, claude, openai, chatgpt, gpt, gemini, google, mistral, xai, grok, bedrock, aws, azure, vertex, openrouter, vercel, ai gateway, custom endpoint, base url, own model, connect model, llm, add key, add provider, enable provider, disable provider, no models, missing key":
        "byok, usa tus propias claves, clave de api, api key, api keys, clave, claves, token, secreto, credenciales, proveedor, proveedores, proveedor de modelos, anthropic, claude, openai, chatgpt, gpt, gemini, google, mistral, xai, grok, bedrock, aws, azure, vertex, openrouter, vercel, ai gateway, endpoint propio, url base, modelo propio, conectar modelo, llm, agregar clave, agregar proveedor, activar proveedor, desactivar proveedor, sin modelos, falta una clave",
    "Requests and tokens by day, model, provider and feature, with estimates at list price.":
        "Solicitudes y tokens por día, modelo, proveedor y función, con estimaciones a precio de lista.",
    "usage, api usage, tokens, requests, cost, costs, spend, spending, price, list price, estimate, how much, consumption, metering, statistics, stats, model usage, by model, by provider, daily":
        "uso, uso de la api, tokens, solicitudes, costo, costos, gasto, gastos, precio, precio de lista, estimación, cuánto, consumo, medición, estadísticas, uso de modelos, por modelo, por proveedor, diario",
    "Installed connectors": "Conectores instalados",
    "The data sources and tools connected to this workspace.":
        "Las fuentes de datos y herramientas conectadas a este espacio de trabajo.",
    "connector, integration, integrations, mcp, mcp server, plugin, plugins, tools, data source, connected apps, remove connector, disconnect":
        "conector, integración, integraciones, mcp, servidor mcp, plugin, complemento, herramientas, fuente de datos, apps conectadas, quitar conector, desconectar",
    "Discover connectors": "Descubrir conectores",
    "Connect Google Drive, Gmail, Calendar, CourtListener, Chilean law, or a custom MCP server.":
        "Conecta Google Drive, Gmail, Calendar, CourtListener, el derecho chileno o un servidor MCP propio.",
    "google drive, gmail, google calendar, calendar, drive, courtlistener, court listener, case law, chile, chilean law, ley chile, bcn, tribunal constitucional, jurisprudencia, legislación, add connector, custom connector, mcp, oauth, connect google, link account, integration":
        "google drive, gmail, google calendar, calendario, drive, courtlistener, court listener, jurisprudencia, chile, derecho chileno, ley chile, bcn, tribunal constitucional, legislación, leyes, agregar conector, conector propio, mcp, oauth, conectar google, vincular cuenta, integración",
    "My organizations": "Mis organizaciones",
    "The organizations you belong to, and each one's settings.":
        "Las organizaciones a las que perteneces y los ajustes de cada una.",
    "organisation, organization, org, team, workspace, company, firm, members, admin, switch organization, leave organization, create organization":
        "organización, equipo, espacio de trabajo, empresa, estudio, miembros, administrador, cambiar de organización, salir de la organización, crear organización",
    Invitations: "Invitaciones",
    "Organizations that have invited you to join.": "Organizaciones que te invitaron a unirte.",
    "invite, invitation, invited, join, join team, pending invitations, accept invitation, decline":
        "invitar, invitación, unirme, unirse, unirme a un equipo, invitaciones pendientes, aceptar invitación, rechazar",
    "Enter a valid email address.": "Escribe un correo válido.",
    "Log in again before changing your email.":
        "Vuelve a iniciar sesión antes de cambiar tu correo.",
    "One confirmation was accepted. Confirm the email change from both your current and new addresses to finish.":
        "Se aceptó una confirmación. Para terminar, confirma el cambio desde tu correo actual y desde el nuevo.",
    "Email updated.": "Correo actualizado.",
    "Confirmation sent to your current address and {pendingEmail}. Confirm both messages to finish the change. Your current email remains {currentEmail} until then.":
        "Enviamos una confirmación a tu correo actual y a {pendingEmail}. Confirma los dos mensajes para terminar el cambio. Hasta entonces, tu correo sigue siendo {currentEmail}.",
    "Unable to update your email. Try again.":
        "No se pudo actualizar tu correo. Inténtalo de nuevo.",
    "Email already registered": "Correo ya registrado",
    "An account with this email already exists.": "Ya existe una cuenta con este correo.",
    "Email change unavailable": "Cambio de correo no disponible",
    "You can’t change your email this often. Wait a few minutes before trying again.":
        "No puedes cambiar tu correo tan seguido. Espera unos minutos antes de intentarlo de nuevo.",
    Profile: "Perfil",
    "Display Name": "Nombre visible",
    "Enter your name": "Escribe tu nombre",
    "Email address": "Correo electrónico",
    "Enter your email": "Escribe tu correo",
    "Pending confirmation: {email}": "Pendiente de confirmar: {email}",
    "Current email: {email}": "Correo actual: {email}",
    "Usage Plan": "Plan de uso",
    Free: "Gratis",
    "Danger Zone": "Zona de peligro",
    "Delete account": "Eliminar cuenta",
    "Permanently delete your account and personal workspace. Organization work follows the member removal policy.":
        "Elimina para siempre tu cuenta y tu espacio de trabajo personal. El trabajo en organizaciones sigue la política de retiro de miembros.",
    "Delete account?": "¿Eliminar la cuenta?",
    "This permanently deletes your account and personal workspace. In each organization, shared work without another owner transfers to a remaining organization owner. Unshared private work is retained for 30 days for organization owners to recover or delete. You must appoint another owner or delete any organization you solely own first.":
        "Tu cuenta y tu espacio de trabajo personal se eliminan para siempre. En cada organización, el trabajo compartido que quede sin otro propietario pasa a uno de los propietarios de la organización. El trabajo privado sin compartir se conserva 30 días para que los propietarios de la organización lo recuperen o lo eliminen. Si eres la única persona propietaria de una organización, primero nombra a otra o elimina la organización.",
    "Change email": "Cambiar correo",
    "Go to Security": "Ir a Seguridad",
    "Your account was created with Google. To change your email, first add a password in Settings > Security > Password.":
        "Tu cuenta se creó con Google. Para cambiar tu correo, primero agrega una contraseña en Ajustes > Seguridad > Contraseña.",
    "Two-factor verification required": "Se requiere la autenticación multifactor",
    "Account deletion is sensitive. Enter a code from your authenticator app to continue.":
        "Eliminar la cuenta es una acción delicada. Escribe un código de tu app de autenticación para continuar.",
    "Email changes are sensitive. Enter a code from your authenticator app to continue.":
        "Cambiar el correo es una acción delicada. Escribe un código de tu app de autenticación para continuar.",
    "Could not save your profile photo. Try again.":
        "No se pudo guardar tu foto de perfil. Inténtalo de nuevo.",
    "Profile photo": "Foto de perfil",
    "Shown beside your name when you share or work with others.":
        "Aparece junto a tu nombre cuando compartes o trabajas con otras personas.",
    "Upload profile photo": "Subir foto de perfil",
    "Choose another image.": "Elige otra imagen.",
    "Upload photo": "Subir foto",
    You: "Tú",
    "Could not update the appearance setting.": "No se pudo cambiar la apariencia.",
    "Dark mode": "Modo oscuro",
    "Use a darker color palette throughout Mike.":
        "Usa una paleta de colores más oscura en todo Mike.",
    "Could not load the organization's features.":
        "No se pudieron cargar las funciones de la organización.",
    "Show the quick actions row on the assistant start screen.":
        "Muestra la fila de acciones rápidas en la pantalla de inicio del asistente.",
    "Response details": "Detalles de la respuesta",
    "Show the model, reasoning effort and token count under each response and subagent.":
        "Muestra el modelo, el esfuerzo de razonamiento y la cantidad de tokens bajo cada respuesta y subagente.",
    "This action cannot be undone.": "Esta acción no se puede deshacer.",
    "Delete all chats in {workspace}?": "¿Eliminar todos los chats de {workspace}?",
    "This will permanently delete your assistant and tabular review chat history in {workspace}.":
        "Se eliminará para siempre tu historial de chats del asistente y de las revisiones tabulares en {workspace}.",
    "Delete all chats?": "¿Eliminar todos los chats?",
    "This will permanently delete your assistant and tabular review chat history.":
        "Se eliminará para siempre tu historial de chats del asistente y de las revisiones tabulares.",
    "Delete all tabular reviews in {workspace}?":
        "¿Eliminar todas las revisiones tabulares de {workspace}?",
    "This will permanently delete all tabular reviews you own in {workspace}, including their cells and review chats.":
        "Se eliminarán para siempre todas las revisiones tabulares de las que eres propietario en {workspace}, con sus celdas y chats.",
    "Delete all tabular reviews?": "¿Eliminar todas las revisiones tabulares?",
    "This will permanently delete all tabular reviews you own, including their cells and review chats.":
        "Se eliminarán para siempre todas las revisiones tabulares de las que eres propietario, con sus celdas y chats.",
    "Delete all projects?": "¿Eliminar todos los proyectos?",
    "This will permanently delete all projects you own, including their documents, chats, and tabular reviews.":
        "Se eliminarán para siempre todos los proyectos de los que eres propietario, con sus documentos, chats y revisiones tabulares.",
    "Delete all projects in {workspace}?": "¿Eliminar todos los proyectos de {workspace}?",
    "This will permanently delete all projects you own in {workspace}, including their documents, chats, and tabular reviews.":
        "Se eliminarán para siempre todos los proyectos de los que eres propietario en {workspace}, con sus documentos, chats y revisiones tabulares.",
    "This will permanently delete all projects you created in {workspace}, including their documents, chats, and tabular reviews. Colleagues lose them too.":
        "Se eliminarán para siempre todos los proyectos que creaste en {workspace}, con sus documentos, chats y revisiones tabulares. Tus colegas también los perderán.",
    "Delete all memory?": "¿Eliminar toda la memoria?",
    "This permanently deletes your app memory and memories for private projects you created. Project collaborators will also lose those memories. Memory remains enabled and can be rebuilt from future conversations.":
        "Se eliminan para siempre tu memoria de la app y las memorias de los proyectos privados que creaste. Quienes colaboran en esos proyectos también las perderán. La memoria sigue activa y puede volver a formarse con las próximas conversaciones.",
    "Delete all memory in {workspace}?": "¿Eliminar toda la memoria de {workspace}?",
    "This permanently deletes your {workspace} memory and memories for private projects you created. Project collaborators will also lose those memories. Memory remains enabled and can be rebuilt from future conversations.":
        "Se eliminan para siempre tu memoria de {workspace} y las memorias de los proyectos privados que creaste. Quienes colaboran en esos proyectos también las perderán. La memoria sigue activa y puede volver a formarse con las próximas conversaciones.",
    "This permanently deletes your memory in {workspace}. Project memories there are not affected. Memory remains enabled and can be rebuilt from future conversations.":
        "Se elimina para siempre tu memoria en {workspace}. Las memorias de los proyectos de ahí no cambian. La memoria sigue activa y puede volver a formarse con las próximas conversaciones.",
    "Exporting and bulk-deleting your data in {organization} is managed by its owners and is not available to members.":
        "En {organization}, exportar tus datos o eliminarlos todos juntos lo administran sus propietarios y no está disponible para los miembros.",
    "Exporting and bulk-deleting your data in this organization is managed by its owners and is not available to members.":
        "En esta organización, exportar tus datos o eliminarlos todos juntos lo administran sus propietarios y no está disponible para los miembros.",
    "Mike couldn't build the export. Try again, and contact support if it keeps happening.":
        "Mike no pudo preparar la exportación. Inténtalo de nuevo y, si sigue pasando, contacta a soporte.",
    "The export is taking longer than expected. It may still be building, so try again in a few minutes.":
        "La exportación está tardando más de lo esperado. Puede que todavía se esté preparando, así que inténtalo de nuevo en unos minutos.",
    "Export data": "Exportar datos",
    "Export chats": "Exportar chats",
    "Download assistant and tabular review chat history as JSON.":
        "Descarga en JSON el historial de chats del asistente y de las revisiones tabulares.",
    "Exporting...": "Exportando...",
    "Export tabular reviews": "Exportar revisiones tabulares",
    "Download all owned tabular reviews, cells, and review chat records as JSON.":
        "Descarga en JSON todas tus revisiones tabulares, con sus celdas y sus chats.",
    "Export account JSON": "Exportar el JSON de la cuenta",
    "Download account metadata, projects, document metadata, workflows, playbooks, and review data as JSON.":
        "Descarga en JSON los metadatos de la cuenta, los proyectos, los metadatos de los documentos, los flujos de trabajo, los manuales y los datos de las revisiones.",
    "Download your projects, document metadata, workflows, playbooks, and review data here as JSON.":
        "Descarga en JSON tus proyectos de este espacio, los metadatos de los documentos, los flujos de trabajo, los manuales y los datos de las revisiones.",
    "Export memory": "Exportar memoria",
    "Download your app memory and every project memory you can access as Markdown files in a ZIP archive.":
        "Descarga tu memoria de la app y la de todos los proyectos a los que tienes acceso, como archivos Markdown en un ZIP.",
    "Delete data": "Eliminar datos",
    "Delete all chats": "Eliminar todos los chats",
    "Permanently delete your assistant and tabular review chat history.":
        "Elimina para siempre tu historial de chats del asistente y de las revisiones tabulares.",
    "Delete all tabular reviews": "Eliminar todas las revisiones tabulares",
    "Permanently delete all tabular reviews you own, including cells and review chats.":
        "Elimina para siempre todas las revisiones tabulares de las que eres propietario, con sus celdas y chats.",
    "Delete all projects": "Eliminar todos los proyectos",
    "Permanently delete all projects you own, including documents, chats, and tabular reviews.":
        "Elimina para siempre todos los proyectos de los que eres propietario, con sus documentos, chats y revisiones tabulares.",
    "Permanently delete all projects you created here, including documents, chats, and tabular reviews.":
        "Elimina para siempre todos los proyectos que creaste aquí, con sus documentos, chats y revisiones tabulares.",
    "Delete all memory": "Eliminar toda la memoria",
    "Permanently delete your app memory and memories for private projects you created.":
        "Elimina para siempre tu memoria de la app y las memorias de los proyectos privados que creaste.",
    "Permanently delete your memory.": "Elimina para siempre tu memoria.",
    "This action is sensitive. Enter a code from your authenticator app to continue.":
        "Esta es una acción delicada. Escribe un código de tu app de autenticación para continuar.",

    // Web search
    "Mike searches with Brave Search. Works with any model.":
        "Mike busca con Brave Search. Sirve con cualquier modelo.",
    "{name} API Key": "Clave de API de {name}",
    "Tavily searches and reads pages. Works with any model.":
        "Tavily busca y lee las páginas. Sirve con cualquier modelo.",
    "DeepSeek searches and reads pages. Works with any model.":
        "DeepSeek busca y lee las páginas. Sirve con cualquier modelo.",
    "Mike searches DuckDuckGo from this computer. No API key needed. Works with any model.":
        "Mike busca en DuckDuckGo desde este computador. No necesita clave de API. Sirve con cualquier modelo.",
    "{name} models": "Modelos de {name}",
    "{name} Search": "Búsqueda de {name}",
    "These models won't search the web.": "Estos modelos no buscarán en la web.",
    "{name} runs the search. Billed to your {key} API key.":
        "{name} hace la búsqueda. Se cobra a tu clave de API de {key}.",
    "{name} runs the search. Billed to the organization's {key} API key.":
        "{name} hace la búsqueda. Se cobra a la clave de API de {key} de la organización.",
    "Other models": "Otros modelos",
    "All models": "Todos los modelos",
    "Web Search": "Búsqueda en la web",
    "Could not load your web search settings.":
        "No se pudieron cargar tus ajustes de búsqueda en la web.",
    "Could not load the organization's web search settings.":
        "No se pudieron cargar los ajustes de búsqueda en la web de la organización.",
    "Enable web search": "Activar la búsqueda en la web",
    "Let Mike search the web and read pages when an answer needs current or public information.":
        "Permite que Mike busque en la web y lea páginas cuando una respuesta necesita información actual o pública.",
    "Choose a PNG, JPEG or WebP image.": "Elige una imagen PNG, JPEG o WebP.",
    "Choose an image under 10 MB.": "Elige una imagen de menos de 10 MB.",
    // Settings: background, response style and security
    "Tell Mike about your role and practice so responses can be tailored to your professional context.":
        "Cuéntale a Mike sobre tu cargo y tu práctica para que sus respuestas se ajusten a tu contexto profesional.",
    "Practice areas": "Áreas de práctica",
    "Professional title": "Cargo",
    "Select a title": "Elige un cargo",
    "Professional setting": "Ámbito profesional",
    "Select a professional setting": "Elige un ámbito profesional",
    "Not set": "Sin definir",
    "Select practice areas": "Elige áreas de práctica",
    "Other practice area": "Otra área de práctica",
    "Add practice area": "Agregar área de práctica",
    "{count} practice areas is the most. Untick one to choose another.":
        "El máximo es {count} áreas de práctica. Desmarca una para elegir otra.",
    "{count} practice areas": {
        one: "{count} área de práctica",
        other: "{count} áreas de práctica",
    },
    "Jurisdiction of practice": "Jurisdicción en la que ejerces",
    "Select a country": "Elige un país",
    "Another jurisdiction": "Otra jurisdicción",
    "Use this jurisdiction": "Usar esta jurisdicción",
    "Other country": "Otro",
    "Private practice": "Ejercicio privado",
    "In-house": "En una empresa u organización",
    "Not a practising attorney": "No ejerzo la abogacía",
    Partner: "Socio",
    "Senior associate": "Asociado sénior",
    Associate: "Asociado",
    "Law Clerk": "Procurador",
    Counsel: "Consejero",
    "General Counsel": "Gerente legal",
    "Legal Counsel": "Abogado interno",
    "Choose how Mike shapes its answers in chats.":
        "Elige cómo da forma Mike a sus respuestas en los chats.",
    "Could not load your response style.": "No se pudo cargar tu estilo de respuesta.",
    "This setting could not be saved. Please try again.":
        "No se pudo guardar este ajuste. Inténtalo de nuevo.",
    Automatic: "Automático",
    "Mike replies in the language you write in.": "Mike responde en el idioma en que escribes.",
    "Mike replies in {language}.": "Mike responde en {language}.",
    Verbosity: "Extensión",
    Concise: "Conciso",
    "Short, direct answers that lead with the conclusion.":
        "Respuestas cortas y directas que parten por la conclusión.",
    Balanced: "Equilibrado",
    "Enough explanation to follow the reasoning.":
        "La explicación necesaria para seguir el razonamiento.",
    Detailed: "Detallado",
    "Fuller reasoning, exceptions, and practical next steps.":
        "Razonamiento más completo, excepciones y próximos pasos prácticos.",
    "Headers and Lists": "Títulos y listas",
    "Mike picks the layout that suits each answer.":
        "Mike elige el formato que le viene a cada respuesta.",
    Less: "Menos",
    "Mostly prose, with headings and lists only when needed.":
        "Casi todo en prosa, con títulos y listas solo cuando hacen falta.",
    "Headings, bullet points, and tables for easy scanning.":
        "Títulos, viñetas y tablas para leer de un vistazo.",
    Tone: "Tono",
    "Formal and Legal": "Formal y jurídico",
    "A precise, client-ready legal register.":
        "Un registro jurídico preciso, listo para enviar a un cliente.",
    "Mike's usual professional tone.": "El tono profesional habitual de Mike.",
    "Plain and Simple": "Claro y sencillo",
    "Short sentences and everyday words, with legal terms explained.":
        "Frases cortas y palabras cotidianas, con los términos jurídicos explicados.",
    "Custom instructions": "Instrucciones personalizadas",
    "Tell Mike how you would like it to respond in chats.":
        "Dile a Mike cómo quieres que responda en los chats.",
    "Loading custom instructions": "Cargando las instrucciones personalizadas",
    "Could not load your custom instructions. Please try again.":
        "No se pudieron cargar tus instrucciones personalizadas. Inténtalo de nuevo.",
    "Custom instructions could not be saved. Your draft has been kept.":
        "No se pudieron guardar las instrucciones personalizadas. Tu borrador se conservó.",
    "Custom instructions must be {limit} characters or fewer. Shorten them to save your changes.":
        "Las instrucciones personalizadas pueden tener hasta {limit} caracteres. Acórtalas para guardar tus cambios.",
    "Log in again before setting a password.":
        "Vuelve a iniciar sesión antes de crear una contraseña.",
    "The two passwords don't match.": "Las dos contraseñas no coinciden.",
    "Your password was set, but its account status could not be refreshed. Reload the page and try again.":
        "Tu contraseña se creó, pero no se pudo actualizar el estado de tu cuenta. Recarga la página e inténtalo de nuevo.",
    "Password added to your account.": "Contraseña agregada a tu cuenta.",
    "Unable to set your password. Try again.":
        "No se pudo crear tu contraseña. Inténtalo de nuevo.",
    "Password-reset instructions sent to {email}.":
        "Enviamos a {email} las instrucciones para restablecer la contraseña.",
    "Unable to send a password-reset email right now. Try again.":
        "No se pudo enviar el correo para restablecer la contraseña. Inténtalo de nuevo.",
    "Set password": "Crear contraseña",
    "Reset password": "Restablecer contraseña",
    "Add a password to sign in with your email and change your account email.":
        "Agrega una contraseña para iniciar sesión con tu correo y poder cambiarlo.",
    "Send a secure password-reset link to {email}.":
        "Envía a {email} un enlace seguro para restablecer la contraseña.",
    "Sending...": "Enviando...",
    "Send reset email": "Enviar correo",
    "Setting...": "Creando...",
    "Use at least {count} characters.": "Usa al menos {count} caracteres.",
    "Confirm password": "Confirmar contraseña",
    "That code expired. Enter the current six-digit code from your authenticator app.":
        "Ese código venció. Escribe el código de seis dígitos que muestra ahora tu app de autenticación.",
    "Verify your identity again before changing this setting.":
        "Verifica tu identidad de nuevo antes de cambiar este ajuste.",
    "Six digit verification code": "Código de verificación de seis dígitos",
    "Verification code digit {number}": "Dígito {number} del código de verificación",
    "MFA enabled.": "Autenticación multifactor activada.",
    "MFA disabled.": "Autenticación multifactor desactivada.",
    "Not saved.": "No se guardó.",
    "Verification method": "Método de verificación",
    "Authenticator app is saved on your account. Sensitive actions are unlocked for this session.":
        "Tu cuenta tiene una app de autenticación. Las acciones delicadas están desbloqueadas en esta sesión.",
    "Authenticator app is saved on your account. Sensitive actions require a verification code.":
        "Tu cuenta tiene una app de autenticación. Las acciones delicadas piden un código de verificación.",
    "Add an authenticator app to protect sensitive actions such as exporting data, deleting data, deleting your account, and changing API keys.":
        "Agrega una app de autenticación para proteger acciones delicadas como exportar o eliminar datos, eliminar tu cuenta y cambiar claves de API.",
    "Starting...": "Iniciando...",
    "Set up": "Configurar",
    "Login verification": "Verificación al iniciar sesión",
    "Ask for an authenticator code after each new login, instead of only before sensitive actions.":
        "Pide un código de la app en cada inicio de sesión, y no solo antes de las acciones delicadas.",
    "Remove authenticator app": "Quitar la app de autenticación",
    "Set up authenticator app": "Configurar la app de autenticación",
    "Verifying...": "Verificando...",
    Verify: "Verificar",
    "Step 1": "Paso 1",
    "Before you start": "Antes de empezar",
    "Download an authenticator app such as Google Authenticator, Microsoft Authenticator, Authy, 1Password, or iCloud Passwords.":
        "Descarga una app de autenticación, como Google Authenticator, Microsoft Authenticator, Authy, 1Password o Contraseñas de iCloud.",
    "Download and open your authenticator app.": "Descarga y abre tu app de autenticación.",
    "Choose the option to add a new account.": "Elige la opción de agregar una cuenta nueva.",
    "Step 2": "Paso 2",
    "Scan this code": "Escanea este código",
    "In your authenticator app, add a new account and scan the QR code. If you cannot scan it, enter the setup key below manually.":
        "En tu app de autenticación, agrega una cuenta nueva y escanea el código QR. Si no puedes escanearlo, escribe a mano la clave de configuración de abajo.",
    "Setup key": "Clave de configuración",
    Copied: "Copiado",
    "MFA QR code": "Código QR de la autenticación multifactor",
    "Authenticator required": "Se requiere la app de autenticación",
    "Enter a code from your authenticator app to change login verification.":
        "Escribe un código de tu app de autenticación para cambiar la verificación al iniciar sesión.",

    // Security settings: what failed
    "Mike couldn't {action}. Try again.": "Mike no pudo {action}. Inténtalo de nuevo.",
    "load your security settings": "cargar tus ajustes de seguridad",
    "start authenticator setup": "empezar a configurar la app de autenticación",
    "verify that code": "verificar ese código",
    "check your security settings": "comprobar tus ajustes de seguridad",
    "turn off two-factor authentication": "desactivar la autenticación multifactor",
    "update your login verification setting": "cambiar el ajuste de verificación al iniciar sesión",
    // Settings: connectors, models, keys and usage
    "Model provider keys": "Claves de los proveedores de modelos",
    "Couldn't load your connectors": "No se pudieron cargar tus conectores",
    "Couldn't load this connector": "No se pudo cargar este conector",
    "Couldn't add this connector": "No se pudo agregar este conector",
    "Couldn't save this connector": "No se pudo guardar este conector",
    "Couldn't clear the stored token": "No se pudo borrar el token guardado",
    "Couldn't delete this connector": "No se pudo eliminar este conector",
    "Couldn't refresh this connector":
        "No se pudo actualizar la lista de herramientas de este conector",
    "Couldn't change this connector": "No se pudo cambiar este conector",
    "Couldn't change this tool": "No se pudo cambiar esta herramienta",
    "Couldn't update this connector": "No se pudo actualizar este conector",
    "Couldn't change write approval for this connector":
        "No se pudo cambiar el permiso para las acciones de escritura de este conector",
    "Couldn't change this connector's read-only setting":
        "No se pudo cambiar el modo de solo lectura de este conector",
    "{failure}. Try again.": "{failure}. Inténtalo de nuevo.",
    "Could not load {name}. Reload this page and try again.":
        "No se pudo cargar {name}. Recarga la página e inténtalo de nuevo.",
    "An administrator needs to apply the {service} database migration and restart the server before you can add {name}.":
        "Un administrador debe aplicar la migración de la base de datos para {service} y reiniciar el servidor antes de que puedas agregar {name}.",
    "Gmail and Calendar": "Gmail y Calendar",
    "Complete authorization in the popup to finish connecting this MCP server.":
        "Termina la autorización en la ventana emergente para conectar este servidor MCP.",
    "Authorization was cancelled, but the incomplete connector could not be removed. Remove it from Installed before trying again.":
        "Se canceló la autorización, pero el conector incompleto no se pudo quitar. Quítalo de «Instalados» antes de intentarlo de nuevo.",
    Installed: "Instalados",
    "Add custom connector": "Agregar un conector personalizado",
    Custom: "Personalizado",
    "No connectors yet.": "Todavía no hay conectores.",
    Discover: "Descubrir",
    "Every available connector is installed.": "Todos los conectores disponibles están instalados.",
    "Saved token encrypted": "Token guardado y cifrado",
    "Bearer token": "Token de portador (bearer)",
    Cleared: "Borrado",
    Clear: "Borrar",
    "Add files from Google Drive": "Agregar archivos de Google Drive",
    "Could not add connector": "No se pudo agregar el conector",
    "Connector update failed": "No se pudo actualizar el conector",
    "Administrator setup required": "Falta que un administrador lo configure",
    "{name} connector": "Conector {name}",
    "Cancel the {name} authorization": "Cancelar la autorización de {name}",
    "Add the {name} connector": "Agregar el conector {name}",
    "Adding...": "Agregando…",
    "Model preferences": "Preferencias de modelos",
    "Could not load the organization's model preferences.":
        "No se pudieron cargar las preferencias de modelos de la organización.",
    "By default, titles use a low cost model from the chat provider. Choose a model here to override that.":
        "Por omisión, los títulos usan un modelo económico del proveedor del chat. Elige aquí otro modelo si lo prefieres.",
    "Automatic — same provider as chat": "Automático: el mismo proveedor del chat",
    "Preselected when creating a review. Each review stores its own model and can be changed separately.":
        "Viene elegido al crear una revisión. Cada revisión guarda su propio modelo, que se puede cambiar por separado.",
    "No default model": "Sin modelo por omisión",
    "Used after conversations to identify durable information worth keeping. By default, memory uses the model selected for the chat.":
        "Se usa después de las conversaciones para identificar la información que conviene conservar. Por omisión, la memoria usa el modelo elegido en el chat.",
    "Automatic — use chat model": "Automático: el modelo del chat",
    "Mike can hand parts of a task to subagents that work on them separately and report back. These are the defaults it follows unless you ask for something else in the chat.":
        "Mike puede encargar partes de una tarea a subagentes, que las trabajan por separado y le informan. Estos son los valores que usa si no le pides otra cosa en el chat.",
    "The model each subagent runs on. Chosen per task lets Mike match the model to the work.":
        "El modelo que usa cada subagente. Con «Según la tarea», Mike elige el modelo adecuado para cada trabajo.",
    "Chosen per task": "Según la tarea",
    "How much each subagent thinks before it answers.":
        "Cuánto razona cada subagente antes de responder.",
    "API key": "Clave de API",
    "Nothing was sent": "No se envió nada",
    "“{field}” has changed since that attempt. Press Save to store the key now in the field.":
        "El campo «{field}» cambió después de ese intento. Presiona «Guardar» para guardar la clave que está ahora en él.",
    "“{field}” is empty, so there is nothing to retry. Enter the key again and press Save.":
        "El campo «{field}» está vacío, así que no hay nada que reintentar. Escribe la clave de nuevo y presiona «Guardar».",
    "Mike couldn't save “{field}”. The key was not changed.":
        "Mike no pudo guardar tu «{field}». La clave no cambió.",
    "Mike couldn't save the organization's “{field}”. The key was not changed.":
        "Mike no pudo guardar «{field}» de la organización. La clave no cambió.",
    "{field} removed": "Se quitó «{field}»",
    "Mike couldn't remove “{field}”. The key is still saved.":
        "Mike no pudo quitar tu «{field}». La clave sigue guardada.",
    "Mike couldn't remove the organization's “{field}”. The key is still saved.":
        "Mike no pudo quitar «{field}» de la organización. La clave sigue guardada.",
    "Hide key": "Ocultar la clave",
    "Show key": "Mostrar la clave",
    "AWS region": "Región de AWS",
    "Enter the AWS region the key was created in, for example us-east-1.":
        "Escribe la región de AWS en que se creó la clave, por ejemplo us-east-1.",
    "Azure AI Foundry resource name or endpoint":
        "Nombre del recurso o endpoint de Azure AI Foundry",
    "contoso-foundry or https://contoso-foundry.services.ai.azure.com":
        "contoso-foundry o https://contoso-foundry.services.ai.azure.com",
    "Enter a resource name, or an https endpoint on services.ai.azure.com, cognitiveservices.azure.com or openai.azure.com.":
        "Escribe el nombre de un recurso o un endpoint https de services.ai.azure.com, cognitiveservices.azure.com u openai.azure.com.",
    "Vertex AI location": "Ubicación de Vertex AI",
    "us-central1 or global": "us-central1 o global",
    "Enter the Vertex AI location to call, for example us-central1, europe-west4 or global.":
        "Escribe la ubicación de Vertex AI que se usará, por ejemplo us-central1, europe-west4 o global.",
    "Base URL": "URL base",
    "Enter the endpoint's public https base URL, for example https://llm.example.com/v1.":
        "Escribe la URL base pública del endpoint, con https, por ejemplo https://llm.example.com/v1.",
    "Azure OpenAI resource name or endpoint": "Nombre del recurso o endpoint de Azure OpenAI",
    "contoso-openai or https://contoso-openai.openai.azure.com":
        "contoso-openai o https://contoso-openai.openai.azure.com",
    "Enter a resource name, or an https endpoint on openai.azure.com, cognitiveservices.azure.com or services.ai.azure.com.":
        "Escribe el nombre de un recurso o un endpoint https de openai.azure.com, cognitiveservices.azure.com o services.ai.azure.com.",
    "Paste the full contents of a Google Cloud service-account key file (JSON).":
        "Pega el contenido completo de un archivo de clave de cuenta de servicio de Google Cloud (JSON).",
    "Model Providers": "Proveedores de modelos",
    "Chilean law": "Derecho chileno",
    "The assistant can search and read Chilean legislation from the Biblioteca del Congreso Nacional (Ley Chile) and decisions of the Tribunal Constitucional, the Tribunales Tributarios y Aduaneros and the Tribunales Ambientales, and cite them like attached documents.":
        "El asistente puede buscar y leer la legislación chilena de la Biblioteca del Congreso Nacional (Ley Chile) y las sentencias del Tribunal Constitucional, los Tribunales Tributarios y Aduaneros y los Tribunales Ambientales, y citarlas igual que los documentos adjuntos.",
    "Decisions of the Corte Suprema and the Cortes de Apelaciones are not included, nor their rulings on appeals from those courts: the Poder Judicial does not allow automated access. Add a connector you trust for them.":
        "No incluye las sentencias de la Corte Suprema ni de las Cortes de Apelaciones, tampoco lo que resuelven en los recursos contra las decisiones de esos tribunales: el Poder Judicial no permite el acceso automatizado. Para ellas, agrega un conector en que confíes.",
    "Ley Chile may refuse connections from outside Chile. When it does, the assistant says so instead of quoting from memory.":
        "Ley Chile puede rechazar conexiones desde fuera de Chile. Cuando pasa, el asistente lo dice en vez de citar de memoria.",
    "{name} provider": "Proveedor {name}",
    "{name} organization": "Organización {name}",
    "{name} invitation": "Invitación de {name}",
    "Manage {name}": "Administrar {name}",
    Connector: "Conector",
    Tools: "Herramientas",
    "Disable all write tools. Turn off to restore your individual tool settings.":
        "Desactiva todas las herramientas de escritura. Al apagarlo, vuelve lo que habías elegido para cada una.",
    "Ask for permission for write actions": "Pedir permiso para las acciones de escritura",
    "Mike asks you in the chat before running an action that changes data.":
        "Mike te pregunta en el chat antes de ejecutar una acción que cambia datos.",
    "This connector has no write actions right now.":
        "Este conector no tiene acciones de escritura por ahora.",
    Refresh: "Actualizar",
    "No tools discovered yet.": "Todavía no se encuentran herramientas.",
    Write: "Escritura",
    "Use {name}": "Usar {name}",
    "{count} Tools": { one: "{count} herramienta", other: "{count} herramientas" },
    "Open connector setup guide": "Abrir la guía para configurar el conector",
    "CourtListener API token": "Token de API de CourtListener",
    "Your API token (optional)": "Tu token de API (opcional)",
    "API token": "Token de API",
    "{organization} provides a CourtListener token, so your own token is optional.":
        "{organization} entrega un token de CourtListener, así que el tuyo es opcional.",
    "Your organization provides a CourtListener token, so your own token is optional.":
        "Tu organización entrega un token de CourtListener, así que el tuyo es opcional.",
    "Bulk data installed and in use": "La base de datos completa está instalada y en uso",
    "Connector label": "Nombre del conector",
    "URL endpoint": "URL del servidor",
    "Tokens are stored encrypted.": "Los tokens se guardan cifrados.",
    "Hide token": "Ocultar el token",
    "Show token": "Mostrar el token",
    "Custom headers": "Encabezados personalizados",
    "Secrets are stored encrypted.": "Los secretos se guardan cifrados.",
    "New Custom Connector": "Nuevo conector personalizado",
    "View connector": "Ver el conector",
    "Connecting...": "Conectando…",
    "Authorizing...": "Autorizando…",
    Connect: "Conectar",
    "{name} is connected": "{name} está conectado",
    Disabled: "Inactivo",
    "Authentication required": "Falta autorizar",
    "{count} tools discovered.": {
        one: "Se encontró {count} herramienta.",
        other: "Se encontraron {count} herramientas.",
    },
    "Saved Providers": "Proveedores guardados",
    "No saved providers yet. Add an API key to one of the providers below.":
        "Todavía no hay proveedores guardados. Agrega una clave de API a uno de los de abajo.",
    "Available Providers": "Proveedores disponibles",
    "Every provider has a key saved.": "Todos los proveedores tienen una clave guardada.",
    "The provider could not be updated. Please try again.":
        "No se pudo actualizar el proveedor. Inténtalo de nuevo.",
    "Add {name}": "Agregar {name}",
    "Provider update failed": "No se pudo actualizar el proveedor",
    "Saved providers": "Proveedores guardados",
    "Add a provider": "Agregar un proveedor",
    "Select a provider": "Elige un proveedor",
    "{cost}/M input": "{cost} por millón de entrada",
    "{cost}/M output": "{cost} por millón de salida",
    "tiered pricing": "precio por tramos",
    "varies by provider": "varía según el proveedor",
    "vendor/model": "proveedor/modelo",
    "a model name with no spaces": "un nombre de modelo sin espacios",
    "a Bedrock model or inference-profile ID with no spaces":
        "un ID de modelo o de perfil de inferencia de Bedrock, sin espacios",
    "a deployment name with no spaces": "un nombre de despliegue sin espacios",
    "Claude deployments are recognised by name. If a deployment is named differently, add it as anthropic:<name>, or openai:<name> for any other model.":
        "Los despliegues de Claude se reconocen por el nombre. Si uno se llama de otra forma, agrégalo como anthropic:<nombre>, o como openai:<nombre> si es de otro modelo.",
    "a Vertex AI model ID with no spaces": "un ID de modelo de Vertex AI sin espacios",
    "Claude and publisher/model IDs are recognised by name. For other partner models add openai:<id>; anthropic:<id> and gemini:<id> also work.":
        "Los ID de Claude y los de la forma editor/modelo se reconocen por el nombre. Para otros modelos asociados, agrega openai:<id>; también sirven anthropic:<id> y gemini:<id>.",
    "OpenAI-compatible endpoint": "Endpoint compatible con OpenAI",
    "Add the models you want to use. Saved models appear in model selectors.":
        "Agrega los modelos que quieras usar. Los guardados aparecen en los selectores de modelo.",
    "Model Selections": "Modelos elegidos",
    "The {name} model list could not be loaded. You can still type a model ID.":
        "No se pudo cargar la lista de modelos de {name}. Igual puedes escribir el ID de un modelo.",
    "The {name} model selection could not be saved.":
        "No se pudieron guardar los modelos elegidos de {name}.",
    "Model IDs are at most {count} characters.":
        "Los ID de modelo tienen {count} caracteres como máximo.",
    "“{candidate}” is not a model ID — pick one from the list, or type it as {shape}.":
        "«{candidate}» no es un ID de modelo. Elige uno de la lista o escríbelo con esta forma: {shape}.",
    "e.g. {example}": "p. ej., {example}",
    "Choose a {name} model": "Elegir un modelo de {name}",
    "Press Enter to add this model ID.": "Presiona Enter para agregar este ID de modelo.",
    "{name} model catalog": "Catálogo de modelos de {name}",
    "No matching models.": "Ningún modelo coincide.",
    "Google Vertex AI service-account key": "Clave de cuenta de servicio de Google Vertex AI",
    "Service-account key (JSON)": "Clave de cuenta de servicio (JSON)",
    "Allow popups for Mike, then try adding the connector again.":
        "Permite las ventanas emergentes de Mike y vuelve a agregar el conector.",
    "Google authorization timed out. Try again.":
        "Se agotó el tiempo para autorizar en Google. Inténtalo de nuevo.",
    "No files added.": "No se agregaron archivos.",
    "Google Drive could not be opened. Try again.":
        "No se pudo abrir Google Drive. Inténtalo de nuevo.",
    "Added {count} files. Mike can now search and read them.": {
        one: "Se agregó {count} archivo. Mike ya puede buscar en él y leerlo.",
        other: "Se agregaron {count} archivos. Mike ya puede buscar en ellos y leerlos.",
    },
    "Could not load usage.": "No se pudo cargar el uso.",
    "API key usage": "Uso de las claves de API",
    "Billed by the key’s provider. Amounts are estimates at list price.":
        "Lo cobra el proveedor de la clave. Los montos son estimaciones a precio de lista.",
    "Some models here have no list price, so amounts that include their usage count the priced models only.":
        "Algunos de estos modelos no tienen precio de lista, así que los montos que los incluyen cuentan solo los modelos con precio.",
    "Only your own usage in this organization is shown.":
        "Solo se muestra tu propio uso en esta organización.",
    "Usage period: {period}": "Período de uso: {period}",
    "By model": "Por modelo",
    "By provider": "Por proveedor",
    "By key": "Por clave",
    "By feature": "Por función",
    "By member": "Por miembro",
    "{activity} in total.": "{activity} en total.",
    "{activity} in total, {amount}.": "{activity} en total, {amount}.",
    "{activity} in total, about {amount}.": "{activity} en total, aproximadamente {amount}.",
    "Daily usage": "Uso diario",
    "No usage in this period yet.": "Todavía no hay uso en este período.",
    "API key usage by day": "Uso de las claves de API por día",
    "{day}: still to come": "{day}: aún no llega",
    "{count} tokens": "{count} tokens",
    "Personal key": "Clave personal",
    "Organization key": "Clave de la organización",
    "Deployment key": "Clave de la instalación",
    "Project chats": "Chats de proyectos",
    "Tabular review chats": "Chats de revisiones tabulares",
    "Tabular review": "Revisión tabular",
    "Column prompts": "Instrucciones de columnas",
    "Playbook reviews": "Revisiones con manuales",
    "Playbook imports": "Importaciones de manuales",
    "Chat titles": "Títulos de los chats",
    "{count}M": "{count} M",
    "{count}K": "{count} mil",
    "{amount} at list price": "{amount} a precio de lista",
    "{amount} at list price for priced models only":
        "{amount} a precio de lista, solo por los modelos con precio",
    "at least {amount} at list price": "al menos {amount} a precio de lista",
    "This period": "Este período",
    "Last 90 days": "Últimos 90 días",
    "{count} requests, {tokens} tokens": {
        one: "{count} solicitud, {tokens} tokens",
        other: "{count} solicitudes, {tokens} tokens",
    },

    // Settings: connectors, models, keys and usage
    "The incomplete connector could not be removed; remove it from Installed before trying again.":
        "El conector incompleto no se pudo quitar: quítalo de «Instalados» antes de intentarlo de nuevo.",

    // Models: reasoning levels and list labels
    "Configured endpoint": "Endpoint configurado",
    "Former member": "Exmiembro",
    "OpenAI-compatible endpoint API key": "Clave de API del endpoint compatible con OpenAI",

    // Models: reasoning levels and list labels
    Low: "Bajo",
    Medium: "Medio",
    High: "Alto",
    XHigh: "Muy alto",
    Max: "Máximo",
    Configured: "Configurado",
    Direct: "Directo",
    Local: "Local",
    "Other providers": "Otros proveedores",
    // Login, sign-up and password recovery
    "Authentication was cancelled or denied.": "El inicio de sesión se canceló o se rechazó.",
    "Authentication could not be completed.": "No se pudo completar la autenticación.",
    "Authentication could not be completed. Please try again.":
        "No se pudo iniciar sesión. Inténtalo de nuevo.",
    "This confirmation link is invalid or has expired.":
        "Este enlace de confirmación no es válido o ya venció.",
    "Unable to confirm": "No se pudo confirmar",
    "Return to login": "Volver al inicio de sesión",
    "Confirming your request": "Confirmando tu solicitud",
    "This should only take a moment.": "Solo debería tomar un momento.",
    "Google sign-in is turned off for this workspace. Use your email and password instead.":
        "El inicio de sesión con Google está desactivado en este espacio de trabajo. Usa tu correo y tu contraseña.",
    "Too many attempts. Wait a moment and try again.":
        "Demasiados intentos. Espera un momento e inténtalo de nuevo.",
    "Unable to continue with Google. Try again, or log in with your email and password.":
        "No se pudo continuar con Google. Inténtalo de nuevo o inicia sesión con tu correo y tu contraseña.",
    "Continue with Google": "Continuar con Google",
    "Continue with SSO": "Continuar con SSO",
    "Password must be at least {min} characters":
        "La contraseña debe tener al menos {min} caracteres",
    "Password must be at most {max} UTF-8 bytes. Accented characters and emoji can use more than one byte.":
        "La contraseña puede ocupar {max} bytes en UTF-8 como máximo. Las letras con tilde y los emojis pueden ocupar más de un byte.",
    "Enter a code from your authenticator app to continue.":
        "Escribe un código de tu app de autenticación para continuar.",
    "Authenticator verification could not be loaded.":
        "No se pudo cargar la verificación con la app de autenticación.",
    "The verification code is invalid or expired.":
        "El código de verificación no es válido o ya venció.",
    "Loading authenticator...": "Cargando la app de autenticación…",
    "No verified authenticator factor is available for this session.":
        "No hay ninguna app de autenticación verificada para esta sesión.",
    "Authenticator app": "App de autenticación",
    "Mike couldn't send the reset link. Try again in a moment.":
        "Mike no pudo enviar el enlace. Inténtalo de nuevo en un momento.",
    "Check your email": "Revisa tu correo",
    "If an account exists for {email}, we sent a password-reset link. The link expires and can only be used once.":
        "Si hay una cuenta con el correo {email}, te enviamos un enlace para restablecer la contraseña. El enlace vence y sirve una sola vez.",
    "Reset your password": "Restablece tu contraseña",
    "Enter your account email and we will send you a secure reset link.":
        "Escribe el correo de tu cuenta y te enviaremos un enlace seguro para restablecer tu contraseña.",
    "Sending reset link...": "Enviando el enlace…",
    "Send reset link": "Enviar el enlace",
    "Your session has expired. Log in again.": "Tu sesión venció. Vuelve a iniciar sesión.",
    "Choose a stronger password: at least {min} characters, mixing letters, numbers, and symbols.":
        "Elige una contraseña más segura: al menos {min} caracteres, con letras, números y símbolos.",
    "Password must have at least {min} characters and use at most {max} UTF-8 bytes.":
        "La contraseña debe tener al menos {min} caracteres y ocupar {max} bytes en UTF-8 como máximo.",
    "This confirmation link is invalid or has expired. Request a new one.":
        "Este enlace de confirmación no es válido o ya venció. Pide uno nuevo.",
    "That code is incorrect. Enter the current six-digit code from your authenticator app.":
        "Ese código no es correcto. Escribe el código de seis dígitos que muestra ahora tu app de autenticación.",
    "The email or password is incorrect.": "El correo o la contraseña no son correctos.",
    "Confirm your email address before logging in. Check your inbox for the confirmation link.":
        "Confirma tu correo antes de iniciar sesión. Busca el enlace de confirmación en tu bandeja de entrada.",
    "This account is locked. Contact support to have it unlocked.":
        "Esta cuenta está bloqueada. Escribe a soporte para desbloquearla.",
    "An account with this email already exists. Log in instead.":
        "Ya hay una cuenta con este correo. Inicia sesión con ella.",
    "New accounts aren't open right now.": "Por ahora no se pueden crear cuentas nuevas.",
    "Mike can't send email to this address. Use a different one.":
        "Mike no puede enviar correos a esta dirección. Usa otra.",
    "Choose a password you haven't used on Mike before.":
        "Elige una contraseña que no hayas usado antes en Mike.",
    "Some of the information provided isn't valid.": "Algún dato no es válido.",
    "Log in again to make this change.": "Vuelve a iniciar sesión para hacer este cambio.",
    "Finish two-factor verification to continue.":
        "Completa la autenticación multifactor para continuar.",
    "That code was rejected. Enter the current six-digit code from your authenticator app.":
        "Ese código fue rechazado. Escribe el código de seis dígitos que muestra ahora tu app de autenticación.",
    "This authenticator is no longer registered.":
        "Esta app de autenticación ya no está registrada.",
    "Your network changed mid-verification. Start again from the login page.":
        "Tu red cambió durante la verificación. Empieza de nuevo desde la página de inicio de sesión.",
    "You already have the maximum number of authenticators. Remove one first.":
        "Ya tienes el máximo de apps de autenticación. Quita una primero.",
    "Authenticator apps are turned off for this workspace.":
        "Las apps de autenticación están desactivadas en este espacio de trabajo.",
    "This link or code has expired. Request a new one.":
        "Este enlace o código venció. Pide uno nuevo.",
    "This link was opened in a different browser than the one that started sign-in. Start again from the login page.":
        "Este enlace se abrió en un navegador distinto de aquel en que empezaste a iniciar sesión. Empieza de nuevo desde la página de inicio de sesión.",
    "Sign-in couldn't be completed. Start again from the login page.":
        "No se pudo iniciar sesión. Empieza de nuevo desde la página de inicio de sesión.",
    "Password login is turned off. Continue with Google or SSO instead.":
        "El inicio de sesión con contraseña está desactivado. Continúa con Google o con SSO.",
    "That sign-in method is turned off for this workspace. Use your email and password instead.":
        "Esa forma de iniciar sesión está desactivada en este espacio de trabajo. Usa tu correo y tu contraseña.",
    "Single sign-on is not enabled.": "El inicio de sesión único (SSO) no está activado.",
    "Single sign-on is not available for this email domain.":
        "El inicio de sesión único (SSO) no está disponible para este dominio de correo.",
    "Unable to start single sign-on for this email domain.":
        "No se pudo usar el inicio de sesión único (SSO) con este dominio de correo.",
    "Single sign-on is not set up for this email domain.":
        "El inicio de sesión único (SSO) no está configurado para este dominio de correo.",
    "Single sign-on is not enabled for this email domain.":
        "El inicio de sesión único (SSO) no está activado para este dominio de correo.",
    "Too many emails have been sent to this address. Wait a few minutes and try again.":
        "Se enviaron demasiados correos a esta dirección. Espera unos minutos e inténtalo de nuevo.",
    "The security check didn't pass. Reload the page and try again.":
        "No se superó la comprobación de seguridad. Recarga la página e inténtalo de nuevo.",
    "The request timed out. Try again.": "La solicitud tardó demasiado. Inténtalo de nuevo.",
    "This account can't be used to log in.": "No se puede iniciar sesión con esta cuenta.",
    "Enter your email address and password.": "Escribe tu correo y tu contraseña.",
    "The login request timed out. Try again.":
        "El inicio de sesión tardó demasiado. Inténtalo de nuevo.",
    "Unable to log in right now. Try again.":
        "No se pudo iniciar sesión en este momento. Inténtalo de nuevo.",
    "Unable to restore your session. Try again.":
        "No se pudo recuperar tu sesión. Inténtalo de nuevo.",
    "Unable to continue as guest right now. Please try again.":
        "No se pudo continuar sin cuenta en este momento. Inténtalo de nuevo.",
    "Retrying...": "Reintentando…",
    "Your workspace on this Mac": "Tu espacio de trabajo en este Mac",
    "Log In": "Iniciar sesión",
    "Start without an account. Your work is saved on this Mac. You can add your practice details later in Settings.":
        "Empieza sin una cuenta. Tu trabajo se guarda en este Mac. Puedes agregar los datos de tu ejercicio profesional más tarde, en Ajustes.",
    "Opening workspace…": "Abriendo el espacio de trabajo…",
    "Continue on this Mac": "Continuar en este Mac",
    "Use a separate local account": "Usar una cuenta local aparte",
    "Forgot password?": "¿Olvidaste tu contraseña?",
    "Logging in...": "Iniciando sesión…",
    "Log in": "Iniciar sesión",
    "Don't have an account?": "¿No tienes una cuenta?",
    "Sign up": "Crear cuenta",
    "Enter a valid company email address.": "Escribe un correo de tu empresa que sea válido.",
    "Unable to start single sign-on. Try again.":
        "No se pudo usar el inicio de sesión único (SSO). Inténtalo de nuevo.",
    "you@company.com": "tu@empresa.cl",
    "SSO Login": "Iniciar sesión con SSO",
    "Back to login": "Volver al inicio de sesión",
    "This password-reset link has expired. Request a new one.":
        "Este enlace para restablecer la contraseña venció. Pide uno nuevo.",
    "This password-reset link is invalid or has expired. Request a new one.":
        "Este enlace para restablecer la contraseña no es válido o ya venció. Pide uno nuevo.",
    "Log in again before changing your password.":
        "Vuelve a iniciar sesión antes de cambiar tu contraseña.",
    "This password-reset link is invalid or has expired.":
        "Este enlace para restablecer la contraseña no es válido o ya venció.",
    "Passwords do not match.": "Las contraseñas no coinciden.",
    "Unable to update your password. Try again.":
        "No se pudo actualizar tu contraseña. Inténtalo de nuevo.",
    "Verifying your reset link...": "Comprobando tu enlace…",
    "Password updated": "Contraseña actualizada",
    "Your password has been changed. Log in again with your new password.":
        "Tu contraseña cambió. Vuelve a iniciar sesión con la contraseña nueva.",
    "Reset link unavailable": "El enlace no está disponible",
    "Request another link": "Pedir otro enlace",
    "Choose a new password": "Elige una contraseña nueva",
    "Use at least {min} characters.": "Usa al menos {min} caracteres.",
    "New password": "Contraseña nueva",
    "Confirm new password": "Confirma la contraseña nueva",
    "Updating password...": "Actualizando la contraseña…",
    "Update password": "Actualizar la contraseña",
    "Check your email address and password and try again.":
        "Revisa tu correo y tu contraseña e inténtalo de nuevo.",
    "This Mike instance is already set up. Log in instead.":
        "Esta instalación de Mike ya está configurada. Inicia sesión con tu cuenta.",
    "Unable to create the account right now. Try again.":
        "No se pudo crear la cuenta en este momento. Inténtalo de nuevo.",
    "Set up Mike": "Configura Mike",
    "Your deployment is ready. Create the first account to start using it.":
        "Tu instalación está lista. Crea la primera cuenta para empezar a usarla.",
    "Min. {min} Characters": "Mínimo {min} caracteres",
    "Confirm Password": "Confirma la contraseña",
    "By creating an account, you agree to our": "Al crear una cuenta, aceptas nuestros",
    "Terms of Use": "Términos de uso",
    "and the": "y la",
    "Privacy Policy": "Política de privacidad",
    "Creating account...": "Creando la cuenta...",
    "Create account": "Crear cuenta",
    "We sent a confirmation link to your email address. Confirm your address before logging in.":
        "Te enviamos un enlace de confirmación. Confirma tu correo antes de iniciar sesión.",
    "Sign-up isn't open on this Mike deployment yet, because it can't send confirmation emails. Ask the person who set it up to configure email, or log in if you already have an account.":
        "En esta instalación de Mike todavía no se pueden crear cuentas, porque no puede enviar correos de confirmación. Pide a quien la configuró que active el correo, o inicia sesión si ya tienes una cuenta.",
    "Too many signup emails have been requested. Wait a few minutes and try again.":
        "Se pidieron demasiados correos de registro. Espera unos minutos e inténtalo de nuevo.",
    "The signup request timed out. Try again.": "El registro tardó demasiado. Inténtalo de nuevo.",
    "Unable to create your account right now. Try again.":
        "No se pudo crear tu cuenta en este momento. Inténtalo de nuevo.",
    "Account created!": "¡Cuenta creada!",
    "Redirecting you to finish setting up your account...":
        "Te llevamos a terminar de configurar tu cuenta…",
    "Sign-up isn't open yet": "Todavía no se pueden crear cuentas",
    "This Mike deployment can't send confirmation emails yet. Ask the person who set it up to configure email, or log in if you already have an account.":
        "Esta instalación de Mike todavía no puede enviar correos de confirmación. Pide a quien la configuró que active el correo, o inicia sesión si ya tienes una cuenta.",
    "Sign Up": "Crear cuenta",
    "By signing up, you agree to our": "Al crear tu cuenta, aceptas nuestros",
    "Have an account?": "¿Ya tienes una cuenta?",
    "This authenticator is no longer registered. Contact support to regain access.":
        "Esta app de autenticación ya no está registrada. Escribe a soporte para recuperar el acceso.",
    "Enter the six-digit code from your authenticator app.":
        "Escribe el código de seis dígitos de tu app de autenticación.",
    "No verified authenticator is registered for this account. Contact support to regain access.":
        "Esta cuenta no tiene ninguna app de autenticación verificada. Escribe a soporte para recuperar el acceso.",
    "Unable to load authenticator verification. Try again.":
        "No se pudo cargar la verificación con la app de autenticación. Inténtalo de nuevo.",
    "That code is invalid or expired.": "Ese código no es válido o ya venció.",
    "Unable to sign out. Try again.": "No se pudo cerrar la sesión. Inténtalo de nuevo.",
    "Verify your identity": "Verifica tu identidad",
    "Enter the six-digit code from your authenticator app to continue.":
        "Escribe el código de seis dígitos de tu app de autenticación para continuar.",

    // Onboarding and support
    "Could not load your invitations.": "No se pudieron cargar tus invitaciones.",
    "Could not accept this invitation. Please try again.":
        "No se pudo aceptar la invitación. Inténtalo de nuevo.",
    "Organization invitations": "Invitaciones a organizaciones",
    "You have no pending invitations. You can join an organization later from Settings.":
        "No tienes invitaciones pendientes. Puedes unirte a una organización más tarde, desde Ajustes.",
    "Checking your invitations": "Buscando tus invitaciones",
    "Refresh invitations": "Actualizar las invitaciones",
    "Joined as {role}": "Te uniste como {role}",
    "Invited as {role}": "Te invitaron como {role}",
    "From {email}": "De {email}",
    Joined: "Aceptada",
    "Accept {name}": "Aceptar la invitación de {name}",
    "Invitation accepted. Finish setup to open your organization workspace.":
        "Invitación aceptada. Termina la configuración para abrir el espacio de trabajo de tu organización.",
    "Step {step} of {count}": "Paso {step} de {count}",
    "You joined {name}, and its models are available in that workspace, so you can finish now. Keys you add here are used in your Personal workspace only.":
        "Te uniste a {name} y sus modelos están disponibles en ese espacio de trabajo, así que ya puedes terminar. Las claves que agregues aquí se usan solo en tu espacio de trabajo Personal.",
    "Your key is saved. Add more providers now, or change them later in Settings.":
        "Tu clave quedó guardada. Agrega más proveedores ahora o cámbialos más tarde en Ajustes.",
    "This deployment already provides models, so you can finish now. A key you add here replaces the deployment's for your Personal workspace.":
        "Esta instalación ya tiene modelos disponibles, así que ya puedes terminar. Una clave que agregues aquí reemplaza la de la instalación en tu espacio de trabajo Personal.",
    "Add an API key for at least one provider to start using Mike in your Personal workspace. You can add or change keys later in Settings.":
        "Agrega la clave de API de al menos un proveedor para empezar a usar Mike en tu espacio de trabajo Personal. Puedes agregar o cambiar claves más tarde en Ajustes.",
    "Connect a model": "Conecta un modelo",
    "Unable to finish setup": "No se pudo terminar la configuración",
    "Please try again.": "Inténtalo de nuevo.",
    "Finishing...": "Terminando...",
    Finish: "Terminar",
    "Your legal practice": "Tu ejercicio profesional",
    "Optionally add your professional setting, primary jurisdiction, and the areas you work in.":
        "Si quieres, agrega dónde ejerces, tu jurisdicción principal y las áreas en que trabajas.",
    "Unable to save your details. Try again.":
        "No se pudieron guardar tus datos. Inténtalo de nuevo.",
    "Tell us about you": "Cuéntanos de ti",
    "Add the details we should use across Mike.":
        "Agrega los datos que Mike usará en toda la aplicación.",
    "Bug Report": "Informar un error",
    "Report something that isn't working": "Cuenta qué no está funcionando",
    "Feature Request": "Pedir una función",
    "Suggest a new feature or improvement": "Propón una función nueva o una mejora",
    "Ask a question about using Mike": "Haz una pregunta sobre cómo usar Mike",
    "General feedback or other inquiries": "Comentarios generales u otras consultas",
    "Mike couldn't send your message. Try again, or email us directly.":
        "Mike no pudo enviar tu mensaje. Inténtalo de nuevo o escríbenos por correo.",
    "Thank you for helping us improve.": "Gracias por ayudarnos a mejorar.",
    "We will get in touch with you soon via email.": "Te escribiremos pronto por correo.",
    "Back to Home": "Volver al inicio",
    Support: "Soporte",
    "What can we help you with?": "¿En qué te podemos ayudar?",
    "Link to issue (optional)": "Enlace al problema (opcional)",
    "If the bug is in a chat, mouseover the chat in the sidebar, click the dots, then click share and paste the link here.":
        "Si el error está en un chat, pasa el cursor sobre él en la barra lateral, haz clic en los puntos y luego en compartir, y pega el enlace aquí.",
    "Please describe your question, issue, or suggestion in detail...":
        "Describe en detalle tu pregunta, problema o sugerencia…",
    "We'll respond to:": "Te responderemos a:",
    "Email support directly": "Escribir a soporte por correo",
    Submit: "Enviar",

    // Organizations: departures and data
    "Could not restore the organization.": "No se pudo restaurar la organización.",
    "Recently deleted": "Eliminadas hace poco",
    "Owners can restore an organization within 30 days of deletion.":
        "Los propietarios pueden restaurar una organización dentro de los 30 días siguientes a su eliminación.",
    "Retry deleted organizations": "Volver a cargar las organizaciones eliminadas",
    "Recover before {date}.": "Plazo para recuperarla: {date}",
    "Restore {name}": "Restaurar {name}",
    Restore: "Restaurar",
    "Restore failed": "No se restauró",
    "{first} and {last}": "{first} y {last}",
    "This member": "Este miembro",
    "Unnamed member": "Miembro sin nombre",
    "You will lose access to this organization's shared resources.":
        "Perderás el acceso a los recursos compartidos de esta organización.",
    "{count} selected members will lose access to this organization.":
        "{count} miembros seleccionados perderán el acceso a esta organización.",
    "{name} will lose organization access.": "{name} perderá el acceso a la organización.",
    Members: "Miembros",
    "Could not check what would be transferred or archived. Close this and try again.":
        "No se pudo comprobar qué se transferiría o archivaría. Cierra esta ventana e inténtalo de nuevo.",
    "Checking what would be transferred or archived":
        "Comprobando qué se transferiría o archivaría",
    "Transfer ownership": "Transferir la propiedad",
    "View items": "Ver los elementos",
    "Hand over to": "Entregar a",
    "Choose a member": "Elige un miembro",
    "There is no other member to hand this to.": "No hay otro miembro a quien entregarlo.",
    "Private work retained for 30 days": "Trabajo privado que se conserva por 30 días",
    "{items} will be archived for 30 days.": "Se archivará durante 30 días: {items}.",
    "Only organization owners can recover, reassign or delete this work. Anything not recovered within 30 days will be permanently deleted, including its contents.":
        "Solo los propietarios de la organización pueden recuperar, reasignar o eliminar este trabajo. Lo que no se recupere en 30 días se eliminará para siempre, con su contenido.",
    "{count} projects": { one: "{count} proyecto", other: "{count} proyectos" },
    "{count} shared chats": { one: "{count} chat compartido", other: "{count} chats compartidos" },
    "{count} shared tabular reviews": {
        one: "{count} revisión tabular compartida",
        other: "{count} revisiones tabulares compartidas",
    },
    "{count} documents": { one: "{count} documento", other: "{count} documentos" },
    "{count} private projects": {
        one: "{count} proyecto privado",
        other: "{count} proyectos privados",
    },
    "{count} private workflows": {
        one: "{count} flujo de trabajo privado",
        other: "{count} flujos de trabajo privados",
    },
    "{count} private chats": { one: "{count} chat privado", other: "{count} chats privados" },
    "{count} tabular reviews": {
        one: "{count} revisión tabular",
        other: "{count} revisiones tabulares",
    },
    "{items} need a new owner. Shared and public work will transfer together.": {
        one: "Hay que asignar un nuevo propietario a {items}. El trabajo compartido y el público se transferirán juntos.",
        other: "Hay que asignar un nuevo propietario a {items}. El trabajo compartido y el público se transferirán juntos.",
    },
    "{name}'s projects": "los proyectos de {name}",
    "{name}'s workflows": "los flujos de trabajo de {name}",
    "{name}'s chats": "los chats de {name}",
    "{name}'s tabular reviews": "las revisiones tabulares de {name}",
    "Library files": "Archivos de la biblioteca",
    "{name}'s library files": "los archivos de la biblioteca de {name}",
    "{name}'s {count} projects": {
        one: "{count} proyecto de {name}",
        other: "{count} proyectos de {name}",
    },
    "{name}'s {count} workflows": {
        one: "{count} flujo de trabajo de {name}",
        other: "{count} flujos de trabajo de {name}",
    },
    "{name}'s {count} chats": { one: "{count} chat de {name}", other: "{count} chats de {name}" },
    "{name}'s {count} tabular reviews": {
        one: "{count} revisión tabular de {name}",
        other: "{count} revisiones tabulares de {name}",
    },
    "{name}'s {count} library files": {
        one: "{count} archivo de la biblioteca de {name}",
        other: "{count} archivos de la biblioteca de {name}",
    },
    "this former member": "este exmiembro",
    "Could not load departed members.": "No se pudieron cargar los miembros que salieron.",
    "Reassigned to {name}": "Reasignado a {name}",
    "Reassigned to the selected member": "Reasignado al miembro seleccionado",
    "Empty project": "Proyecto vacío",
    "Could not reassign this work.": "No se pudo reasignar este trabajo.",
    "Archived work deleted": "Trabajo archivado eliminado",
    "Could not delete this work.": "No se pudo eliminar este trabajo.",
    "Reassign selected…": "Reasignar la selección…",
    "Reassign…": "Reasignar…",
    "Delete selected": "Eliminar la selección",
    "Select all archived work": "Seleccionar todo el trabajo archivado",
    Contents: "Contenido",
    Left: "Salió",
    Deletes: "Se elimina",
    "Departed members": "Miembros que salieron",
    "No work is waiting for a decision. Private work a member leaves behind is kept here for 30 days, then permanently deleted.":
        "Ningún trabajo espera una decisión. El trabajo privado que deja un miembro se conserva aquí por 30 días y después se elimina para siempre.",
    "No departed members or archived work match this search.":
        "Ningún miembro que salió ni trabajo archivado coincide con esta búsqueda.",
    "everything {name} left": "todo lo que dejó {name}",
    "Select everything {name} left": "Seleccionar todo lo que dejó {name}",
    "Account deleted": "Cuenta eliminada",
    "Only the work that is deleted soonest is listed. The rest appears as this is reassigned or deleted.":
        "Solo se muestra el trabajo que se eliminará primero. El resto aparece a medida que reasignas o eliminas este.",
    Reassign: "Reasignar",
    "Reassigning...": "Reasignando…",
    "Choose who takes over {work}. Projects and workflows keep their contents, and the work stays private to its new owner.":
        "Elige quién se hará cargo de {work}. Los proyectos y los flujos de trabajo conservan su contenido, y el trabajo queda privado para su nuevo propietario.",
    "Reassign to": "Reasignar a",
    "Delete archived work?": "¿Eliminar el trabajo archivado?",
    "Permanently delete {work}, with its contents? This cannot be undone.":
        "¿Eliminar para siempre {work}, con su contenido? Esta acción no se puede deshacer.",
    "this work": "este trabajo",
    "Archived work not changed": "El trabajo archivado no cambió",
    "Archived work not refreshed": "No se actualizó el trabajo archivado",
    "{count} items": { one: "{count} elemento", other: "{count} elementos" },
    "the {count} selected items": {
        one: "{count} elemento seleccionado",
        other: "{count} elementos seleccionados",
    },
    "{count} chats": { one: "{count} chat", other: "{count} chats" },
    "{count} reviews": { one: "{count} revisión", other: "{count} revisiones" },
    today: "hoy",
    tomorrow: "mañana",
    "in {days} days": "en {days} días",
    "{count} items could not be reassigned: the recovery period has ended, or the member is no longer in the organization.": {
        one: "No se pudo reasignar {count} elemento: terminó el plazo para recuperarlo o el miembro ya no está en la organización.",
        other: "No se pudieron reasignar {count} elementos: terminó el plazo para recuperarlos o el miembro ya no está en la organización.",
    },
    "{count} items could not be deleted. Try again.": {
        one: "No se pudo eliminar {count} elemento. Inténtalo de nuevo.",
        other: "No se pudieron eliminar {count} elementos. Inténtalo de nuevo.",
    },
    "this organization": "esta organización",
    "Permanently delete the organization's assistant, project and tabular review chat history.":
        "Elimina para siempre el historial de chats de la organización: los del asistente, los de los proyectos y los de las revisiones tabulares.",
    "Delete all organization chats?": "¿Eliminar todos los chats de la organización?",
    "This will permanently delete assistant, project and tabular review chat history across the organization, for every member. Consider exporting anything you need to keep first. This action cannot be undone.":
        "Se eliminará para siempre el historial de chats del asistente, de los proyectos y de las revisiones tabulares de toda la organización, para todos los miembros. Si quieres conservar algo, expórtalo antes. Esta acción no se puede deshacer.",
    "Permanently delete every tabular review in the organization, including cells and review chats.":
        "Elimina para siempre todas las revisiones tabulares de la organización, con sus celdas y sus chats.",
    "Delete all organization tabular reviews?":
        "¿Eliminar todas las revisiones tabulares de la organización?",
    "This will permanently delete every tabular review in the organization, including their cells and review chats, for every member. Consider exporting anything you need to keep first. This action cannot be undone.":
        "Se eliminarán para siempre todas las revisiones tabulares de la organización, con sus celdas y sus chats, para todos los miembros. Si quieres conservar algo, expórtalo antes. Esta acción no se puede deshacer.",
    "Permanently delete every project in the organization, including documents, chats, and tabular reviews.":
        "Elimina para siempre todos los proyectos de la organización, con sus documentos, chats y revisiones tabulares.",
    "Delete all organization projects?": "¿Eliminar todos los proyectos de la organización?",
    "This will permanently delete every project in the organization, including their documents, chats, and tabular reviews, for every member. Consider exporting anything you need to keep first. This action cannot be undone.":
        "Se eliminarán para siempre todos los proyectos de la organización, con sus documentos, chats y revisiones tabulares, para todos los miembros. Si quieres conservar algo, expórtalo antes. Esta acción no se puede deshacer.",
    "Delete all playbooks": "Eliminar todos los manuales",
    "Permanently delete every playbook in the organization, including review history and reference documents.":
        "Elimina para siempre todos los manuales de la organización, con su historial de revisiones y sus documentos de referencia.",
    "Delete all organization playbooks?": "¿Eliminar todos los manuales de la organización?",
    "This will permanently delete every playbook in the organization, public and private, including their review history and reference documents, for every member. Consider exporting anything you need to keep first. This action cannot be undone.":
        "Se eliminarán para siempre todos los manuales de la organización, públicos y privados, con su historial de revisiones y sus documentos de referencia, para todos los miembros. Si quieres conservar algo, expórtalo antes. Esta acción no se puede deshacer.",
    "Permanently delete the memory of every project in the organization and each member's own memory for it.":
        "Elimina para siempre la memoria de todos los proyectos de la organización y la que cada miembro tiene en ella.",
    "Delete all organization memory?": "¿Eliminar toda la memoria de la organización?",
    "This permanently deletes the memory of every project in the organization and each member's own memory for it. Memory remains enabled and can be rebuilt from future conversations. This action cannot be undone.":
        "Se eliminará para siempre la memoria de todos los proyectos de la organización y la que cada miembro tiene en ella. La memoria sigue activada y puede volver a formarse con conversaciones futuras. Esta acción no se puede deshacer.",
    "Let members export their data": "Permitir que los miembros exporten sus datos",
    "Members can export their own chats, tabular reviews, projects and memory in {organization} from Settings › Privacy & Data. Owners always can.":
        "Los miembros pueden exportar sus propios chats, revisiones tabulares, proyectos y memoria de {organization} desde Ajustes › Privacidad y datos. Los propietarios siempre pueden.",
    "Let members delete their data in bulk":
        "Permitir que los miembros eliminen todos sus datos de una vez",
    "Members can delete all of their own chats, tabular reviews, projects or memory in {organization} at once. Deleting one item at a time is not affected.":
        "Los miembros pueden eliminar de una vez todos sus chats, revisiones tabulares, proyectos o memoria de {organization}. Eliminar elementos de a uno no cambia.",
    "Members' data": "Datos de los miembros",
    "This setting is sensitive. Enter a code from your authenticator app to continue.":
        "Este ajuste es delicado. Escribe un código de tu app de autenticación para continuar.",
    "Only this organization's owners can manage its data.":
        "Solo los propietarios de esta organización pueden administrar sus datos.",
    "Back to General": "Volver a General",
    "Failed to delete data. Please try again.":
        "No se pudieron eliminar los datos. Inténtalo de nuevo.",
    "Work left by departed members": "Trabajo de los miembros que salieron",
    "Private, unshared work a member leaves behind is kept for 30 days, then permanently deleted. Reassign or delete it from the Members page.":
        "El trabajo privado que un miembro deja sin compartir se conserva por 30 días y después se elimina para siempre. Reasígnalo o elimínalo desde la página Miembros.",
    "Review departed members": "Revisar los miembros que salieron",
    "Action failed": "No se completó la acción",

    // Organizations: settings, people and invitations
    "Only organization owners and admins can view the audit log.":
        "Solo los propietarios y administradores de la organización pueden ver el registro de auditoría.",
    "Logo not updated": "El logotipo no cambió",
    "That image cannot be used.": "Esa imagen no se puede usar.",
    "The logo could not be saved.": "No se pudo guardar el logotipo.",
    "Logo not removed": "El logotipo no se quitó",
    "The logo could not be removed.": "No se pudo quitar el logotipo.",
    "Could not rename the organization.": "No se pudo cambiar el nombre de la organización.",
    "Could not leave the organization": "No se pudo salir de la organización",
    "You could not be removed from the organization.": "No se te pudo quitar de la organización.",
    "Organization not deleted": "La organización no se eliminó",
    "Could not delete the organization.": "No se pudo eliminar la organización.",
    "Organization name": "Nombre de la organización",
    "Current logo": "Logotipo actual",
    Logo: "Logotipo",
    "Shown at the top of the sidebar. PNG, JPEG or WebP.":
        "Se muestra arriba en la barra lateral. PNG, JPEG o WebP.",
    "Edit logo": "Editar el logotipo",
    "Upload logo": "Subir un logotipo",
    "Logo image": "Imagen del logotipo",
    "Your Membership": "Tu membresía",
    "Your membership": "Tu membresía",
    "Your role": "Tu rol",
    "Leave organization": "Salir de la organización",
    "You will lose access to everything shared with you in this organization.":
        "Perderás el acceso a todo lo que se compartió contigo en esta organización.",
    "Delete Organization": "Eliminar la organización",
    "Delete organization": "Eliminar la organización",
    "Delete this organization": "Eliminar esta organización",
    "Remove access for all members. Owners can restore the organization for 30 days before its content is permanently deleted.":
        "Quita el acceso a todos los miembros. Los propietarios pueden restaurar la organización durante 30 días, antes de que su contenido se elimine para siempre.",
    "This removes access to the organization for all members. Its content and memberships are kept for 30 days. An owner can restore it from Settings → Organizations during that period. After 30 days, it is permanently deleted.":
        "Todos los miembros perderán el acceso a la organización. Su contenido y sus membresías se conservan por 30 días. En ese plazo, un propietario puede restaurarla desde Ajustes → Organizaciones. Pasados los 30 días, se elimina para siempre.",
    "Organization not updated": "La organización no se actualizó",
    Admins: "Administradores",
    Departed: "Salieron",
    "Could not load this organization.": "No se pudo cargar esta organización.",
    "This organization's people could not be refreshed. Reload to see the current list.":
        "No se pudo actualizar la lista de personas de esta organización. Recarga la página para ver la lista actual.",
    "Could not change that role.": "No se pudo cambiar ese rol.",
    "Could not remove that member.": "No se pudo quitar a ese miembro.",
    "Use Leave organization to remove yourself.": "Para salir tú, usa «Salir de la organización».",
    "Only an organization owner can remove admins and other owners.":
        "Solo un propietario de la organización puede quitar a administradores y a otros propietarios.",
    "Could not remove all selected members.":
        "No se pudo quitar a todos los miembros seleccionados.",
    "Remove all selected": "Quitar a todos los seleccionados",
    "Remove member": "Quitar al miembro",
    "Search departed members…": "Buscar entre los que salieron…",
    "Search members…": "Buscar miembros…",
    "Add member": "Agregar miembro",
    "Only organization admins can add members":
        "Solo los administradores de la organización pueden agregar miembros",
    "Step down to admin?": "¿Pasar a ser administrador?",
    "Give up owner access?": "¿Dejar de ser propietario?",
    "You will stay an admin, but can no longer delete this organization or appoint and remove its admins and owners.":
        "Seguirás como administrador, pero ya no podrás eliminar esta organización ni nombrar o quitar a sus administradores y propietarios.",
    "You will lose owner access to this organization and can no longer manage its people, settings or invitations.":
        "Dejarás de ser propietario de esta organización y ya no podrás administrar sus personas, ajustes ni invitaciones.",
    "Organization action failed": "No se completó la acción en la organización",
    "Select all people": "Seleccionar a todas las personas",
    "Default order": "Orden predeterminado",
    "Sort by email": "Ordenar por correo",
    Added: "Desde",
    "Sort by date added": "Ordenar por fecha de ingreso",
    "This organization has no members.": "Esta organización no tiene miembros.",
    "No people match this search.": "Ninguna persona coincide con esta búsqueda.",
    "This organization has no owners.": "Esta organización no tiene propietarios.",
    "This organization has no admins.": "Esta organización no tiene administradores.",
    "This organization has no ordinary members.": "Nadie tiene el rol Miembro en esta organización.",
    "(You)": "(Tú)",
    "Change role for {name}": "Cambiar el rol de {name}",
    "Organization created, but some invitations could not be sent. You can add them later.":
        "La organización se creó, pero algunas invitaciones no se pudieron enviar. Puedes agregarlas más tarde.",
    "New organization": "Nueva organización",
    "Open organization": "Abrir la organización",
    "e.g. Elite Law LLP": "p. ej., Estudio Pérez y Asociados",
    "You will become its first owner.": "Serás el primer propietario.",
    "Invite members": "Invitar miembros",
    "Add member by email…": "Agregar un miembro por correo…",
    "This email has already been added.": "Este correo ya está agregado.",
    "Members receive an invitation. You can also add people later from the organization page.":
        "Los miembros reciben una invitación. También puedes agregar personas más tarde, desde la página de la organización.",
    "Some invitations were not sent": "Algunas invitaciones no se enviaron",
    "Organization not created": "La organización no se creó",
    "Could not create the organization.": "No se pudo crear la organización.",
    "Only an organization owner can invite admins.":
        "Solo un propietario de la organización puede invitar a administradores.",
    "Only an organization owner can change an admin invitation":
        "Solo un propietario de la organización puede cambiar la invitación de un administrador",
    "The list below may be out of date — reload to see the current one.":
        "La lista de abajo puede estar desactualizada; recarga la página para ver la actual.",
    "Invite by email…": "Invitar por correo…",
    "Send invitation": "Enviar la invitación",
    "Could not send the invitation.": "No se pudo enviar la invitación.",
    "Could not resend the invitation.": "No se pudo volver a enviar la invitación.",
    "Could not cancel the invitation.": "No se pudo cancelar la invitación.",
    "Invitation sent to {email}.": "Invitación enviada a {email}.",
    "Invitation resent to {email}.": "Invitación enviada de nuevo a {email}.",
    "Invitation to {email} cancelled.": "Se canceló la invitación a {email}.",
    "Resend invitation to {email}": "Volver a enviar la invitación a {email}",
    "Cancel invitation to {email}": "Cancelar la invitación a {email}",
    "Pending invitations": "Invitaciones pendientes",
    Expired: "Vencida",
    Pending: "Pendiente",
    "Invitation action failed": "No se completó la acción con la invitación",
    "Everything an admin can do, plus deleting the organization and appointing or removing admins and other owners.":
        "Todo lo que puede hacer un administrador y, además, eliminar la organización y nombrar o quitar a administradores y a otros propietarios.",
    "Manages the organization's members, invitations and settings. Edits its public content, like any member.":
        "Administra los miembros, las invitaciones y los ajustes de la organización. Edita su contenido público, como cualquier miembro.",
    "Can edit the organization's public content, and what others share with them.":
        "Puede editar el contenido público de la organización y lo que le compartan para editar.",
    "Organization Providers": "Proveedores de la organización",
    "Organization providers": "Proveedores de la organización",
    "No providers yet. Add an API key to one of the providers below.":
        "Todavía no hay proveedores. Agrega una clave de API a uno de los proveedores de abajo.",
    "This organization has not set up a model provider yet.":
        "Esta organización todavía no ha configurado un proveedor de modelos.",
    "Add the models this organization's key may run. Members see them in model selectors.":
        "Agrega los modelos que se pueden usar con la clave de esta organización. Los miembros los ven al elegir un modelo.",
    "Only this organization's owners and admins can manage its keys.":
        "Solo los propietarios y administradores de esta organización pueden administrar sus claves.",
    "The organization's model providers could not be loaded.":
        "No se pudieron cargar los proveedores de modelos de la organización.",
    "These settings are not available.": "Estos ajustes no están disponibles.",
    "Your organizations": "Tus organizaciones",
    "Search {area}": "Buscar en {area}",
    "The organization's name and logo, and your membership.":
        "El nombre y el logotipo de la organización, y tu membresía.",
    "Everyone in the organization, their roles, and invitations.":
        "Todas las personas de la organización, sus roles y las invitaciones.",
    "Requests and tokens on API keys, by member, with estimates at list price.":
        "Solicitudes y tokens de las claves de API, por miembro, con el costo estimado a precio de lista.",
    "Your requests and tokens on API keys here, with estimates at list price.":
        "Tus solicitudes y tokens de las claves de API aquí, con el costo estimado a precio de lista.",
    "A record of what members have done in the organization.":
        "Un registro de lo que han hecho los miembros en la organización.",
    "The model provider keys everyone's work in the organization runs on.":
        "Las claves de los proveedores de modelos con que funciona el trabajo de toda la organización.",
    "Members' data, work left by departed members, and deleting data.":
        "Los datos de los miembros, el trabajo de quienes salieron y la eliminación de datos.",
    "Could not load organizations.": "No se pudieron cargar las organizaciones.",
    "Could not answer that invitation.": "No se pudo responder esa invitación.",
    "No organizations yet. Create one to share projects and workflows with your team.":
        "Todavía no hay organizaciones. Crea una para compartir proyectos y flujos de trabajo con tu equipo.",
    "{count} members": { one: "{count} miembro", other: "{count} miembros" },
    "An organization": "Una organización",
    "Invited you as {role}": "Te invitó como {role}",
    "Switch to {name}": "Cambiar a {name}",
    "Decline {name}": "Rechazar la invitación de {name}",
    "Delete {name}?": "¿Eliminar {name}?",
    Manage: "Administrar",
    Switch: "Cambiar",
    Decline: "Rechazar",
    "Invitation not updated": "La invitación no se actualizó",
    "Organization name and logo": "Nombre y logotipo de la organización",
    "The organization's name, and the logo shown in the sidebar.":
        "El nombre de la organización y el logotipo que se muestra en la barra lateral.",
    "Your role in the organization, and leaving it.":
        "Tu rol en la organización y cómo salir de ella.",
    "Delete the organization; owners can restore it within 30 days.":
        "Elimina la organización; los propietarios pueden restaurarla dentro de 30 días.",
    "Everyone in the organization, their roles, and inviting more people.":
        "Todas las personas de la organización, sus roles y cómo invitar a más.",
    "People who have left, and the work they left behind.":
        "Las personas que salieron y el trabajo que dejaron.",
    "Requests and tokens by day, model, provider, feature and member, with estimates at list price.":
        "Solicitudes y tokens por día, modelo, proveedor, función y miembro, con el costo estimado a precio de lista.",
    "Whether members may export their data or delete it in bulk.":
        "Si los miembros pueden exportar sus datos o eliminarlos todos de una vez.",
    "What happens to the work of people who leave.":
        "Qué pasa con el trabajo de las personas que salen.",
    "Delete all of the organization's chats, reviews, projects, playbooks or memory.":
        "Elimina todos los chats, revisiones, proyectos, manuales o memoria de la organización.",
    "activity, history, log, events, compliance, who did what, trail, security":
        "actividad, historial, registro, eventos, cumplimiento, quién hizo qué, bitácora, seguridad, auditoría",
    "byok, bring your own keys, api key, api keys, key, keys, token, secret, credentials, provider, providers, model provider, anthropic, claude, openai, gpt, gemini, google, mistral, xai, bedrock, azure, vertex, openrouter, custom endpoint, no models, missing key":
        "byok, api key, clave, claves, clave de api, claves de api, clave propia, token, secreto, credenciales, proveedor, proveedores, proveedor de modelos, anthropic, claude, openai, gpt, gemini, google, mistral, xai, bedrock, azure, vertex, openrouter, endpoint propio, sin modelos, falta la clave",
    "delete, erase, purge, wipe, clear, chats, tabular reviews, projects, playbooks, memory, retention":
        "eliminar, borrar, vaciar, limpiar, chats, revisiones tabulares, proyectos, manuales, memoria, retención",
    "delete, remove, close, shut down, danger, restore, recover":
        "eliminar, borrar, cerrar, dar de baja, peligro, restaurar, recuperar",
    "departed, former, left, retention, reassign, orphaned":
        "salieron, exmiembros, se fueron, retención, reasignar, sin dueño, trabajo huérfano",
    "export, download, bulk delete, data, gdpr, privacy, allow export":
        "exportar, descargar, eliminar en bloque, datos, protección de datos, privacidad, permitir exportar",
    "former, left, removed, offboarding, reassign, transfer, successor":
        "exmiembros, salieron, se fueron, desvinculación, reasignar, transferir, sucesor, reemplazante",
    "name, rename, logo, image, picture, brand, branding, icon, details, upload logo":
        "nombre, cambiar el nombre, logo, logotipo, imagen, foto, marca, ícono, detalles, subir logotipo",
    "people, users, team, roster, invite, invitation, add member, role, admin, owner, remove member, permissions":
        "personas, usuarios, equipo, nómina, invitar, invitación, agregar miembro, rol, administrador, propietario, quitar miembro, permisos",
    "role, my role, leave, leave organization, quit, exit, membership":
        "rol, mi rol, salir, salir de la organización, dejar, renunciar, membresía",
    "usage, api usage, tokens, requests, cost, costs, spend, spending, price, list price, estimate, how much, consumption, metering, statistics, stats, by member, by model, by provider, daily":
        "uso, uso de la api, tokens, solicitudes, costo, costos, gasto, gastos, precio, precio de lista, estimación, cuánto, consumo, medición, estadísticas, por miembro, por modelo, por proveedor, diario",

    // Confirmations

    // Sharing and the common windows
    "this project": "este proyecto",
    "this workflow": "este flujo de trabajo",
    "this review": "esta revisión",
    "this playbook": "este manual",
    "this chat": "este chat",
    Denied: "Bloqueado",
    "Role for {name}": "Rol de {name}",
    "About “{label}”": "Acerca de «{label}»",
    "Matches for “{label}”": "Coincidencias de «{label}»",
    "No matching organization members.": "Ningún miembro de la organización coincide.",
    "Loading organization members…": "Cargando los miembros de la organización…",
    member: "miembro",
    "the organisation": "la organización",
    "Everyone in {organization} can already open and run {item}. Add members who should edit or own it; they are added as Editors, and you can change a person's role in the list below.":
        "Todas las personas de {organization} ya pueden abrir y ejecutar {item}. Agrega a los miembros que deban editarlo o ser propietarios: entran como editores, y puedes cambiar el rol de cada persona en la lista de abajo.",
    "Share {item} with members of {organization}. They are added as Editors; change a person's role in the list below. It cannot be shared outside the organisation.":
        "Comparte {item} con miembros de {organization}. Entran como editores; cambia el rol de cada persona en la lista de abajo. No se puede compartir fuera de la organización.",
    "Add {organization} members as owners with rights to manage access, settings and delete {item}. Everyone in {organization} can already open and edit it.":
        "Agrega como propietarios a miembros de {organization}: podrán administrar el acceso y los ajustes, y eliminar {item}. Todas las personas de {organization} ya lo pueden abrir y editar.",
    "Deny {organization} members from accessing {item}, although it is open to everyone else.":
        "Impide que ciertos miembros de {organization} entren a {item}, aunque el resto sí puede.",
    "You don't have permission to share {item}": "No tienes permiso para compartir {item}",
    "{label} list": "Lista de «{label}»",
    "People with access": "Personas con acceso",
    "No additional Owners added.": "No se agregaron otros propietarios.",
    "Nobody has been given more than view access.": "Nadie tiene más que acceso de lectura.",
    "Not shared with anyone yet.": "Todavía no se comparte con nadie.",
    "Deny list ({count})": "Personas bloqueadas ({count})",
    "Deny list": "Personas bloqueadas",
    "About the Deny list": "Acerca de las personas bloqueadas",
    "Deny list entries": "Lista de personas bloqueadas",
    "No members denied.": "No hay miembros bloqueados.",
    "Share Access": "Compartir el acceso",
    "About access roles": "Acerca de los roles de acceso",
    "Roles and rights": "Roles y permisos",
    "Role for the new recipient: {role}": "Rol de la persona que agregas: {role}",
    "Access is inherited from the project and must be changed from the project's Access panel.":
        "El acceso se hereda del proyecto y se cambia en el panel de acceso del proyecto.",
    "No one has access yet.": "Nadie tiene acceso todavía.",
    "The list of people with access couldn't be loaded, so it may be incomplete. Retry from the notification, or reopen this dialog.":
        "No se pudo cargar la lista de personas con acceso, así que puede estar incompleta. Reintenta desde la notificación o vuelve a abrir esta ventana.",
    "Could not load access details.": "No se pudo cargar quién tiene acceso.",
    "{email} already has access.": "{email} ya tiene acceso.",
    "{email} created this and is already an owner.": "{email} creó esto y ya es propietario.",
    "You cannot share this with yourself.": "No puedes compartir esto contigo.",
    "Could not remove access.": "No se pudo quitar el acceso.",
    "Everyone in {organization} can open and edit this project.":
        "Todas las personas de {organization} pueden abrir y editar este proyecto.",
    "Only the people you share this project with can open it.":
        "Solo pueden abrirlo las personas con quienes compartes este proyecto.",
    "Everyone in {organization} can open and edit this workflow.":
        "Todas las personas de {organization} pueden abrir y editar este flujo de trabajo.",
    "Only the people you share this workflow with can open it.":
        "Solo pueden abrirlo las personas con quienes compartes este flujo de trabajo.",
    "Everyone in {organization} can view and run this playbook.":
        "Todas las personas de {organization} pueden ver y ejecutar este manual.",
    "Only the people you share this playbook with can open it.":
        "Solo pueden abrirlo las personas con quienes compartes este manual.",
    "Organisational Access": "Acceso de la organización",
    "{names} could not be added to this project. Try again.":
        "No se pudo agregar a este proyecto: {names}. Inténtalo de nuevo.",
    "Uploading…": "Subiendo…",
    "Could not load organization members.":
        "No se pudieron cargar los miembros de la organización.",
    "Could not load the project's members.": "No se pudieron cargar los miembros del proyecto.",
    "You are already the owner.": "Ya eres el propietario.",
    "That image could not be prepared. Choose another.":
        "No se pudo preparar esa imagen. Elige otra.",
    "That file could not be read as an image. Choose another.":
        "Ese archivo no se pudo leer como imagen. Elige otro.",
    Position: "Posición",
    "Photo position. Drag, or use the arrow keys, to move the image.":
        "Posición de la foto. Arrastra o usa las flechas para mover la imagen.",
    "Logo position. Drag, or use the arrow keys, to move the image.":
        "Posición del logotipo. Arrastra o usa las flechas para mover la imagen.",
    Zoom: "Zoom",
    "Drag to position your photo and zoom to frame your face.":
        "Arrastra para ubicar la foto y usa el zoom para encuadrar tu cara.",
    "Zoom out to keep the whole image, or in on the part that reads best small.":
        "Aleja para que quepa la imagen completa, o acerca la parte que mejor se lee en chico.",
    Preview: "Vista previa",
    "In the sidebar": "En la barra lateral",
    "PNG, JPEG or WebP, up to 10 MB.": "PNG, JPEG o WebP, de hasta 10 MB.",
    "Select...": "Selecciona...",
    "No models are enabled in {organization} yet. Ask one of its owners or admins to add an API key.":
        "Todavía no hay modelos activados en {organization}. Pide a uno de sus propietarios o administradores que agregue una clave de API.",
    "You haven't enabled any models yet. Add an API key in settings to get started.":
        "Todavía no activas ningún modelo. Agrega una clave de API en Ajustes para empezar.",
    "API key required": "Falta una clave de API",
    "Go to settings": "Ir a Ajustes",
    "Confirm action": "Confirmar la acción",
    "Close confirmation": "Cerrar la confirmación",
    "No models available": "No hay modelos disponibles",
    "Open Organization Settings": "Abrir los ajustes de la organización",
    "Open API Keys": "Abrir Claves de API",
    Editor: "Editor",
    Viewer: "Lector",
    "Everything an editor can do, plus settings, access management and deleting the item.":
        "Todo lo que puede un editor, y además los ajustes, administrar el acceso y eliminar.",
    "Edit content, upload documents, use chats and reviews, and organize documents and folders.":
        "Editar el contenido, subir documentos, usar los chats y las revisiones, y ordenar documentos y carpetas.",
    "Read-only.": "Solo lectura.",

    // Error notices and refusals
    "upload documents to this project": "subir documentos a este proyecto",
    "delete this chat": "eliminar este chat",
    "edit tabular review details": "editar los detalles de una revisión tabular",
    "delete this tabular review": "eliminar esta revisión tabular",
    "delete your account": "eliminar tu cuenta",
    "update your email": "cambiar tu correo",
    "load your connectors": "cargar tus conectores",
    "load this connector": "cargar este conector",
    "add this connector": "agregar este conector",
    "save this connector": "guardar este conector",
    "clear the stored token": "borrar el token guardado",
    "delete this connector": "eliminar este conector",
    "refresh this connector": "actualizar las herramientas de este conector",
    "change this connector": "cambiar este conector",
    "change this tool": "cambiar esta herramienta",
    "update this connector": "actualizar este conector",
    "change write approval for this connector":
        "cambiar la aprobación de escritura de este conector",
    "change this connector's read-only setting":
        "cambiar el ajuste de solo lectura de este conector",
    "show quick actions": "mostrar las acciones rápidas",
    "hide quick actions": "ocultar las acciones rápidas",
    "show response details": "mostrar los detalles de la respuesta",
    "hide response details": "ocultar los detalles de la respuesta",
    "change the chat title model": "cambiar el modelo de los títulos de los chats",
    "change the tabular review model": "cambiar el modelo de la revisión tabular",
    "change the memory curation model": "cambiar el modelo que cuida la memoria",
    "change the subagent model": "cambiar el modelo de los subagentes",
    "change the subagent reasoning": "cambiar el razonamiento de los subagentes",
    "delete your chats": "eliminar tus chats",
    "delete your tabular reviews": "eliminar tus revisiones tabulares",
    "delete your projects": "eliminar tus proyectos",
    "delete your memory": "eliminar tu memoria",
    "export your account data": "exportar los datos de tu cuenta",
    "export your chats": "exportar tus chats",
    "export your tabular reviews": "exportar tus revisiones tabulares",
    "export your memory": "exportar tu memoria",
    "confirm your request": "confirmar tu solicitud",
    "copy this answer": "copiar esta respuesta",
    "load who this chat is shared with": "cargar con quién se comparte este chat",
    "refresh who this chat is shared with": "actualizar con quién se comparte este chat",
    "open this document": "abrir este documento",
    "share this chat": "compartir este chat",
    "rename this chat": "cambiar el nombre de este chat",
    "attach the playbook": "adjuntar el manual",
    "continue with Google": "continuar con Google",
    "add documents": "agregar documentos",
    "load the version history": "cargar el historial de versiones",
    "download this version": "descargar esta versión",
    "upload a new version": "subir una versión nueva",
    "upload the new version": "subir la versión nueva",
    "refresh the version history": "actualizar el historial de versiones",
    "replace this version's file": "reemplazar el archivo de esta versión",
    "rename versions": "cambiar el nombre de las versiones",
    "rename the version": "cambiar el nombre de la versión",
    "delete document versions": "eliminar versiones de un documento",
    "delete this version": "eliminar esta versión",
    "open this folder": "abrir esta carpeta",
    "create folders": "crear carpetas",
    "rename folders": "cambiar el nombre de las carpetas",
    "delete folders and their documents": "eliminar carpetas con sus documentos",
    "delete the folder": "eliminar la carpeta",
    "move documents": "mover documentos",
    "remove the document from its folder": "sacar el documento de su carpeta",
    "rename documents": "cambiar el nombre de los documentos",
    "rename the document": "cambiar el nombre del documento",
    "delete this document": "eliminar este documento",
    "delete the document": "eliminar el documento",
    "upload these files": "subir estos archivos",
    "upload every file": "subir todos los archivos",
    "read the dropped folder": "leer la carpeta que soltaste",
    "save this document as a new version": "guardar este documento como una versión nueva",
    "move folders": "mover carpetas",
    "download the selected files": "descargar los archivos seleccionados",
    "move the document out of its folder": "sacar el documento de su carpeta",
    "move those documents out of their folders": "sacar esos documentos de sus carpetas",
    "move the document": "mover el documento",
    "move those documents": "mover esos documentos",
    "delete those documents": "eliminar esos documentos",
    "delete {count} of the selected documents — only the document creator can delete a document":
        "eliminar {count} de los documentos seleccionados: cada documento lo elimina quien lo creó",
    "delete those folders": "eliminar esas carpetas",
    "select every matching file": "seleccionar todos los archivos que coinciden",
    "load your files": "cargar tus archivos",
    "load your templates": "cargar tus plantillas",
    "open the folder": "abrir la carpeta",
    "load more files": "cargar más archivos",
    "load more templates": "cargar más plantillas",
    "load the file type filter": "cargar el filtro por tipo de archivo",
    "search this library": "buscar en esta biblioteca",
    "load more search results": "cargar más resultados de la búsqueda",
    "check for memory updates": "comprobar si la memoria cambió",
    "load this project's files": "cargar los archivos de este proyecto",
    "add {names} to this project": "agregar {names} a este proyecto",
    "add {failed} of {total} files to this project":
        "agregar {failed} de {total} archivos a este proyecto",
    "change what members can do with their data":
        "cambiar lo que los miembros pueden hacer con sus datos",
    "load the runs": "cargar las ejecuciones",
    "load the reference documents": "cargar los documentos de referencia",
    "add {name}": "agregar {name}",
    "remove {name}": "quitar {name}",
    "delete the run": "eliminar la ejecución",
    "load playbooks": "cargar los manuales",
    "create the playbook": "crear el manual",
    "import the playbook": "importar el manual",
    "open the imported playbook": "abrir el manual importado",
    "delete the playbook": "eliminar el manual",
    "review the document": "revisar el documento",
    "Owner-only action": "Acción solo para propietarios",
    "Only an owner can {action}.": "Solo un propietario puede {action}.",
    "Only an owner can perform this action.": "Solo un propietario puede hacer esto.",
    "Ask {contact} if you need owner access.":
        "Si necesitas acceso de propietario, pídeselo a {contact}.",
    "Editors only": "Solo para editores",
    "Only an editor can {action}.": "Solo un editor puede {action}.",
    "Only an editor can perform this action.": "Solo un editor puede hacer esto.",
    "Ask {contact} if you need editor access.":
        "Si necesitas acceso de editor, pídeselo a {contact}.",
    "create a chat": "crear un chat",
    "load this project": "cargar este proyecto",
    "load who has access": "cargar quién tiene acceso",
    "create a tabular review": "crear una revisión tabular",
    "edit project details": "editar los detalles del proyecto",
    "delete this project": "eliminar este proyecto",
    "load the project filters": "cargar los filtros de proyectos",
    "delete “{name}”": "eliminar «{name}»",
    "delete {count} of the selected projects — only a project owner can delete a project":
        "eliminar {count} de los proyectos seleccionados: cada proyecto lo elimina su propietario",
    "delete {count} projects": {
        one: "eliminar {count} proyecto",
        other: "eliminar {count} proyectos",
    },
    "save your {field}": "guardar «{field}»",
    "save the organization's {field}": "guardar «{field}» de la organización",
    "remove your {field}": "quitar «{field}»",
    "remove the organization's {field}": "quitar «{field}» de la organización",
    "set your password": "definir tu contraseña",
    "send the reset email": "enviar el correo para restablecer la contraseña",
    "turn on web search": "activar la búsqueda web",
    "turn off web search": "desactivar la búsqueda web",
    "change web search for {provider}": "cambiar la búsqueda web de {provider}",
    "change web search for other models": "cambiar la búsqueda web de los demás modelos",
    "check the Google authorization": "comprobar la autorización de Google",
    "cancel the Google authorization": "cancelar la autorización de Google",
    "refresh the Google connector": "actualizar el conector de Google",
    "load your recent projects": "cargar tus proyectos recientes",
    "load more projects": "cargar más proyectos",
    "sign out": "cerrar la sesión",
    "rename this version": "cambiar el nombre de esta versión",
    "delete this document version": "eliminar esta versión del documento",
    "replace this version": "reemplazar esta versión",
    "delete this item": "eliminar este elemento",
    "open the project folder": "abrir la carpeta del proyecto",
    "load more project files": "cargar más archivos del proyecto",
    "draft the column prompt": "redactar las instrucciones de la columna",
    "load the workflow templates": "cargar las plantillas de flujos de trabajo",
    "load your chat history": "cargar tu historial de chats",
    "get a response": "obtener una respuesta",
    "show part of this answer": "mostrar parte de esta respuesta",
    "finish this answer": "terminar esta respuesta",
    "reconnect to the running review": "volver a conectar con la revisión en curso",
    "load this review": "cargar esta revisión",
    "load this review's project": "cargar el proyecto de esta revisión",
    "load your projects": "cargar tus proyectos",
    "load who this review is shared with": "cargar con quién se comparte esta revisión",
    "add columns": "agregar columnas",
    "edit the document set": "cambiar los documentos de la revisión",
    "add documents to this review": "agregar documentos a esta revisión",
    "add the uploaded files to this review": "agregar a esta revisión los archivos subidos",
    "upload that file": "subir ese archivo",
    "upload those files": "subir esos archivos",
    "regenerate cells": "volver a generar celdas",
    "follow this cell's regeneration": "seguir la nueva generación de esta celda",
    "regenerate this cell": "volver a generar esta celda",
    "refresh this review": "actualizar esta revisión",
    "show a generated cell": "mostrar una celda generada",
    "run generation": "generar los resultados",
    "run this review": "ejecutar esta revisión",
    "refresh the review": "actualizar la revisión",
    "change the model": "cambiar el modelo",
    "load the latest version of this review": "cargar la última versión de esta revisión",
    "add the column": "agregar la columna",
    "edit columns": "editar columnas",
    "save the column": "guardar la columna",
    "delete columns": "eliminar columnas",
    "delete the column": "eliminar la columna",
    "remove documents from this review": "quitar documentos de esta revisión",
    "remove the document": "quitar el documento",
    "remove those documents": "quitar esos documentos",
    "clear the results": "borrar los resultados",
    "clear results": "borrar resultados",
    "delete this review": "eliminar esta revisión",
    "apply a workflow": "aplicar un flujo de trabajo",
    "clear the previous results": "borrar los resultados anteriores",
    "refresh the applied workflow": "actualizar el flujo de trabajo aplicado",
    "apply the workflow": "aplicar el flujo de trabajo",
    "You're offline": "No tienes conexión",
    "Changes can't be saved until your connection is back.":
        "Los cambios no se pueden guardar hasta que vuelva la conexión.",
    "You're back online": "Volvió la conexión",
    "upload this file": "subir este archivo",
    "upload {total} files": "subir {total} archivos",
    "upload {failed} of {total} files": "subir {failed} de {total} archivos",
    "save your changes": "guardar tus cambios",
    "delete this workflow": "eliminar este flujo de trabajo",
    "save the columns": "guardar las columnas",
    "check your session": "comprobar tu sesión",
    "load your chats": "cargar tus chats",
    "load more chats": "cargar más chats",
    "start a new chat": "empezar un chat nuevo",
    "load your profile": "cargar tu perfil",
    "save your name": "guardar tu nombre",
    "save your organisation": "guardar tu organización",
    "save your practice details": "guardar los datos de tu práctica",
    "save your personalisation settings": "guardar tus ajustes de personalización",
    "refresh your password status": "comprobar el estado de tu contraseña",
    "save your model preference": "guardar tu preferencia de modelo",
    "save your model selection": "guardar los modelos que elegiste",
    "save your reasoning level": "guardar tu nivel de razonamiento",
    "update your quick actions setting": "cambiar el ajuste de las acciones rápidas",
    "update your response details setting": "cambiar el ajuste de los detalles de la respuesta",
    "save your {provider} models": "guardar tus modelos de {provider}",
    "send the reset link": "enviar el enlace para restablecer la contraseña",
    "load this chat": "cargar este chat",
    "load this page": "cargar esta página",
    "save your playbook": "guardar tu manual",
    "delete those reviews": "eliminar esas revisiones",
    "move this document": "mover este documento",
    "move this folder": "mover esta carpeta",
    "Couldn't {action}": "No fue posible {action}",
    "Connection problem": "Problema de conexión",
    "Request timed out": "La solicitud tardó demasiado",
    "Sign in required": "Hay que iniciar sesión",
    "Permission denied": "Sin permiso",
    "Not found": "No se encontró",
    Conflict: "Hubo otro cambio",
    "Check your input": "Revisa los datos",
    "Too large": "Demasiado grande",
    "Slow down": "Demasiadas solicitudes",
    "Service unavailable": "Servicio no disponible",
    "Your device is offline. Check your connection and try again.":
        "Tu equipo no tiene conexión. Revísala e inténtalo de nuevo.",
    "Mike couldn't reach the server. Check your connection and try again.":
        "Mike no pudo comunicarse con el servidor. Revisa tu conexión e inténtalo de nuevo.",
    "The server took too long to respond. Try again.":
        "El servidor tardó demasiado en responder. Inténtalo de nuevo.",
    "The request was cancelled.": "La solicitud se canceló.",
    "Your session has expired. Sign in again to continue.":
        "Tu sesión venció. Vuelve a iniciar sesión para continuar.",
    "You don't have permission to do this.": "No tienes permiso para hacer esto.",
    "That item no longer exists or was moved.": "Ese elemento ya no existe o cambió de lugar.",
    "This was changed somewhere else. Refresh and try again.":
        "Esto se cambió desde otro lugar. Actualiza la página e inténtalo de nuevo.",
    "That's too large to upload.": "Es demasiado grande para subirlo.",
    "Too many requests. Wait a moment and try again.":
        "Hubo demasiadas solicitudes. Espera un momento e inténtalo de nuevo.",
    "Mike is temporarily unavailable. Try again in a moment.":
        "Mike no está disponible por ahora. Inténtalo de nuevo en un momento.",
    "Something went wrong on our side. Try again.":
        "Algo falló de nuestro lado. Inténtalo de nuevo.",
    "Something went wrong. Try again, and contact support if it keeps happening.":
        "Algo salió mal. Inténtalo de nuevo y, si sigue pasando, contacta a soporte.",
    "The request could not be completed. Please try again.":
        "No se pudo completar la solicitud. Inténtalo de nuevo.",
    "The server's database needs an update before this can load. Please contact your administrator.":
        "La base de datos del servidor necesita una actualización antes de poder cargar esto. Contacta a quien administra Mike.",
    "The server is temporarily unreachable. Please try again shortly.":
        "No hay comunicación con el servidor por ahora. Inténtalo de nuevo en un rato.",
    "This server isn't set up to reach the Mike API yet. Please contact your administrator.":
        "Este servidor todavía no está configurado para comunicarse con la API de Mike. Contacta a quien administra Mike.",
    "Sign in": "Iniciar sesión",
    "log in": "iniciar sesión",
    "restore your session": "recuperar tu sesión",
    "open your local workspace": "abrir tu espacio de trabajo local",
    "start single sign-on": "abrir el inicio de sesión único",
    "save your details": "guardar tus datos",
    "check your reset link": "comprobar tu enlace para restablecer la contraseña",
    "update your password": "cambiar tu contraseña",
    "create the first account": "crear la primera cuenta",
    "create your account": "crear tu cuenta",
    "send your message": "enviar tu mensaje",
    "verify your identity": "verificar tu identidad",
    "load your authenticator": "cargar tu app de autenticación",

    // Shared controls, hooks and stopped answers
    Ascending: "Ascendente",
    Descending: "Descendente",
    "Markdown editor": "Editor de Markdown",
    "Markdown formatting": "Formato de Markdown",
    "Heading 1": "Título 1",
    "Heading 2": "Título 2",
    "Heading 3": "Título 3",
    "Bullet list": "Lista con viñetas",
    "Numbered list": "Lista numerada",
    "Insert table": "Insertar tabla",
    "Insert {rows} by {cols} table": "Insertar tabla de {rows} por {cols}",
    "Select table size": "Elige el tamaño de la tabla",
    "Raw view preserves this Markdown": "Esta vista conserva el Markdown tal cual",
    "Show rich editor": "Mostrar el editor con formato",
    "Show raw Markdown": "Mostrar el Markdown sin formato",
    "{name} (raw Markdown)": "{name} (Markdown sin formato)",
    Search: "Buscar",
    User: "Persona",
    "We could not check your session. Please try again.":
        "No pudimos comprobar tu sesión. Inténtalo de nuevo.",
    "Your session expired. Please log in again.": "Tu sesión venció. Vuelve a iniciar sesión.",
    "Unable to sign out. Please try again.": "No se pudo cerrar la sesión. Inténtalo de nuevo.",
    "Chat closed": "El chat está cerrado",
    "Open this chat again to retry.": "Vuelve a abrir este chat para reintentar.",
    "Message replaced": "El mensaje fue reemplazado",
    "A newer message has replaced this one. Send it again if you still need an answer.":
        "Un mensaje más nuevo reemplazó a este. Envíalo de nuevo si todavía necesitas la respuesta.",
    "Answer still running": "La respuesta sigue en curso",
    "Wait for this chat's current answer before retrying.":
        "Espera la respuesta en curso de este chat antes de reintentar.",
    "Discard unsaved changes?": "¿Descartar los cambios sin guardar?",
    "Your changes could not be saved. Keep the document open to retry or download a copy, or discard the unsaved changes.":
        "No se pudieron guardar tus cambios. Deja el documento abierto para reintentar o descargar una copia, o descarta los cambios sin guardar.",
    "Discard changes": "Descartar cambios",
    "Keep editing": "Seguir editando",
    "The file or folder could not be downloaded. Please try again.":
        "No se pudo descargar el archivo o la carpeta. Inténtalo de nuevo.",
    "Switched to {name}": "Cambiaste a {name}",
    "What you opened belongs to this workspace.": "Lo que abriste es de este espacio de trabajo.",
    "Unable to load projects": "No se pudieron cargar los proyectos",
    "Unable to select all projects": "No se pudieron seleccionar todos los proyectos",
    "Unable to load tabular reviews": "No se pudieron cargar las revisiones tabulares",
    "Unable to select all tabular reviews":
        "No se pudieron seleccionar todas las revisiones tabulares",
    "Unable to load workflows": "No se pudieron cargar los flujos de trabajo",
    "Unable to select all workflows": "No se pudieron seleccionar todos los flujos de trabajo",
    "Projects could not be loaded. Please try again.":
        "No se pudieron cargar los proyectos. Inténtalo de nuevo.",
    "Please choose one or more options.": "Elige una o más opciones.",
    "Please choose an option.": "Elige una opción.",
    "Please provide the requested information.": "Escribe la información que se pide.",
    "Mike couldn't finish this answer. Try again.":
        "Mike no pudo terminar esta respuesta. Inténtalo de nuevo.",
    "Cancelled by user.": "Respuesta detenida.",
    "The answer may still be running. Check chat history before sending the question again.":
        "Puede que la respuesta siga en curso. Revisa el historial de chats antes de volver a enviar la pregunta.",
    "This chat has changed": "Este chat cambió",
    "Send the message again from the chat it belongs to.":
        "Envía el mensaje de nuevo desde el chat que le corresponde.",
    "Check chat": "Revisar el chat",
    "Refresh history": "Actualizar el historial",
    "Unsupported file type. Only PDF, Word, Excel, and PowerPoint files can be uploaded.":
        "Tipo de archivo no admitido. Solo se pueden subir archivos PDF, Word, Excel y PowerPoint.",

    // Server sentences: signing in, the session and the request (serverMessages.ts)
    "Password must be at least {min} characters.":
        "La contraseña debe tener al menos {min} caracteres.",
    "The authentication request is invalid.":
        "La solicitud de autenticación no es válida.",
    "Too many attempts. Wait a few minutes and try again.":
        "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.",
    "Confirm your email address before signing in. Check your inbox for the confirmation link.":
        "Confirma tu correo antes de iniciar sesión. Busca el enlace de confirmación en tu bandeja de entrada.",
    "Confirm your phone number before signing in.":
        "Confirma tu número de teléfono antes de iniciar sesión.",
    "An account with this email already exists. Sign in instead.":
        "Ya existe una cuenta con este correo. Inicia sesión.",
    "This password is too weak. Use at least {min} characters with a mix of letters, numbers and symbols.":
        "Esta contraseña es muy débil. Usa al menos {min} caracteres, con letras, números y símbolos.",
    "The new password must be different from your current one.":
        "La contraseña nueva debe ser distinta de la actual.",
    "This email address can't be used to sign up. Contact support if you think this is a mistake.":
        "Este correo no se puede usar para crear una cuenta. Escribe a soporte si crees que es un error.",
    "New sign-ups are currently disabled.":
        "Por ahora no se pueden crear cuentas nuevas.",
    "This account has been suspended. Contact support for help.":
        "Esta cuenta está suspendida. Escribe a soporte para recibir ayuda.",
    "Too many emails were sent to this address. Wait a few minutes and try again.":
        "Se enviaron demasiados correos a esta dirección. Espera unos minutos e inténtalo de nuevo.",
    "This sign-in method is not available.":
        "Esta forma de iniciar sesión no está disponible.",
    "This sign-in attempt expired. Start again.":
        "Este intento de inicio de sesión venció. Empieza de nuevo.",
    "This sign-in attempt is no longer valid. Start again.":
        "Este intento de inicio de sesión ya no es válido. Empieza de nuevo.",
    "Sign in again to make this change.":
        "Vuelve a iniciar sesión para hacer este cambio.",
    "Verify with your authenticator app to continue.":
        "Verifica con tu app de autenticación para continuar.",
    "The verification code was rejected. Try again.":
        "El código de verificación fue rechazado. Inténtalo de nuevo.",
    "The verification challenge expired. Try again.":
        "La verificación venció. Inténtalo de nuevo.",
    "An authenticator with that name already exists.":
        "Ya hay una app de autenticación con ese nombre.",
    "That authenticator was not found.":
        "No se encontró esa app de autenticación.",
    "Authenticator apps are not enabled.":
        "Las apps de autenticación no están activadas.",
    "You have reached the maximum number of authenticators. Remove one first.":
        "Llegaste al máximo de apps de autenticación. Quita una primero.",
    "This sign-in method is not enabled.":
        "Esta forma de iniciar sesión no está activada.",
    "Verify the email address on your sign-in provider first.":
        "Primero verifica tu correo en el servicio con que inicias sesión.",
    "That sign-in method is already linked to another account.":
        "Esa forma de iniciar sesión ya está vinculada a otra cuenta.",
    "That sign-in method is not linked to this account.":
        "Esa forma de iniciar sesión no está vinculada a esta cuenta.",
    "You can't remove your only sign-in method.":
        "No puedes quitar tu única forma de iniciar sesión.",
    "The security check failed. Try again.":
        "La verificación de seguridad falló. Inténtalo de nuevo.",
    "A cookie-authenticated session is required.":
        "Se necesita una sesión iniciada en este navegador.",
    "Single sign-on is not available for this domain.":
        "El inicio de sesión único (SSO) no está disponible para este dominio.",
    "Unable to start single sign-on for this domain.":
        "No se pudo abrir el inicio de sesión único (SSO) para este dominio.",
    "The authentication handoff origin is not allowed.":
        "El origen desde el que se pasó la sesión no está permitido.",
    "This authentication handoff is invalid or has expired.":
        "Este traspaso de la sesión no es válido o venció.",
    "Authentication handoff could not be completed.":
        "No se pudo completar el traspaso de la sesión.",
    "Unable to verify authentication. Please sign in again.":
        "No se pudo verificar tu sesión. Vuelve a iniciar sesión.",
    "MFA verification required":
        "Se requiere la autenticación multifactor",
    "The request origin is not allowed.":
        "El origen de la solicitud no está permitido.",
    "Invalid or expired session": "La sesión no es válida o venció",
    "This account is being deleted.": "Esta cuenta se está eliminando.",
    "Missing auth session": "Falta la sesión iniciada",
    "Request body must contain valid JSON.":
        "La solicitud debe traer un JSON válido.",
    "The request body is too large.":
        "La solicitud es demasiado grande.",

    // Server sentences: the account: profile, preferences, export and deletion (serverMessages.ts)
    "Set up an authenticator app before requiring verification on login.":
        "Configura una app de autenticación antes de exigir la verificación al iniciar sesión.",
    "Supabase has not recorded a password for this account":
        "Esta cuenta no tiene una contraseña registrada",
    "Profile not found": "No se encontró el perfil",
    "Select a valid jurisdiction of practice": "Elige una jurisdicción válida",
    "Select a valid professional setting": "Elige un ámbito profesional válido",
    "Select a valid title": "Elige un cargo válido",
    "Select no more than 20 valid practice areas": "Elige 20 áreas de práctica válidas como máximo",
    "Custom instructions must be {max} characters or fewer":
        "Las instrucciones personalizadas pueden tener {max} caracteres como máximo",
    "Custom instructions are not available yet.":
        "Las instrucciones personalizadas todavía no están disponibles.",
    "Response style settings are not available yet.":
        "Los ajustes de estilo de respuesta todavía no están disponibles.",
    "Expected at least one response style field":
        "Falta al menos un ajuste del estilo de respuesta",
    "Web search settings are not available yet.":
        "Los ajustes de la búsqueda web todavía no están disponibles.",
    "The image must be a PNG, JPEG or WebP file.": "La imagen debe ser PNG, JPEG o WebP.",
    "The image is too large. Use one under 512 KB.":
        "La imagen es demasiado grande. Usa una de menos de 512 KB.",
    "You are the only owner of {organizations}. Make another member an owner, or delete the organization, before deleting your account. You are the only owner of {withContent}, and must appoint another owner or explicitly delete the organization before deleting your account.":
        "Eres la única persona propietaria de {organizations}, que tiene otros miembros, y de {withContent}, donde no hay más miembros. Antes de eliminar tu cuenta, nombra a otra persona propietaria en cada una o elimina la organización.",
    "You are the only owner of {organizations}. Make another member an owner, or delete the organization, before deleting your account.":
        "Eres la única persona propietaria de {organizations}. Antes de eliminar tu cuenta, nombra propietario a otro miembro o elimina la organización.",
    "You are the only owner of {organizations}, and must appoint another owner or explicitly delete the organization before deleting your account.":
        "Eres la única persona propietaria de {organizations}. Antes de eliminar tu cuenta, nombra a otra persona propietaria o elimina la organización.",
    "Export expired": "La exportación expiró",
    "Export not found": "No se encontró la exportación",
    "Exports are temporarily unavailable. Please try again later.":
        "Las exportaciones no están disponibles por ahora. Inténtalo más tarde.",
    "This organization's owners have not allowed members to export their data.":
        "Los propietarios de esta organización no permiten que los miembros exporten sus datos.",
    "This organization's owners have not allowed members to delete their data in bulk.":
        "Los propietarios de esta organización no permiten que los miembros eliminen sus datos en bloque.",
    "Only organization owners and admins can export its audit log.":
        "Solo los propietarios y administradores de la organización pueden exportar su registro de auditoría.",
    "A supported provider and boolean enabled value are required.":
        "Indica un proveedor admitido y si queda activado.",
    "Unsupported provider": "Ese proveedor no está admitido",
    "A CourtListener API token is required.": "Falta el token de API de CourtListener.",
    "Manage CourtListener in Settings → Connectors.":
        "Administra CourtListener en Ajustes → Conectores.",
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
    "This connector needs to be authorized again.": "Hay que volver a autorizar este conector.",
    "Unknown tool.": "Esa herramienta no existe.",
    "Invalid authorization attempt.": "La autorización no es válida.",
    "Google Drive authorization could not be completed. Return to Mike and try again.":
        "No se pudo completar la autorización de Google Drive. Vuelve a Mike e inténtalo de nuevo.",
    "Google Drive authorization could not be started.":
        "No se pudo empezar la autorización de Google Drive.",
    "Google Drive settings could not be saved. Reload and try again.":
        "No se pudieron guardar los ajustes de Google Drive. Recarga la página e inténtalo de nuevo.",
    "Google Drive tool settings could not be saved. Reload and try again.":
        "No se pudieron guardar los ajustes de las herramientas de Google Drive. Recarga la página e inténtalo de nuevo.",
    "Google authorization could not be completed. Return to Mike and try again.":
        "No se pudo completar la autorización de Google. Vuelve a Mike e inténtalo de nuevo.",
    "Google authorization was cancelled or incomplete.":
        "La autorización de Google se canceló o quedó incompleta.",
    "Invalid Google Drive authorization attempt.": "La autorización de Google Drive no es válida.",
    "Google integration request failed. Please try again.":
        "La solicitud a Google falló. Inténtalo de nuevo.",

    // Server sentences: organizations: members, invitations, roles and the audit log (serverMessages.ts)
    "A valid email address is required": "Escribe un correo válido",
    "Web search settings changed while saving. Try again.":
        "Los ajustes de la búsqueda web cambiaron mientras se guardaban. Inténtalo de nuevo.",
    "Only organization owners and admins can view its audit log.":
        "Solo los propietarios y administradores de la organización pueden ver su registro de auditoría.",
    "An organization is required.": "Falta la organización.",
    "Invalid search.": "La búsqueda no es válida.",
    "Invalid pagination offset.": "La página pedida no es válida.",
    "Organization not found": "No se encontró la organización",
    "Organization not found.": "No se encontró la organización.",
    "Workspace not found": "No se encontró el espacio de trabajo",
    "Only an organization admin can do that.":
        "Solo un administrador de la organización puede hacer eso.",
    "Only an organization owner can do that.":
        "Solo un propietario de la organización puede hacer eso.",
    "An organization must keep at least one owner.":
        "La organización debe tener al menos un propietario.",
    "Choose a member to take over their projects and workflows first.":
        "Primero elige a un miembro que se haga cargo de sus proyectos y flujos de trabajo.",
    "Choose another current organization member.":
        "Elige a otro miembro actual de la organización.",
    "Choose another member of this organization to take over the shared work.":
        "Elige a otro miembro de esta organización que se haga cargo del trabajo compartido.",
    "Choose valid organization members.": "Elige miembros válidos de la organización.",
    "Role must be admin or member": "El rol debe ser administrador o miembro",
    "That invitation has expired.": "Esa invitación venció.",
    "That invitation has already been answered": "Esa invitación ya se respondió",
    "That email already has a pending invitation": "Ese correo ya tiene una invitación pendiente",
    "That person is already a member of this organization":
        "Esa persona ya es miembro de esta organización",
    "You are already a member of this organization": "Ya eres miembro de esta organización",
    "Only organization owners can restore it.":
        "Solo los propietarios de la organización pueden restaurarla.",
    "The organization's recovery period has ended.":
        "Terminó el plazo para recuperar la organización.",
    "Only organization owners can manage archived work.":
        "Solo los propietarios de la organización pueden administrar el trabajo archivado.",
    "Archived item not found.": "No se encontró el elemento archivado.",
    "Choose a current organization member.": "Elige a un miembro actual de la organización.",
    "Choose a member to own the recovered work.":
        "Elige al miembro que quedará como propietario del trabajo recuperado.",
    "Choose between 1 and {max} archived items.": "Elige entre 1 y {max} elementos archivados.",
    "The recovery period has ended or the selected member is no longer available. Refresh and try again.":
        "Terminó el plazo de recuperación o el miembro elegido ya no está disponible. Actualiza la página e inténtalo de nuevo.",
    "Choose a valid item or current organization admin.":
        "Elige un elemento válido o un administrador actual de la organización.",
    "Choose a valid organization item.": "Elige un elemento válido de la organización.",
    "Choose an admin and whether access is enabled.":
        "Elige un administrador e indica si tiene acceso.",
    "Enter a search term.": "Escribe qué quieres buscar.",
    "Organization or item not found.": "No se encontró la organización o el elemento.",
    "You do not have permission to access private organization content.":
        "No tienes permiso para ver el contenido privado de la organización.",
    "Organization preferences are not available until the database is migrated":
        "Las preferencias de la organización no están disponibles hasta que se actualice la base de datos",
    "Save an organization key before changing this provider's status.":
        "Guarda una clave de la organización antes de cambiar el estado de este proveedor.",
    "This provider does not keep a model list.": "Este proveedor no guarda una lista de modelos.",
    "A provider can include at most 50 models": "Un proveedor puede incluir 50 modelos como máximo",
    "Only current organization members can be assigned a role":
        "Solo se puede dar un rol a los miembros actuales de la organización",
    "Organization membership has an invalid role":
        "El miembro tiene un rol que no es válido en la organización",
    "Organization owners always own a public item":
        "Los propietarios de la organización siempre son propietarios de lo que es público",
    "The creator is always an owner": "Quien lo creó siempre es propietario",
    "Parent project not found": "No se encontró el proyecto al que pertenece",

    // Server sentences: models, memory, usage and the request limits (serverMessages.ts)
    "Invalid organization.": "La organización no es válida.",
    "Choose a range of at most {days} days, with its start before its end.":
        "Elige un período de {days} días como máximo, con el inicio antes del término.",
    "Save a personal key before changing this provider's status.":
        "Guarda una clave propia antes de cambiar el estado de este proveedor.",
    "Model {model} is not in your organization's saved {provider} models — an organization admin can add it in Organization Settings.":
        "El modelo {model} no está entre los que tu organización guardó de {provider}. Un administrador puede agregarlo en Ajustes de la organización.",
    "Model {model} is not in your saved {provider} models — open {provider2} in Settings → API Keys and add it under Model Selections.":
        "El modelo {model} no está entre los que guardaste de {provider}. Abre {provider2} en Ajustes → Claves de API y agrégalo en Modelos elegidos.",
    "Paste the full contents of a Google Cloud service-account key file (JSON with type \"service_account\", project_id, client_email and private_key).":
        "Pega el contenido completo del archivo de clave de una cuenta de servicio de Google Cloud (JSON con type \"service_account\", project_id, client_email y private_key).",
    "Re-enter the API key to change this provider's endpoint.":
        "Escribe de nuevo la clave de API para cambiar la dirección de este proveedor.",
    "Save an API key before changing its settings.":
        "Guarda una clave de API antes de cambiar sus ajustes.",
    "Select a model before sending a message.": "Elige un modelo antes de enviar un mensaje.",
    "This model provider is turned off. Turn it on in Settings → API Keys or select another model.":
        "Este proveedor de modelos está desactivado. Actívalo en Ajustes → Claves de API o elige otro modelo.",
    "An API key is required to use {model}. Add the key or select another model.":
        "Para usar {model} hace falta una clave de API. Agrégala o elige otro modelo.",
    "Model \"{model}\" is not available. Select another model.":
        "El modelo «{model}» no está disponible. Elige otro.",
    "The {provider} API key is not configured. Add your own key in Settings → API Keys or contact your administrator.":
        "Falta la clave de API de {provider}. Agrega la tuya en Ajustes → Claves de API o contacta a tu administrador.",
    "The {provider} API key was rejected. If you added your own key, check it in Settings → API Keys; otherwise contact your administrator.":
        "{provider} rechazó la clave de API. Si agregaste la tuya, revísala en Ajustes → Claves de API; si no, contacta a tu administrador.",
    "OpenAI-compatible endpoint is not configured. Add an API key and base URL in Settings → API Keys.":
        "Falta configurar el endpoint compatible con OpenAI. Agrega una clave de API y una URL base en Ajustes → Claves de API.",
    "Your OpenAI-compatible endpoint's base URL does not resolve to a public address. Update it in Model Providers or select another model.":
        "La URL base de tu endpoint compatible con OpenAI no lleva a una dirección pública. Cámbiala en Proveedores de modelos o elige otro modelo.",
    "This is not a valid {provider} model id. Choose a model saved in Model Providers.":
        "Ese no es un modelo válido de {provider}. Elige uno guardado en Proveedores de modelos.",
    "Amazon Bedrock models are not available in the desktop app while its environment sets {variables}. Select another model.":
        "Los modelos de Amazon Bedrock no están disponibles en la app de escritorio mientras su entorno defina {variables}. Elige otro modelo.",
    "An API key and base URL are required to list models.":
        "Para ver los modelos hacen falta una clave de API y una URL base.",
    "An Amazon Bedrock API key and AWS region are required to list models.":
        "Para ver los modelos hacen falta una clave de API de Amazon Bedrock y una región de AWS.",
    "An xAI API key is required to list models.":
        "Para ver los modelos hace falta una clave de API de xAI.",
    "A Vercel AI Gateway API key is required to list models.":
        "Para ver los modelos hace falta una clave de API de Vercel AI Gateway.",
    "An OpenCode Go API key is required to list models.":
        "Para ver los modelos hace falta una clave de API de OpenCode Go.",
    "An OpenRouter API key is required to list models.":
        "Para ver los modelos hace falta una clave de API de OpenRouter.",
    "Enable memory before editing it.": "Activa la memoria antes de editarla.",
    "Memory changed since it was loaded. Review what is saved now and try again.":
        "La memoria cambió desde que la abriste. Revisa lo que está guardado ahora e inténtalo de nuevo.",
    "You do not have permission to manage this memory.":
        "No tienes permiso para administrar esta memoria.",
    "Too many requests. Please try again later.":
        "Demasiadas solicitudes. Inténtalo de nuevo más tarde.",
    "Too many uploads. Please try again later.":
        "Demasiadas subidas de archivos. Inténtalo de nuevo más tarde.",
    "Too many tool results. Please try again later.":
        "Demasiadas respuestas de herramientas. Inténtalo de nuevo más tarde.",
    "Too many chat requests. Please try again later.":
        "Demasiadas solicitudes al asistente. Inténtalo de nuevo más tarde.",
    "Too many export requests. Please try again later.":
        "Demasiadas exportaciones. Inténtalo de nuevo más tarde.",
    "Too many workflow imports. Please try again later.":
        "Demasiadas importaciones de flujos de trabajo. Inténtalo de nuevo más tarde.",
    "Too many playbook imports. Please try again later.":
        "Demasiadas importaciones de manuales. Inténtalo de nuevo más tarde.",
    "Too many data deletion requests. Please try again later.":
        "Demasiadas solicitudes para eliminar datos. Inténtalo de nuevo más tarde.",
    "Too many login attempts. Please try again later.":
        "Demasiados intentos de inicio de sesión. Inténtalo de nuevo más tarde.",
    "Too many authentication requests. Please try again later.":
        "Demasiadas solicitudes de autenticación. Inténtalo de nuevo más tarde.",
    "Too many verification attempts. Please try again later.":
        "Demasiados intentos de verificación. Inténtalo de nuevo más tarde.",
    "A valid AWS region (for example us-east-1) is required with an Amazon Bedrock key.":
        "Una clave de Amazon Bedrock necesita una región de AWS válida, por ejemplo us-east-1.",
    "A valid Azure OpenAI endpoint is required with an Azure OpenAI key: a resource name, or an https URL on openai.azure.com, cognitiveservices.azure.com or services.ai.azure.com.":
        "Una clave de Azure OpenAI necesita un endpoint de Azure OpenAI válido: el nombre de un recurso o una URL https en openai.azure.com, cognitiveservices.azure.com o services.ai.azure.com.",
    "A valid Azure AI Foundry endpoint is required with an Azure AI Foundry key: a resource name, or an https URL on services.ai.azure.com, cognitiveservices.azure.com or openai.azure.com.":
        "Una clave de Azure AI Foundry necesita un endpoint de Azure AI Foundry válido: el nombre de un recurso o una URL https en services.ai.azure.com, cognitiveservices.azure.com u openai.azure.com.",
    "A valid Vertex AI location (for example us-central1 or global) is required with a service-account key.":
        "Una clave de cuenta de servicio necesita una ubicación de Vertex AI válida, por ejemplo us-central1 o global.",
    "A public https base URL (for example https://llm.example.com/v1) is required with an OpenAI-compatible endpoint key.":
        "La clave de un endpoint compatible con OpenAI necesita una URL base https pública, por ejemplo https://llm.example.com/v1.",
    "{label} models are not available in the desktop app. Select another model.":
        "Los modelos de {label} no están disponibles en la app de escritorio. Elige otro.",
    "This upload endpoint has been replaced by /upload-sessions.":
        "Esta forma de subir archivos se reemplazó por /upload-sessions.",
    "A ZIP download can include at most {documents} documents.":
        "Una descarga ZIP puede incluir {documents} documentos como máximo.",
    "A ZIP download can include at most 2 GB of source files.":
        "Una descarga ZIP puede incluir 2 GB de archivos como máximo.",

    // Server sentences: projects, documents, uploads, workflows and playbooks (serverMessages.ts)
    "You are not a member of that organization.": "No eres miembro de esa organización.",
    "Only an organization's item can be shared with the whole organization.":
        "Solo se puede compartir con toda la organización lo que pertenece a ella.",
    "The project creator already has owner access": "Quien creó el proyecto ya es propietario",
    "Its creator already has owner access": "Quien lo creó ya es propietario",
    "{email} is not a member of this organization.": "{email} no es miembro de esta organización.",
    "Workflow not found": "No se encontró el flujo de trabajo",
    "Folder not found": "No se encontró la carpeta",
    "Parent folder not found": "No se encontró la carpeta que la contiene",
    "Library not found": "No se encontró la biblioteca",
    "1 to 100 levels are required": "Pide entre 1 y 100 niveles de carpetas a la vez",
    "Cannot move a folder into itself or a descendant":
        "No se puede mover una carpeta dentro de sí misma ni de una de sus subcarpetas",
    "Invalid folder path": "La ruta de la carpeta no es válida",
    "Could not prepare this folder upload. Please try again.":
        "No se pudo preparar la subida de esta carpeta. Inténtalo de nuevo.",
    "Only a project owner can change project settings.":
        "Solo un propietario del proyecto puede cambiar sus ajustes.",
    "Only a project owner can change who has access.":
        "Solo un propietario del proyecto puede cambiar quién tiene acceso.",
    "Only a project owner can delete this project.":
        "Solo un propietario puede eliminar este proyecto.",
    "You cannot share a project with yourself.": "No puedes compartir un proyecto contigo.",
    "Access override not found": "No se encontró ese permiso",
    "Access grant not found": "No se encontró ese permiso",
    "One or more of those documents belong to a different workspace. Choose documents from this workspace, or upload them here.":
        "Uno o más de esos documentos pertenecen a otro espacio de trabajo. Elige documentos de este espacio o súbelos aquí.",
    "This folder contains documents added by other people. Only the project owner can delete it.":
        "Esta carpeta contiene documentos que agregaron otras personas. Solo el propietario del proyecto puede eliminarla.",
    "You do not have permission to organize documents in this project.":
        "No tienes permiso para ordenar los documentos de este proyecto.",
    "You do not have permission to edit content in this project.":
        "No tienes permiso para editar el contenido de este proyecto.",
    "You do not have permission to write in this project.":
        "No tienes permiso para escribir en este proyecto.",
    "Document not found": "No se encontró el documento",
    "Document not found.": "No se encontró el documento.",
    "Document not found in storage": "No se encontró el archivo del documento",
    "Document bytes not available": "El archivo del documento no está disponible",
    "No documents found": "No se encontraron documentos",
    "No file available": "No hay un archivo disponible",
    "No files available": "No hay archivos disponibles",
    "No file to edit": "No hay un archivo que editar",
    "Edit not found": "No se encontró el cambio",
    "Version not found": "No se encontró la versión",
    "Source document not found": "No se encontró el documento de origen",
    "Source document not found.": "No se encontró el documento de origen.",
    "Source document has no active version": "El documento de origen no tiene una versión activa",
    "Source document has no active version.": "El documento de origen no tiene una versión activa.",
    "Source document bytes not available.":
        "El archivo del documento de origen no está disponible.",
    "Source and target documents must be different.":
        "El documento de origen y el de destino deben ser distintos.",
    "Only the source document's creator can move it into a version.":
        "Solo quien creó el documento de origen puede convertirlo en una versión.",
    "Cannot delete the only document version.":
        "No se puede eliminar la única versión del documento.",
    "This document changed. Reopen the latest version and try again.":
        "Este documento cambió. Abre la última versión e inténtalo de nuevo.",
    "You do not have permission to delete this document.":
        "No tienes permiso para eliminar este documento.",
    "You do not have permission to delete this version.":
        "No tienes permiso para eliminar esta versión.",
    "You do not have permission to replace this version.":
        "No tienes permiso para reemplazar esta versión.",
    "Choose a scope and a phrase of 2–500 characters, with a limit of 1–20.":
        "Elige dónde buscar y escribe una frase de 2 a 500 caracteres.",
    "Supply at most 100 document IDs.": "Se pueden consultar 100 documentos a la vez como máximo.",
    "Storage is not configured": "Falta configurar el almacenamiento de archivos",
    "Storage not configured": "Falta configurar el almacenamiento de archivos",
    "Object storage is not configured.": "Falta configurar el almacenamiento de archivos.",
    "File not found": "No se encontró el archivo",
    "Invalid link": "El enlace no es válido",
    "Invalid or expired link": "El enlace no es válido o expiró",
    "Invalid or expired upload link": "El enlace de subida no es válido o expiró",
    "Upload content type does not match the link":
        "El tipo de archivo no corresponde al enlace de subida",
    "Upload size does not match the link":
        "El tamaño del archivo no corresponde al enlace de subida",
    "Another upload is already updating this item.":
        "Otra subida ya está actualizando este elemento.",
    "Files already being processed cannot be cancelled":
        "No se puede cancelar un archivo que ya se está procesando",
    "Invalid completion request": "No se pudo cerrar la subida: faltan datos",
    "Invalid upload manifest": "La lista de archivos no es válida",
    "The uploaded file is not available yet.": "El archivo subido todavía no está disponible.",
    "Too many upload requests. Please try again later.":
        "Hay demasiadas subidas seguidas. Inténtalo más tarde.",
    "Too many upload sessions. Please try again later.":
        "Has iniciado demasiadas subidas. Inténtalo más tarde.",
    "Upload URLs can only be refreshed for a pending session":
        "Solo se pueden renovar los enlaces de una subida pendiente",
    "Upload batch exceeds the 2 GB total size limit":
        "Los archivos superan el máximo de 2 GB por subida",
    "Each uploaded file must be 100 MB or smaller": "Cada archivo puede pesar 100 MB como máximo",
    "Unsupported file type: {type}. Allowed: {allowed}":
        "Tipo de archivo no admitido: {type}. Se admiten: {allowed}",
    "Upload file not found": "No se encontró el archivo de la subida",
    "Upload session cannot be cancelled": "Esta subida ya no se puede cancelar",
    "Upload session expired": "La subida expiró",
    "Upload session is already being completed and cannot be cancelled":
        "La subida ya está terminando y no se puede cancelar",
    "Upload session is not active": "La subida ya no está activa",
    "Upload session not found": "No se encontró la subida",
    "Upload status was checked too often. Please try again shortly.":
        "Se consultó demasiadas veces el estado de la subida. Inténtalo en un momento.",
    "Uploaded file type ({uploaded}) does not match version type ({version}).":
        "El tipo del archivo ({uploaded}) no es el de la versión ({version}).",
    "Asset not found": "No se encontró el archivo",
    "Asset not found in storage": "No se encontró el archivo guardado",
    "Assets are only available for assistant workflows":
        "Solo los flujos de trabajo del asistente tienen archivos",
    "Assets are only supported for assistant workflows":
        "Solo los flujos de trabajo del asistente admiten archivos",
    "Add-on not found": "No se encontró el complemento",
    "One or more files are not ready": "Uno o más archivos no están listos",
    "One or more files could not be found": "No se encontraron uno o más archivos",
    "Only a workflow owner can change who has access.":
        "Solo un propietario del flujo de trabajo puede cambiar quién tiene acceso.",
    "Workflow contributions are disabled": "No se admiten aportes de flujos de trabajo",
    "Workflow not found or not editable":
        "No se encontró el flujo de trabajo o no lo puedes editar",
    "Workflow not found or not open-sourceable":
        "No se encontró el flujo de trabajo o no se puede publicar",
    "You cannot share a workflow with yourself.":
        "No puedes compartir un flujo de trabajo contigo.",
    "You do not have permission to add documents to this workflow.":
        "No tienes permiso para agregar documentos a este flujo de trabajo.",
    "Playbook not found.": "No se encontró el manual.",
    "Import not found.": "No se encontró la importación.",
    "Run not found.": "No se encontró la ejecución.",
    "Workspace not found.": "No se encontró el espacio de trabajo.",
    "Add a .docx or .pdf file.": "Agrega un archivo .docx o .pdf.",
    "Choose a document to add.": "Elige un documento para agregar.",
    "Could not prepare the upload. Please try again.":
        "No se pudo preparar la subida. Inténtalo de nuevo.",
    "Playbook import requires a .docx or .pdf file.":
        "Para importar un manual hace falta un archivo .docx o .pdf.",
    "Supplementary documents must be between 1 byte and {max} MB.":
        "Los documentos de apoyo pueden pesar hasta {max} MB y no pueden estar vacíos.",
    "Supplementary documents must be {max} MB or smaller.":
        "Los documentos de apoyo pueden pesar hasta {max} MB.",
    "A playbook can keep up to {max} supplementary documents.":
        "Un manual puede tener hasta {max} documentos de apoyo.",
    "The playbook must be between 1 byte and {max} MB.":
        "El manual puede pesar hasta {max} MB y no puede estar vacío.",
    "The uploaded playbook is no longer available.": "El manual que subiste ya no está disponible.",
    "The uploaded playbook is too large.": "El manual que subiste es demasiado grande.",
    "The uploaded playbook could not be read.": "No se pudo leer el manual que subiste.",
    "The uploaded playbook is empty.": "El manual que subiste está vacío.",
    "This playbook has no source document.": "Este manual no tiene un documento de origen.",
    "Upload the playbook before importing it.": "Sube el manual antes de importarlo.",
    "Upload the document before adding it.": "Sube el documento antes de agregarlo.",
    "Add between 1 and 50 email addresses.": "Agrega entre 1 y 50 correos.",
    "Use valid email addresses.": "Usa correos válidos.",
    "Choose owner, editor or viewer.": "Elige propietario, editor o lector.",
    "Choose owner, editor, viewer or deny.": "Elige propietario, editor, lector o sin acceso.",
    "Only an owner of this playbook can change who can open it.":
        "Solo un propietario de este manual puede cambiar quién lo abre.",
    "That person's access was not found.": "No se encontró el acceso de esa persona.",
    "You cannot share a playbook with yourself.": "No puedes compartir un manual contigo.",
    "Complete the playbook name, rules, and positions before running a review.":
        "Completa el nombre, las reglas y las posiciones del manual antes de ejecutar una revisión.",
    "Document text is required.": "Falta el texto del documento.",
    "Select a model.": "Elige un modelo.",
    "The document could not be read. Check that it is a valid .docx or .pdf file.":
        "No se pudo leer el documento. Comprueba que sea un archivo .docx o .pdf válido.",
    "The document could not be read.": "No se pudo leer el documento.",
    "The uploaded document could not be read.": "No se pudo leer el documento que subiste.",
    "The uploaded document is no longer available.":
        "El documento que subiste ya no está disponible.",
    "The document is too large for a complete playbook review. Review a shorter document or selected sections.":
        "El documento es demasiado largo para una revisión completa con el manual. Revisa uno más corto o solo algunas secciones.",
    "The document is too large to import.": "El documento es demasiado largo para importarlo.",
    "The model could not tie the imported rule “{rule}” to the source document.":
        "El modelo no pudo relacionar la regla importada «{rule}» con el documento de origen.",
    "The playbook contains an invalid field or exceeds a field limit.":
        "El manual tiene un campo que no es válido o que supera su límite.",
    "The playbook is too large for a complete review. Split it into smaller playbooks.":
        "El manual es demasiado largo para una revisión completa. Divídelo en manuales más cortos.",
    "The playbook is too large to compile in one pass. Split it into smaller playbooks before importing.":
        "El manual es demasiado largo para importarlo de una vez. Divídelo en manuales más cortos.",
    "“{model}” is not a model MikeOSS can use. Choose another model.":
        "Mike no puede usar el modelo «{model}». Elige otro.",
    "Only an owner of this playbook can do that.":
        "Solo un propietario de este manual puede hacer eso.",
    "You can view this playbook but not change it.": "Puedes ver este manual, pero no cambiarlo.",
    "This playbook is being replaced. Wait for the import to finish.":
        "Este manual se está reemplazando. Espera a que termine la importación.",
    "The playbook was edited while the replacement was compiling. Replace it again.":
        "Alguien editó el manual mientras se preparaba el reemplazo. Vuelve a reemplazarlo.",
    "The playbook name is too long.": "El nombre del manual es demasiado largo.",
    "This PDF has no text layer, so its content cannot be read. It is most likely scanned and needs OCR before it can be imported.":
        "Este PDF no tiene texto, así que no se puede leer. Lo más probable es que esté escaneado: pásale un reconocimiento de texto (OCR) antes de importarlo.",
    "This review is no longer running.": "Esta revisión ya no está en curso.",
    "This review is still running. Delete it once it has finished.":
        "Esta revisión sigue en curso. Elimínala cuando termine.",
    "Deny is only available for organization members":
        "Solo se puede denegar el acceso a miembros de la organización",
    "Provide between 1 and 100 valid run ids.": "Elige entre 1 y 100 ejecuciones válidas.",
    "Assistant workflows need instructions before they can be opened source.":
        "Un flujo del asistente necesita instrucciones para publicarse como código abierto.",
    "Tabular workflows need at least one column before they can be opened source.":
        "Un flujo tabular necesita al menos una columna para publicarse como código abierto.",
    "The review timed out before the model answered. Try again, or review a shorter document.":
        "La revisión tardó demasiado y el modelo no alcanzó a responder. Inténtalo de nuevo o revisa un documento más corto.",
    "The model returned a review that did not match the expected format. Try again.":
        "El modelo devolvió una revisión con un formato inesperado. Inténtalo de nuevo.",
    "The review failed. Try again.": "La revisión falló. Inténtalo de nuevo.",
    "The review stopped before it finished. Run it again.":
        "La revisión se detuvo antes de terminar. Ejecútala de nuevo.",
    "The import stopped before it finished. Import the playbook again.":
        "La importación se detuvo antes de terminar. Importa el manual de nuevo.",
    "The selected model did not finish within {minutes} min. Try again or select another model.":
        "El modelo elegido no terminó dentro del límite de {minutes} min. Inténtalo de nuevo o elige otro modelo.",
    "Connect Legal Data Hunter in Settings → Connectors to view this source.":
        "Conecta Legal Data Hunter en Ajustes → Conectores para ver esta fuente.",
    "CourtListener rejected the configured API token. Check it in Settings → Connectors.":
        "CourtListener rechazó el token de API. Revísalo en Ajustes → Conectores.",
    "The selected provider": "proveedor elegido",
    unknown: "desconocido",
    "{provider} API key is not configured.": "Falta la clave de API ({provider}).",
    "The model did not return structured JSON.": "El modelo no respondió con el formato pedido.",
    "The selected model returned invalid structured output twice.":
        "El modelo elegido respondió dos veces con un formato que no sirve.",
    "The model did not return a result for this rule. Review it manually before completing the playbook review.":
        "El modelo no dio un resultado para esta regla. Revísala tú antes de terminar la revisión.",

    // Server sentences: chat, tabular reviews, connectors, providers and tools (serverMessages.ts)
    "Quick action not found": "No se encontró la acción rápida",
    "Target project not found": "No se encontró el proyecto de destino",
    "A response is already being generated for this chat.":
        "Ya hay una respuesta en curso en este chat.",
    "Chat not found": "No se encontró el chat",
    "Message not found": "No se encontró el mensaje",
    "Invalid chat cursor": "No se pudo cargar más del historial",
    "Leave the project to leave this chat.": "Para salir de este chat, sal del proyecto.",
    "Owners cannot leave their chat.": "Los propietarios no pueden salir de su chat.",
    "This chat is not shared directly with you.": "Este chat no se compartió contigo directamente.",
    "Only a chat owner can change who has access.":
        "Solo un propietario del chat puede cambiar quién tiene acceso.",
    "Only the chat's creator or a project editor can stop this response.":
        "Solo quien creó el chat o un editor del proyecto puede detener esta respuesta.",
    "Only the user who started this turn can answer these questions":
        "Solo quien hizo la pregunta puede responder estas preguntas",
    "Project-owned chats inherit access from their project.":
        "Los chats de un proyecto tienen los mismos accesos que el proyecto.",
    "The answers do not match the pending questions":
        "Las respuestas no corresponden a las preguntas pendientes",
    "These questions have already been answered or are no longer active":
        "Estas preguntas ya se respondieron o ya no están activas",
    "This chat includes documents or workflows from a different workspace. Choose ones from this workspace, or start a new chat here.":
        "Este chat incluye documentos o flujos de trabajo de otro espacio de trabajo. Elige los de este espacio o empieza un chat nuevo aquí.",
    "This response is no longer being generated.": "Esta respuesta ya no está en curso.",
    "You cannot share a chat with yourself.": "No puedes compartir un chat contigo.",
    "You do not have permission to delete this chat": "No tienes permiso para eliminar este chat",
    "You do not have permission to modify this chat": "No tienes permiso para cambiar este chat",
    "An API key is required to use {model}. Add the configured key or select a different tabular review model.":
        "Para usar {model} hace falta una clave de API. Agrégala o elige otro modelo para las revisiones tabulares.",
    "{provider} API key is required to use {model}. Add an API key or select a different tabular review model.":
        "Para usar {model} hace falta una clave de API de {provider}. Agrégala o elige otro modelo para las revisiones tabulares.",
    "{provider} is turned off. Turn it on in Settings → API Keys or select a different tabular review model.":
        "{provider} está desactivado. Actívalo en Ajustes → Claves de API o elige otro modelo para las revisiones tabulares.",
    "Select a default tabular review model in Settings → Model Preferences before generating a column prompt.":
        "Elige un modelo para las revisiones tabulares en Ajustes → Preferencias de modelos antes de generar las instrucciones de una columna.",
    "This organization has no default tabular review model. An owner or admin can choose one in Settings → Model Preferences.":
        "Esta organización no tiene un modelo para las revisiones tabulares. Un propietario o administrador puede elegirlo en Ajustes → Preferencias de modelos.",
    "Provide between 1 and 100 valid review ids": "Elige entre 1 y 100 revisiones válidas",
    "Extraction still running": "La extracción sigue en curso",
    "No generation is running for this review.": "Esta revisión no está en curso.",
    "This tabular review is already running elsewhere.":
        "Esta revisión tabular ya está en curso en otra parte.",
    "This tabular review is currently running.": "Esta revisión tabular está en curso.",
    "A newer version of this tabular review is available.":
        "Hay una versión más nueva de esta revisión tabular.",
    "Review not found": "No se encontró la revisión",
    "Review row not found": "No se encontró la fila",
    "Column not found": "No se encontró la columna",
    "No columns configured": "La revisión no tiene columnas",
    "Only a review editor can change columns":
        "Solo un editor de la revisión puede cambiar las columnas",
    "Only a review editor can change review settings":
        "Solo un editor de la revisión puede cambiar sus ajustes",
    "Only a review editor can clear cells": "Solo un editor de la revisión puede vaciar celdas",
    "Only a review editor can regenerate cells":
        "Solo un editor de la revisión puede volver a generar celdas",
    "Only a review owner can change who has access.":
        "Solo un propietario de la revisión puede cambiar quién tiene acceso.",
    "Only the chat's creator can modify it": "Solo quien creó el chat puede cambiarlo",
    "Only the review's creator can move a review": "Solo quien creó la revisión puede moverla",
    "Project-owned reviews inherit access from their project.":
        "Las revisiones de un proyecto tienen los mismos accesos que el proyecto.",
    "This review belongs to an organization and can only be moved to a project in the same organization.":
        "Esta revisión es de una organización y solo se puede mover a un proyecto de la misma organización.",
    "This review uses documents from the workspace it is in, so it cannot be moved to a project in another one.":
        "Esta revisión usa documentos de su espacio de trabajo, así que no se puede mover a un proyecto de otro.",
    "You do not have permission to edit content in this review.":
        "No tienes permiso para editar el contenido de esta revisión.",
    "You cannot share a tabular review with yourself.":
        "No puedes compartir una revisión tabular contigo.",
    "You do not have permission to delete this review":
        "No tienes permiso para eliminar esta revisión",
    "You do not have permission to move this review.":
        "No tienes permiso para mover esta revisión.",
    "Chats in an organization's workspace are saved to your account. Turn on cloud history to chat here.":
        "Los chats del espacio de una organización se guardan en tu cuenta. Activa el historial en la nube para chatear aquí.",
    "Could not check the playbook": "No se pudo comprobar el manual",
    "Could not validate Word chat attachments":
        "No se pudieron comprobar los archivos adjuntos del chat",
    "Adding files from Google Drive is not set up on this server.":
        "Este servidor no está configurado para agregar archivos de Google Drive.",
    "This Google Drive connection already covers your whole Drive. Reconnect Google Drive to switch to per-file access and add files one at a time.":
        "Esta conexión ya abarca todo tu Google Drive. Vuelve a conectarlo para dar acceso archivo por archivo.",
    "Google Drive OAuth client is not configured.":
        "Falta configurar la conexión con Google Drive en este servidor.",
    "Google Drive access expired. Reconnect Google Drive.":
        "El acceso a Google Drive expiró. Vuelve a conectarlo.",
    "Google Drive access was revoked. Reconnect Google Drive.":
        "Se revocó el acceso a Google Drive. Vuelve a conectarlo.",
    "Google Drive access was rejected. Reconnect Google Drive.":
        "Google Drive rechazó el acceso. Vuelve a conectarlo.",
    "Google Drive read permission is missing. Reconnect Google Drive.":
        "Falta el permiso para leer Google Drive. Vuelve a conectarlo.",
    "A folder cannot be moved into itself.": "No se puede mover una carpeta dentro de sí misma.",
    "Choose an available Google Drive folder as the destination.":
        "Elige como destino una carpeta de Google Drive que esté disponible.",
    "Connect Google Drive first.": "Primero conecta Google Drive.",
    "Content replacement supports plain-text files and Google Docs only. Other file types must be edited in their own application.":
        "Solo se puede reemplazar el contenido de archivos de texto y de Documentos de Google. Los demás se editan en su propia aplicación.",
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
    "Google Drive read access and offline access are required. Please reconnect and grant access.":
        "Faltan los permisos para leer Google Drive y usarlo sin que estés presente. Vuelve a conectarlo y acéptalos.",
    "Google Drive took too long to respond. Please try again.":
        "Google Drive tardó demasiado en responder. Inténtalo de nuevo.",
    "Google Drive write access is unavailable. Reconnect in Settings → Connectors and allow the requested permissions.":
        "Falta el permiso para escribir en Google Drive. Vuelve a conectarlo en Ajustes → Conectores y acepta los permisos.",
    "Invalid Google Drive action details.":
        "Los datos de la acción de Google Drive no son válidos.",
    "No readable text was found in this Drive file. Scanned PDFs require OCR.":
        "Este archivo de Google Drive no tiene texto que se pueda leer. Los PDF escaneados necesitan un reconocimiento de texto (OCR).",
    "The Google Drive connection changed after this action was reviewed. Review a new action.":
        "La conexión con Google Drive cambió después de revisar esta acción. Pide la acción otra vez.",
    "The Google Drive connection changed. Review the action again.":
        "La conexión con Google Drive cambió. Revisa la acción de nuevo.",
    "The outcome is uncertain. Check Google Drive before trying again; Mike will not retry this action.":
        "No se sabe si la acción se hizo. Revisa Google Drive antes de intentarlo de nuevo: Mike no la repetirá.",
    "The outcome is uncertain. Check {service} before trying again; Mike will not retry it.":
        "No se sabe si la acción se hizo. Revisa {service} antes de intentarlo de nuevo: Mike no la repetirá.",
    "This Drive file could not be read within the processing limits. Open it in Google Drive.":
        "Este archivo superó los límites de lectura. Ábrelo en Google Drive.",
    "This Drive file exceeds this server's {max} MiB download limit. Open it in Google Drive.":
        "Este archivo supera el máximo de {max} MiB de este servidor. Ábrelo en Google Drive.",
    "This Drive file is in Trash. Restore it before changing it.":
        "Este archivo está en la papelera de Google Drive. Restáuralo antes de cambiarlo.",
    "This Drive file changed after it was reviewed. Read it again and review a new action.":
        "El archivo cambió después de revisar la acción. Léelo de nuevo y pide la acción otra vez.",
    "This Drive file or destination changed after it was reviewed. Read it again and review a new action.":
        "El archivo o su destino cambió después de revisar la acción. Léelo de nuevo y pide la acción otra vez.",
    "This Google Drive action requires approval in the assistant.":
        "Esta acción de Google Drive necesita tu aprobación en el asistente.",
    "This Google Drive file is unavailable or access is not permitted.":
        "Este archivo de Google Drive no está disponible o no tienes acceso.",
    "This Google Drive tool is turned off in Settings → Connectors.":
        "Esta herramienta de Google Drive está desactivada en Ajustes → Conectores.",
    "This connector is set to read-only in Settings → Connectors.":
        "Este conector está en solo lectura en Ajustes → Conectores.",
    "Google Drive returned a response that is too large. Please try a smaller request.":
        "Google Drive entregó una respuesta demasiado grande. Pide algo más acotado.",
    "Unknown Google Drive tool.": "Esa herramienta de Google Drive no existe.",
    "Authorization expired or was cancelled. Connect again.":
        "La autorización expiró o se canceló. Vuelve a conectar.",
    "Connect this Google service in Settings → Connectors first. Google sign-in does not connect it.":
        "Primero conecta este servicio de Google en Ajustes → Conectores. Iniciar sesión con Google no lo conecta.",
    "Connect {service} first.": "Primero conecta {service}.",
    "Could not verify the selected Google account. Connect again.":
        "No se pudo verificar la cuenta de Google elegida. Vuelve a conectar.",
    "Editing drafts with attachments is not supported. Edit this draft in Gmail.":
        "No se pueden editar aquí los borradores con archivos adjuntos. Edítalo en Gmail.",
    "Editing or deleting a recurring series is not supported. Choose a single occurrence.":
        "No se puede editar ni eliminar toda una serie de eventos. Elige uno solo.",
    "Editing reply drafts is not supported. Edit this draft in Gmail.":
        "No se pueden editar aquí los borradores de respuesta. Edítalo en Gmail.",
    "Event end must be later than start. All-day end dates are exclusive.":
        "El evento debe terminar después de empezar. Si es de día completo, la fecha de término es el día siguiente al último.",
    "Google OAuth is not configured.": "Falta configurar la conexión con Google en este servidor.",
    "Google access could not be refreshed. Reconnect this integration.":
        "No se pudo renovar el acceso a Google. Vuelve a conectar este servicio.",
    "Google authorization did not provide offline access. Reconnect.":
        "La autorización de Google no permite usarlo sin que estés presente. Vuelve a conectar.",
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
    "Invalid Google action.": "La acción de Google no es válida.",
    "Invalid Google tool arguments. Check required IDs, recipients, dates, and limits.":
        "Los datos de la acción de Google no son válidos. Revisa los identificadores, los destinatarios, las fechas y los límites.",
    "Invalid all-day date.": "La fecha del evento de día completo no es válida.",
    "Invalid event time zone.": "La zona horaria del evento no es válida.",
    "Provide at least one event field to change.":
        "Indica al menos un dato del evento para cambiar.",
    "Required Google permissions were not granted. Reconnect and grant the requested access.":
        "Faltan permisos de Google. Vuelve a conectar y acéptalos.",
    "Start and end must both be dates or both be timestamps.":
        "El inicio y el término deben ser los dos fechas o los dos horas.",
    "Supply both start and end when changing event time.":
        "Para cambiar la hora del evento, indica el inicio y el término.",
    "The Gmail draft changed since it was reviewed. Read it again and retry.":
        "El borrador de Gmail cambió después de revisarlo. Léelo de nuevo y vuelve a intentarlo.",
    "The Google connection changed after this action was reviewed. Ask again to review it on the current connection.":
        "La conexión con Google cambió después de revisar esta acción. Pídela otra vez para revisarla con la conexión actual.",
    "The Google connection changed. Review the action again.":
        "La conexión con Google cambió. Revisa la acción de nuevo.",
    "The Google result is too large. Narrow the search or request fewer results.":
        "El resultado de Google es demasiado grande. Acota la búsqueda o pide menos resultados.",
    "The connected sender address is not supported.":
        "No se puede enviar desde la dirección conectada.",
    "The event version is missing. Read the event again and retry.":
        "Falta la versión del evento. Léelo de nuevo y vuelve a intentarlo.",
    "This Google action requires approval in the assistant.":
        "Esta acción de Google necesita tu aprobación en el asistente.",
    "This Google tool is turned off in Settings → Connectors.":
        "Esta herramienta de Google está desactivada en Ajustes → Conectores.",
    "This action is too large to review in Mike. Use Google directly.":
        "Esta acción es demasiado grande para revisarla en Mike. Hazla en Google.",
    "Unknown Google action.": "Esa acción de Google no existe.",
    "Unknown Google read tool.": "Esa herramienta de Google no existe.",
    "Unknown Google tool.": "Esa herramienta de Google no existe.",
    "OAuth reconnect is required for this MCP server.":
        "Hay que volver a conectar este servidor MCP.",
    "OAuth token refresh failed. Please reconnect.":
        "No se pudo renovar el acceso. Vuelve a conectar.",
    "Destination resolves to a blocked network address.":
        "La dirección del servidor no está permitida.",
    "The server's address is not allowed.": "La dirección del servidor no está permitida.",
    "Reconnect this connector before reviewing its actions.":
        "Vuelve a conectar este conector antes de revisar sus acciones.",
    "This action is too large to review in Mike.":
        "Esta acción es demasiado grande para revisarla en Mike.",
    "This connector tool was changed, turned off, or removed after it was reviewed.":
        "La herramienta del conector cambió, se desactivó o se quitó después de revisarla.",
    "{service} is not offered on this Mike server.": "Este servidor de Mike no ofrece {service}.",
    "Mike closed before this response finished. You can continue the conversation.":
        "Mike se cerró antes de terminar esta respuesta. Puedes seguir la conversación.",
    "The model returned an empty response. Try again, or pick a different model.":
        "El modelo no respondió nada. Inténtalo de nuevo o elige otro modelo.",
    "The request timed out because it stopped responding. Please try again.":
        "La solicitud se detuvo porque dejó de avanzar. Inténtalo de nuevo.",
    "The request ran longer than the maximum allowed time and was stopped.":
        "La solicitud superó el tiempo máximo y se detuvo.",
    "The response could not be completed. Please try again.":
        "No se pudo completar la respuesta. Inténtalo de nuevo.",
    "{provider} stopped responding, so the request was ended. Please try again, or select another model.":
        "{provider} dejó de responder y la solicitud se detuvo. Inténtalo de nuevo o elige otro modelo.",
    "Your {provider} account is out of credits. Add credits to it, or change the key in Settings → API Keys.":
        "Tu cuenta de {provider} no tiene saldo. Cárgale saldo o cambia la clave en Ajustes → Claves de API.",
    "Your organization's {provider} account is out of credits. Ask an organization admin to add credits or change the key.":
        "La cuenta de {provider} de tu organización no tiene saldo. Pide a un administrador que cargue saldo o cambie la clave.",
    "The {provider} account this server uses is out of credits. Select another model, or contact support.":
        "La cuenta de {provider} de este servidor no tiene saldo. Elige otro modelo o contacta a soporte.",
    "The {provider} account is out of credits. Top up, or select another model.":
        "La cuenta de {provider} no tiene saldo. Cárgale saldo o elige otro modelo.",
    "{model} isn't available with the {provider} API key. Select another model.":
        "{model} no está disponible con la clave de API de {provider}. Elige otro modelo.",
    "The {provider} plan doesn't include {model}. Select another model, or upgrade the plan.":
        "El plan de {provider} no incluye {model}. Elige otro modelo o mejora el plan.",
    "{provider} rate limit or quota reached. Wait a moment and try again, or select another model.":
        "Se llegó al límite de uso de {provider}. Espera un momento e inténtalo de nuevo, o elige otro modelo.",
    "{provider} refused the request. Ask an administrator to check the account, or select another model.":
        "{provider} rechazó la solicitud. Pide a un administrador que revise la cuenta o elige otro modelo.",
    "{provider} refused the request: \"{reason}\" {remedy}":
        "{provider} rechazó la solicitud: «{reason}» {remedy}",
    "{provider} refused the request. {remedy}": "{provider} rechazó la solicitud. {remedy}",
    "Check your {provider} account settings and billing, or select another model.":
        "Revisa los ajustes y los pagos de tu cuenta de {provider}, o elige otro modelo.",
    "The response was generated but could not be saved.":
        "La respuesta está lista, pero no se pudo guardar.",
    "{provider} stream failed.": "Se cortó la respuesta de {provider}.",
    "This tool could not complete its request.": "Esta herramienta no pudo completar su solicitud.",
    "Document search is unavailable because the server's database needs an update. Please contact your administrator.":
        "La búsqueda en documentos no está disponible porque hay que actualizar la base de datos del servidor. Contacta a tu administrador.",
    "Document search needs a valid scope and a phrase of 2–500 characters, with a limit of 1–20 and a valid page offset.":
        "La búsqueda en documentos necesita un alcance válido y una frase de 2 a 500 caracteres.",
    "Document search took too long. Try a more specific phrase or a smaller search scope.":
        "La búsqueda en documentos tardó demasiado. Prueba con una frase más específica o en menos documentos.",
    "Document search is temporarily unavailable. Please try again shortly.":
        "La búsqueda en documentos no está disponible por ahora. Inténtalo de nuevo en unos minutos.",
    "Document search could not be completed. Try again.":
        "No se pudo completar la búsqueda en documentos. Inténtalo de nuevo.",
    "Web search is unavailable: the chosen search service has no API key set up.":
        "La búsqueda web no está disponible: falta la clave de API del servicio elegido.",
    "Web search is unavailable: the search service refused the request. Check its API key, plan and rate limit.":
        "La búsqueda web no está disponible: el servicio rechazó la solicitud. Revisa su clave de API, su plan y su límite de uso.",
    "Web search is unavailable for this model.":
        "La búsqueda web no está disponible con este modelo.",
    "This page could not be read.": "No se pudo leer esta página.",
    "The web search did not complete.": "La búsqueda web no terminó.",
    "Google Drive needs an OAuth client. Create one in Google Cloud Console (APIs & Services → Credentials → Create credentials → OAuth client ID → Web application) with authorized redirect URI {redirectUri}, enable the Google Drive API (drive.googleapis.com), then set GOOGLE_DRIVE_OAUTH_CLIENT_ID and GOOGLE_DRIVE_OAUTH_CLIENT_SECRET (or the GOOGLE_MCP_OAUTH_* equivalents) in backend/.env and restart. To let users add Drive files, also enable the Google Picker API and set GOOGLE_DRIVE_PICKER_API_KEY and GOOGLE_DRIVE_PICKER_APP_ID. The redirect URI is derived from API_PUBLIC_URL, so fix that first if it is not the address browsers use to reach Mike.":
        "Google Drive necesita un cliente OAuth. Crea uno en Google Cloud Console (APIs y servicios → Credenciales → Crear credenciales → ID de cliente de OAuth → Aplicación web) con el URI de redireccionamiento autorizado {redirectUri}, activa la API de Google Drive (drive.googleapis.com), define GOOGLE_DRIVE_OAUTH_CLIENT_ID y GOOGLE_DRIVE_OAUTH_CLIENT_SECRET (o sus equivalentes GOOGLE_MCP_OAUTH_*) en backend/.env y reinicia. Para que se puedan agregar archivos de Drive, activa también la API de Google Picker y define GOOGLE_DRIVE_PICKER_API_KEY y GOOGLE_DRIVE_PICKER_APP_ID. El URI de redireccionamiento sale de API_PUBLIC_URL: si no es la dirección con que los navegadores llegan a Mike, corrige eso primero.",
    "{name} needs an OAuth client. Create one in Google Cloud Console (APIs & Services → Credentials → Create credentials → OAuth client ID → Web application) with authorized redirect URI {redirectUri}, enable the {api}, then set GOOGLE_WORKSPACE_OAUTH_CLIENT_ID and GOOGLE_WORKSPACE_OAUTH_CLIENT_SECRET (or the Google Drive client variables) in backend/.env and restart. The redirect URI is derived from API_PUBLIC_URL, so fix that first if it is not the address browsers use to reach Mike.":
        "{name} necesita un cliente OAuth. Crea uno en Google Cloud Console (APIs y servicios → Credenciales → Crear credenciales → ID de cliente de OAuth → Aplicación web) con el URI de redireccionamiento autorizado {redirectUri}, activa la {api}, define GOOGLE_WORKSPACE_OAUTH_CLIENT_ID y GOOGLE_WORKSPACE_OAUTH_CLIENT_SECRET (o las variables del cliente de Google Drive) en backend/.env y reinicia. El URI de redireccionamiento sale de API_PUBLIC_URL: si no es la dirección con que los navegadores llegan a Mike, corrige eso primero.",
    "Google MCP requires administrator setup because Google does not support dynamic client registration.":
        "El MCP de Google necesita que un administrador lo configure, porque Google no admite el registro dinámico de clientes.",
    "Slack MCP requires administrator setup because Slack does not support dynamic client registration.":
        "El MCP de Slack necesita que un administrador lo configure, porque Slack no admite el registro dinámico de clientes.",
    "Google's MCP endpoints are versioned — check the server URL (for example the Drive MCP endpoint is https://drivemcp.googleapis.com/mcp/v1, not /mcp).":
        "Las direcciones MCP de Google llevan la versión. Revisa la dirección del servidor (por ejemplo, la de Drive es https://drivemcp.googleapis.com/mcp/v1, no /mcp).",
    "Slack's hosted MCP endpoint is https://mcp.slack.com/mcp — other slack.com URLs answer with redirects or HTML error pages.":
        "La dirección MCP de Slack es https://mcp.slack.com/mcp. Las otras direcciones de slack.com responden con redirecciones o páginas de error.",

    // Las herramientas de Google
    "{action} on {connector}": "{action} en {connector}",
    "Search files": "Buscar archivos",
    "Search your Google Drive by file name and text. With per-file access, Mike only sees the files it created and the ones you added.":
        "Busca en tu Google Drive por nombre y por texto. Con el acceso por archivo, Mike solo ve los archivos que creó y los que agregaste.",
    "Read file": "Leer archivo",
    "Read the text of a Google Drive file. Google Sheets includes only the first worksheet, and long texts are cut.":
        "Lee el texto de un archivo de Google Drive. De Google Sheets lee solo la primera hoja, y los textos largos se cortan.",
    "List recent files": "Ver archivos recientes",
    "List your most recently modified Google Drive files.":
        "Muestra los archivos de Google Drive que cambiaron hace poco.",
    "Create file": "Crear archivo",
    "Create a text file or a Google Doc from plain text, in My Drive or in the folder you choose.":
        "Crea un archivo de texto o un Google Doc a partir de texto sin formato, en Mi unidad o en la carpeta que elijas.",
    "Create folder": "Crear carpeta",
    "Create a folder in Google Drive, optionally inside a parent folder.":
        "Crea una carpeta en Google Drive, dentro de otra si se indica.",
    "Rename or describe file": "Cambiar nombre o descripción",
    "Rename a Google Drive file or folder and/or update its description. Does not change its contents or sharing permissions.":
        "Cambia el nombre o la descripción de un archivo o una carpeta de Google Drive. No cambia su contenido ni con quién se comparte.",
    "Replace file contents": "Reemplazar el contenido",
    "Replace ALL contents of a plain-text file or Google Doc. Google Doc formatting is replaced. Does not support PDF, Word, Sheets or Slides.":
        "Reemplaza TODO el contenido de un archivo de texto o de un Google Doc. El formato del Google Doc se reemplaza. No sirve para PDF, Word, Google Sheets ni Google Slides.",
    "Move file": "Mover archivo",
    "Move a file or folder into a destination folder, removing its current parent. May change inherited access; review the destination.":
        "Mueve un archivo o una carpeta a otra carpeta y lo saca de la actual. Puede cambiar quién tiene acceso: revisa la carpeta de destino.",
    "Copy file": "Copiar archivo",
    "Copy a Google Drive file with a new name, optionally into a destination folder. Does not copy folders.":
        "Copia un archivo de Google Drive con otro nombre, en otra carpeta si se indica. No copia carpetas.",
    "Move to Trash": "Mover a la papelera",
    "Move a Google Drive file or folder to Trash. A trashed folder affects its contents. This does not permanently delete it; Google may automatically delete trashed files after its retention period.":
        "Mueve un archivo o una carpeta de Google Drive a la papelera. Si es una carpeta, también afecta lo que contiene. No lo elimina para siempre, pero Google puede eliminarlo cuando venza el plazo de la papelera.",
    "Restore from Trash": "Restaurar de la papelera",
    "Restore a Google Drive file or folder from Trash.":
        "Saca un archivo o una carpeta de Google Drive de la papelera.",
    "Search email": "Buscar correos",
    "Search your email with Gmail's own search terms (from:, subject:, after:, etc.).":
        "Busca en tu correo con los términos de búsqueda de Gmail (from:, subject:, after:, etc.).",
    "Read email": "Leer correo",
    "Read message headers, body, and attachment metadata. Attachment bytes are not included. Text can be truncated.":
        "Lee los datos y el texto de un correo, y los nombres de sus adjuntos. No abre los adjuntos. El texto puede quedar cortado.",
    "Read email thread": "Leer conversación",
    "Read up to 20 messages of an email thread. Long texts are cut.":
        "Lee hasta 20 correos de una conversación. Los textos largos se cortan.",
    "List labels": "Ver etiquetas",
    "List your mailbox labels.": "Muestra las etiquetas de tu correo.",
    "List drafts": "Ver borradores",
    "List your drafts, optionally with a Gmail search.":
        "Muestra tus borradores, todos o los de una búsqueda de Gmail.",
    "Read draft": "Leer borrador",
    "Read an existing draft.": "Lee un borrador que ya existe.",
    "Send email": "Enviar correo",
    "Send a new plain-text email. No attachments.":
        "Envía un correo nuevo de texto sin formato. Sin adjuntos.",
    "Save draft": "Guardar borrador",
    "Create a plain-text draft or replace an existing draft without attachments.":
        "Crea un borrador de texto sin formato o reemplaza uno que ya existe y no tiene adjuntos.",
    "Delete draft": "Eliminar borrador",
    "Delete a draft.": "Elimina un borrador.",
    "List calendars": "Ver calendarios",
    "List accessible calendars and their access roles.":
        "Muestra los calendarios a los que tienes acceso y qué puedes hacer en cada uno.",
    "List events": "Ver eventos",
    "Search the events of one calendar between two dates. Recurring events are shown one by one.":
        "Busca los eventos de un calendario entre dos fechas. Los que se repiten aparecen uno por uno.",
    "Read event": "Leer evento",
    "Read one event, including its attendees.": "Lee un evento, con sus invitados.",
    "Create event": "Crear evento",
    "Create a single event. Google notifies attendees.":
        "Crea un solo evento. Google avisa a los invitados.",
    "Update event": "Cambiar evento",
    "Edit one event or occurrence, not an entire recurring series. New attendees replace all the previous ones. Google notifies attendees.":
        "Cambia un evento o una de sus repeticiones, no toda la serie. Los invitados nuevos reemplazan a todos los anteriores. Google avisa a los invitados.",
    "Delete event": "Eliminar evento",
    "Delete one event or occurrence, not an entire recurring series. Google sends cancellation notifications to attendees.":
        "Elimina un evento o una de sus repeticiones, no toda la serie. Google avisa de la cancelación a los invitados.",
    // Compact elapsed time (lib/formatElapsedTime)
    now: "ahora",
    "{count}m": "{count} min",
    "{count}h": "{count} h",
    "{count}d": "{count} d",

    // Names of downloaded files
    "organization-audit.csv": "actividad-de-la-organizacion.csv",
    "my-activity.csv": "mi-actividad.csv",
    "documents.zip": "documentos.zip",
    "mike-account-export.json": "mike-cuenta.json",
    "mike-chat-export.json": "mike-chats.json",
    "mike-tabular-reviews-export.json": "mike-revisiones-tabulares.json",
    "mike-memory-export.zip": "mike-memoria.zip",

    // Stored names nobody chose (lib/storedNames)
    Untitled: "Sin título",

    // Found by the test that looks for untranslated texts (UI-ES-L1)
    folder: "carpeta",
    file: "archivo",

    // Copies of an email, and an image that could not be drawn
    Cc: "Cc",
    Bcc: "Cco",
    "That image could not be prepared.": "No se pudo preparar esa imagen.",
};
