// The shell's own words: its menus, its three pages and what it says while the
// local workspace starts. The English text is the key, as in the web app
// (docs/interface-language.md); i18n.test.js fails on a text without an entry.
//
// Loaded by the main process with require, and by the pages with a script tag,
// which translates them before their own script runs. The language is
// UI_LANGUAGE of the shell's environment, which the backend of the local
// workspace also reads: "es" unless it says "en".
(function () {
  const ES = {
    // Menus
    "About {app}": "Acerca de {app}",
    "Settings…": "Ajustes…",
    "Files and Startup…": "Archivos e inicio…",
    "Change Server…": "Cambiar de servidor…",
    "Services": "Servicios",
    "Hide {app}": "Ocultar {app}",
    "Hide Others": "Ocultar los demás",
    "Show All": "Mostrar todo",
    "Quit {app}": "Salir de {app}",
    "File": "Archivo",
    "New Chat": "Nuevo chat",
    "Assistant": "Asistente",
    "Projects": "Proyectos",
    "Library": "Biblioteca",
    "Tabular Review": "Revisión tabular",
    "Workflows": "Flujos de trabajo",
    "History": "Historial",
    "Close Window": "Cerrar ventana",
    "Edit": "Edición",
    "Undo": "Deshacer",
    "Redo": "Rehacer",
    "Cut": "Cortar",
    "Copy": "Copiar",
    "Paste": "Pegar",
    "Paste and Match Style": "Pegar con el mismo estilo",
    "Delete": "Eliminar",
    "Select All": "Seleccionar todo",
    "Substitutions": "Sustituciones",
    "Show Substitutions": "Mostrar sustituciones",
    "Smart Quotes": "Comillas inteligentes",
    "Smart Dashes": "Guiones inteligentes",
    "Text Replacement": "Reemplazo de texto",
    "Speech": "Voz",
    "Start Speaking": "Empezar a hablar",
    "Stop Speaking": "Dejar de hablar",
    "View": "Visualización",
    "Home": "Inicio",
    "Back": "Atrás",
    "Forward": "Adelante",
    "Reload": "Recargar",
    "Force Reload": "Recargar sin caché",
    "Actual Size": "Tamaño real",
    "Zoom In": "Acercar",
    "Zoom Out": "Alejar",
    "Toggle Full Screen": "Pantalla completa",
    "Toggle Developer Tools": "Herramientas para desarrolladores",
    "Window": "Ventana",
    "Minimize": "Minimizar",
    "Zoom": "Ampliar",
    "Bring All to Front": "Traer todo al frente",
    "Help": "Ayuda",
    "Mike on GitHub": "Mike en GitHub",
    "Add to Dictionary": "Agregar al diccionario",
    "Open Link in Browser": "Abrir el enlace en el navegador",
    "Copy Link": "Copiar el enlace",

    // The connection page
    "Connect to a Mike server": "Conéctate a un servidor de Mike",
    "Enter the address of a Mike server that you or your firm runs.":
      "Escribe la dirección de un servidor de Mike tuyo o de tu estudio.",
    "Server URL": "Dirección del servidor",
    "Retry": "Reintentar",
    "Save & Connect": "Guardar y conectar",
    "or": "o",
    "Run everything on this Mac instead — your documents and data never leave this computer. No account on any server; password reset by email is unavailable in this mode.":
      "También puedes usar todo en este Mac: tus documentos y datos nunca salen de este computador. No necesitas una cuenta en ningún servidor, pero así no se puede restablecer la contraseña por correo.",
    "Run locally on this Mac": "Usar Mike en este Mac",
    "Starting local mode…": "Iniciando Mike en este Mac…",
    "Connecting…": "Conectando…",
    "Still unreachable.": "Todavía no hay conexión con el servidor.",
    "Enter the HTTP or HTTPS address of a self-hosted Mike server.":
      "Escribe la dirección HTTP o HTTPS de un servidor de Mike propio.",
    "The server could not be reached.": "No se pudo conectar con el servidor.",
    "The local workspace could not start. See the local service logs for details.":
      "No se pudo iniciar Mike en este equipo. Revisa los registros de los servicios locales.",

    // The set-up page
    "Set up Mike on this Mac": "Configura Mike en este Mac",
    "Mike on this Mac": "Mike en este Mac",
    "Your files": "Tus archivos",
    "Mike keeps your workspace in this folder. It holds the database, the documents you add and the logs.":
      "Mike guarda tu espacio de trabajo en esta carpeta: la base de datos, los documentos que agregas y los registros.",
    "Show in Finder": "Mostrar en el Finder",
    "Documents you add are copied into this folder. They stay on this computer.":
      "Los documentos que agregas se copian a esta carpeta. No salen de este computador.",
    "Saved files": "Archivos guardados",
    "Files you download from Mike are saved in this folder.":
      "Los archivos que descargas de Mike se guardan en esta carpeta.",
    "Choose folder…": "Elegir carpeta…",
    "Mike cannot save files to this folder, so it asks where to save each download. Choose another folder.":
      "Mike no puede guardar archivos en esta carpeta, así que pregunta dónde guardar cada descarga. Elige otra carpeta.",
    "Starting Mike": "Inicio de Mike",
    "Open Mike when you log in": "Abrir Mike al iniciar sesión",
    "Your workspace starts with your Mac, so it is ready when you need it.":
      "Tu espacio de trabajo se inicia con el Mac, así que está listo cuando lo necesitas.",
    "macOS needs your approval. Open System Settings, choose General, then Login Items, and allow Mike.":
      "macOS necesita tu autorización. Abre Ajustes del Sistema, elige General, después Ítems de inicio, y permite Mike.",
    "macOS did not change this setting.": "macOS no cambió este ajuste.",
    "Done": "Listo",
    "Continue": "Continuar",
    "Choose where Mike saves files": "Elige dónde guarda Mike los archivos",
    "Choose": "Elegir",

    // Starting the local workspace
    "Starting Mike on this Mac": "Iniciando Mike en este Mac",
    "Warming up…": "Preparando todo…",
    "Creating local database (first run)…": "Creando la base de datos local (solo la primera vez)…",
    "Starting database…": "Iniciando la base de datos…",
    "Starting auth…": "Iniciando el acceso…",
    "Setting up the product schema…": "Preparando la base de datos…",
    "Applying update {name}…": "Aplicando la actualización {name}…",
    "Preparing local workflows…": "Preparando los flujos de trabajo…",
    "Starting data API…": "Iniciando el servicio de datos…",
    "Starting Mike services…": "Iniciando los servicios de Mike…",
    "Ready": "Todo listo",
  };

  const inBrowser = typeof window !== "undefined";
  const language = inBrowser
    ? (window.mikeDesktop?.language ?? "es")
    : process.env.UI_LANGUAGE?.trim().toLowerCase() === "en" ? "en" : "es";

  /** `text` in the shell's language, with each `{name}` filled from `values`. */
  function t(text, values = {}) {
    const words = language === "en" ? text : (ES[text] ?? text);
    return words.replace(/\{(\w+)\}/g, (whole, name) => (name in values ? String(values[name]) : whole));
  }

  if (!inBrowser) {
    module.exports = { ES, language, t };
    return;
  }

  // The page's own markup is written in English: replace each text in place.
  document.documentElement.lang = language;
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const node = texts.currentNode;
    if (node.parentElement.closest("script, style")) continue;
    const text = node.data.replace(/\s+/g, " ").trim();
    if (text) node.data = node.data.replace(/\S[\s\S]*\S|\S/, () => t(text));
  }
  window.t = t;
})();
