import codexRaw from './codex.json';
import policiesRaw from './policies.json';
import conflictMemosRaw from './events/conflictMemos.json';
import warfareOccupationRaw from './events/warfareOccupation.json';
import dilemmasRaw from './events/dilemmas.json';
import crisesRaw from './events/crises.json';
import diplomacyEventsRaw from './events/diplomacy.json';
import newbornEventsRaw from './events/newborn.json';
import phase6EventsRaw from './events/industrialDemographicsResources.json';
import cabinetEventsRaw from './events/cabinetEvents.json';
import exileEventsRaw from './events/exileEvents.json';
import multipolarEventsRaw from './events/multipolarEvents.json';
import economicMiraclesTrapsRaw from './events/economicMiraclesTraps.json';
import constitutionalCrisesRaw from './events/constitutionalCrises.json';
import hybridGeopoliticsRaw from './events/hybridGeopolitics.json';
import urbanHousingWelfareRaw from './events/urbanHousingWelfare.json';
import shadowStateCaptureRaw from './events/shadowStateCapture.json';
import aiDigitalEraRaw from './events/aiDigitalEra.json';
import doctrineEventsRaw from './events/doctrineEvents.json';
import summitDiplomacyRaw from './events/summitDiplomacy.json';
import societyCultureRaw from './events/societyCulturePack.json';
import disasterEnvAgriRaw from './events/disasterEnvAgriPack.json';
import politicsScandalRaw from './events/politicsScandalPack.json';
import borderGlobalLifeRaw from './events/borderGlobalLifePack.json';
import pppInfraEventsRaw from './events/pppInfraEvents.json';
import headlinesRaw from './headlines.json';
import {
  CabinetEventListSchema,
  CodexListSchema,
  ConflictMemoListSchema,
  CrisisListSchema,
  DilemmaListSchema,
  DiplomacyEventListSchema,
  ExileEventListSchema,
  EconomicMiraclesTrapsEventListSchema,
  ConstitutionalCrisisPackSchema,
  HeadlinesDataSchema,
  HybridGeopoliticsEventListSchema,
  UrbanHousingWelfarePackSchema,
  ShadowStateCapturePackSchema,
  AiDigitalEraPackSchema,
  DoctrineEventListSchema,
  SummitDiplomacyEventListSchema,
  SocietyCulturePackSchema,
  DisasterEnvAgriPackSchema,
  PoliticsScandalPackSchema,
  BorderGlobalLifePackSchema,
  PppInfraEventListSchema,
  MultipolarEventListSchema,
  NewbornEventListSchema,
  Phase6EventListSchema,
  PolicyListSchema,
  type HeadlinesData,
} from './schemas';
import type { CodexEntry, EventCard, PolicyNode } from '@/types';

export * from './balance';
export * from './institutions/stateStructures';
export * from './institutions/regimes';
export * from './institutions/electoralSystems';
export * from './institutions/constitutionalReview';
export * from './institutions/legalSystems';
export * from './institutions/gameModes';
export * from './presets';
export * from './scenarios';
export * from './regions';
export * from './factions';
export * from './ministries';
export * from './ministers';
export * from './legacyArchetypes';
export * from './asymmetricScenarios';
export * from './parties';
export * from './nations';
export * from './organizations';
export * from './foreignDoctrines';
export * from './advisors';
export * from './treaties';
export * from './infrastructure';
export * from './changelog';
export * from './schemas';

export const CODEX_LIST: CodexEntry[] = CodexListSchema.parse(codexRaw);

export const CODEX_MAP: Record<string, CodexEntry> = Object.fromEntries(
  CODEX_LIST.map((entry) => [entry.id, entry]),
);

export const POLICIES: PolicyNode[] = PolicyListSchema.parse(policiesRaw) as PolicyNode[];

export const POLICY_MAP: Record<string, PolicyNode> = Object.fromEntries(
  POLICIES.map((p) => [p.id, p]),
);

export const CONFLICT_MEMOS: EventCard[] = ConflictMemoListSchema.parse(
  conflictMemosRaw,
) as EventCard[];

export const WARFARE_OCCUPATION_EVENTS: EventCard[] = ConflictMemoListSchema.parse(
  warfareOccupationRaw,
) as EventCard[];

export const DILEMMAS: EventCard[] = DilemmaListSchema.parse(dilemmasRaw) as EventCard[];

export const CRISES: EventCard[] = CrisisListSchema.parse(crisesRaw) as EventCard[];

export const DIPLOMACY_EVENTS: EventCard[] = DiplomacyEventListSchema.parse(
  diplomacyEventsRaw,
) as EventCard[];

export const NEWBORN_EVENTS: EventCard[] = NewbornEventListSchema.parse(
  newbornEventsRaw,
) as EventCard[];

export const PHASE6_EVENTS: EventCard[] = Phase6EventListSchema.parse(
  phase6EventsRaw,
) as EventCard[];

export const CABINET_EVENTS: EventCard[] = CabinetEventListSchema.parse(
  cabinetEventsRaw,
) as EventCard[];

export const EXILE_EVENTS: EventCard[] = ExileEventListSchema.parse(
  exileEventsRaw,
) as EventCard[];

export const MULTIPOLAR_EVENTS: EventCard[] = MultipolarEventListSchema.parse(
  multipolarEventsRaw,
) as EventCard[];

export const ECONOMIC_MIRACLES_TRAPS_EVENTS: EventCard[] = EconomicMiraclesTrapsEventListSchema.parse(
  economicMiraclesTrapsRaw,
) as EventCard[];

export const CONSTITUTIONAL_CRISIS_EVENTS: EventCard[] = ConstitutionalCrisisPackSchema.parse(
  constitutionalCrisesRaw,
) as EventCard[];

export const HYBRID_GEOPOLITICS_EVENTS: EventCard[] = HybridGeopoliticsEventListSchema.parse(
  hybridGeopoliticsRaw,
) as EventCard[];

export const URBAN_HOUSING_WELFARE_EVENTS: EventCard[] = UrbanHousingWelfarePackSchema.parse(
  urbanHousingWelfareRaw,
) as EventCard[];

export const SHADOW_STATE_CAPTURE_EVENTS: EventCard[] = ShadowStateCapturePackSchema.parse(
  shadowStateCaptureRaw,
) as EventCard[];

export const AI_DIGITAL_ERA_EVENTS: EventCard[] = AiDigitalEraPackSchema.parse(
  aiDigitalEraRaw,
) as EventCard[];

export const DOCTRINE_EVENTS: EventCard[] = DoctrineEventListSchema.parse(doctrineEventsRaw) as EventCard[];
export const SUMMIT_DIPLOMACY_EVENTS: EventCard[] = SummitDiplomacyEventListSchema.parse(summitDiplomacyRaw) as EventCard[];
export const SOCIETY_CULTURE_EVENTS: EventCard[] = SocietyCulturePackSchema.parse(societyCultureRaw) as EventCard[];
export const DISASTER_ENV_AGRI_EVENTS: EventCard[] = DisasterEnvAgriPackSchema.parse(disasterEnvAgriRaw) as EventCard[];
export const POLITICS_SCANDAL_EVENTS: EventCard[] = PoliticsScandalPackSchema.parse(politicsScandalRaw) as EventCard[];
export const BORDER_GLOBAL_LIFE_EVENTS: EventCard[] = BorderGlobalLifePackSchema.parse(borderGlobalLifeRaw) as EventCard[];
export const PPP_INFRA_EVENTS: EventCard[] = PppInfraEventListSchema.parse(pppInfraEventsRaw) as EventCard[];

export const ALL_EVENTS: EventCard[] = [
  ...CONFLICT_MEMOS,
  ...WARFARE_OCCUPATION_EVENTS,
  ...DILEMMAS,
  ...CRISES,
  ...DIPLOMACY_EVENTS,
  ...NEWBORN_EVENTS,
  ...PHASE6_EVENTS,
  ...CABINET_EVENTS,
  ...EXILE_EVENTS,
  ...MULTIPOLAR_EVENTS,
  ...ECONOMIC_MIRACLES_TRAPS_EVENTS,
  ...CONSTITUTIONAL_CRISIS_EVENTS,
  ...HYBRID_GEOPOLITICS_EVENTS,
  ...URBAN_HOUSING_WELFARE_EVENTS,
  ...SHADOW_STATE_CAPTURE_EVENTS,
  ...AI_DIGITAL_ERA_EVENTS,
  ...DOCTRINE_EVENTS,
  ...SUMMIT_DIPLOMACY_EVENTS,
  ...SOCIETY_CULTURE_EVENTS,
  ...DISASTER_ENV_AGRI_EVENTS,
  ...POLITICS_SCANDAL_EVENTS,
  ...BORDER_GLOBAL_LIFE_EVENTS,
  ...PPP_INFRA_EVENTS,
];

export const EVENT_MAP: Record<string, EventCard> = Object.fromEntries(
  ALL_EVENTS.map((e) => [e.id, e]),
);

export const CONFLICT_MEMO_MAP: Record<string, EventCard> = Object.fromEntries(
  CONFLICT_MEMOS.map((m) => [m.id, m]),
);

export const HEADLINES_DATA: HeadlinesData = HeadlinesDataSchema.parse(headlinesRaw);
