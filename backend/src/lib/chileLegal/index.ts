// Chilean legal sources: legislation from the Biblioteca del Congreso Nacional
// (search through its open data, text through Ley Chile) and decisions of the
// Tribunal Constitucional, the Tribunales Tributarios y Aduaneros and the
// Tribunales Ambientales. Public sources only: none needs a key, and sources
// whose terms forbid automated access (the Poder Judicial's search, which bans
// crawler addresses, and the Contraloría, whose robots.txt disallows every
// path) are deliberately absent. See docs/chile-legal-research.md.

export {
  ChileLegalSourceError,
  guardedChileFetch,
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
  citedArticle,
  findArticle,
  leychileXmlUrl,
  normPlainText,
  parseLeyChileXml,
  repealedArticles,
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
  TTA_API_BASE,
  fetchTtaDecision,
  searchTtaDecisions,
  ttaRit,
  type TtaDecision,
  type TtaDecisionHit,
  type TtaSearchResult,
} from "./tta";
export {
  ENVIRONMENTAL_COURTS,
  environmentalDecisionId,
  fetchEnvironmentalDecision,
  searchEnvironmentalDecisions,
  type EnvironmentalCourt,
  type EnvironmentalDecision,
  type EnvironmentalDecisionHit,
  type EnvironmentalSearchResult,
} from "./ambiental";
export {
  CHILE_SOURCE_SHAPES,
  chileCanaryFails,
  chileCanaryOutcome,
  chileErrorBody,
  missingChileSourceFields,
  type ChileCanaryOutcome,
  type ChileShapeKind,
} from "./shape";
export { clearDecisionPdfCache, type DecisionPdfOptions, type DecisionPdfReader } from "./decisionPdf";
export {
  CHILE_ENVIRONMENTAL_ID_PREFIX,
  CHILE_NORM_ID_PREFIX,
  CHILE_TC_ID_PREFIX,
  CHILE_TTA_ID_PREFIX,
  chileArticleIdKey,
  chileArticleLabel,
  chileEnvironmentalDocumentId,
  chileEnvironmentalSource,
  chileNormDocumentId,
  chileNormSource,
  chileTcDocumentId,
  chileTcSource,
  chileTtaDocumentId,
  chileTtaSource,
  fetchChileSource,
  fetchChileanNorm,
  isAmbiguousArticle,
  isChileSourceDocumentId,
  parseChileSourceId,
  type ChileSourceId,
} from "./documents";
export {
  CANARY_DEFAULT_FETCH,
  runChileCanaryCheck,
  type ChileCanaryCheck,
  type ChileCanaryResult,
} from "./canary";
