// Chilean legal sources: legislation from the Biblioteca del Congreso Nacional
// (search through its open data, text through Ley Chile) and decisions of the
// Tribunal Constitucional. Public sources only: none needs a key, and sources
// whose terms forbid automated access (the Poder Judicial's search, which bans
// crawler addresses, and the Contraloría, whose robots.txt disallows every
// path) are deliberately absent. See docs/chile-legal-research.md.

export {
  ChileLegalSourceError,
  type ChileLegalFailure,
  type ChileLegalFetch,
  type ChileLegalSourceName,
} from "./http";
export {
  CHILE_NORM_TYPES,
  WELL_KNOWN_CHILEAN_NORMS,
  getChileanNormSummary,
  leychileUrl,
  searchChileanNorms,
  wellKnownNormsFor,
  type ChileNormSummary,
  type ChileNormType,
} from "./bcn";
export {
  fetchChileanNormText,
  findArticle,
  leychileXmlUrl,
  normPlainText,
  parseLeyChileXml,
  type ChileNormPart,
  type ChileNormText,
} from "./leychile";
export {
  TC_SEARCH_PAGE,
  fetchTcDecision,
  searchTcDecisions,
  tcRolNumber,
  type TcDecision,
  type TcDecisionHit,
  type TcSearchResult,
} from "./tc";
export {
  CHILE_NORM_ID_PREFIX,
  CHILE_TC_ID_PREFIX,
  chileArticleIdKey,
  chileNormDocumentId,
  chileNormSource,
  chileTcDocumentId,
  chileTcSource,
  fetchChileSource,
  fetchChileanNorm,
  isChileSourceDocumentId,
  parseChileSourceId,
  type ChileSourceId,
} from "./documents";
