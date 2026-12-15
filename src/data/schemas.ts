import { z } from 'zod';

export const CodexEntrySchema = z.object({
  id: z.string().min(1),
  term: z.string().min(1),
  short: z.string().min(1),
  inGame: z.string().min(1).optional(),
  source: z.string().min(1),
  category: z.enum(['quocTe', 'hienPhap', 'chinhTri', 'kinhTe', 'hanhChinh']),
});

export const CodexListSchema = z.array(CodexEntrySchema).min(45);

const MinistryIdSchema = z.enum(['finance', 'interior', 'defense', 'justice', 'foreign']);
const FactionIdSchema = z.enum([
  'military',
  'bureaucracy',
  'oligarchs',
  'labor',
  'middleClass',
  'international',
]);
const PopGroupIdSchema = z.enum(['citizens', 'foreigners', 'stateless']);
const FlagValueSchema = z.union([z.boolean(), z.number(), z.string()]);

export const ConditionSchema: z.ZodTypeAny = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('stat'),
    path: z.string().min(1),
    op: z.enum(['<', '<=', '>', '>=']),
    value: z.number(),
  }),
  z.object({
    kind: z.literal('setup'),
    field: z.string().min(1),
    in: z.array(z.string()),
  }),
  z.object({
    kind: z.literal('flag'),
    flag: z.string().min(1),
    equals: FlagValueSchema,
  }),
  z.object({
    kind: z.literal('policy'),
    policyId: z.string().min(1),
    enacted: z.boolean(),
  }),
  z.object({
    kind: z.literal('faction'),
    id: FactionIdSchema,
    field: z.enum(['approval', 'power']),
    op: z.enum(['<', '>']),
    value: z.number(),
  }),
  z.object({
    kind: z.literal('recognition'),
    atLeast: z.enum(['unrecognized', 'adHoc', 'deFacto', 'deJure']),
  }),
  z.object({
    kind: z.literal('minYear'),
    value: z.number(),
  }),
  z.object({
    kind: z.literal('budget'),
    ministry: MinistryIdSchema,
    op: z.enum(['<', '>']),
    value: z.number(),
  }),
  z.object({
    kind: z.literal('capability'),
    cap: z.string().min(1),
  }),
  z.object({
    kind: z.literal('mediaModel'),
    in: z.array(z.string()),
  }),
  z.object({
    kind: z.literal('region'),
    anyIdentityDiscontentAbove: z.number(),
  }),
  z.object({
    kind: z.literal('worldOrder'),
    in: z.array(z.enum(['rulesBased', 'coldWar', 'anarchy'])),
  }),
  z.object({ kind: z.literal('doctrine'), in: z.array(z.string().min(1)) }),
  z.object({
    kind: z.literal('infra'),
    model: z.enum(['public', 'bot', 'bt', 'boo']).optional(),
    stage: z.enum(['building', 'operating', 'transferred', 'privateOwned']).optional(),
  }),
]);

export const EffectSchema: z.ZodTypeAny = z.lazy(() =>
  z.discriminatedUnion('kind', [
    z.object({
      kind: z.literal('stat'),
      path: z.string().min(1),
      delta: z.number(),
    }),
    z.object({
      kind: z.literal('cyberImpact'),
      path: z.string().min(1),
      delta: z.number(),
    }),
    z.object({
      kind: z.literal('treasury'),
      pctAnnualRevenue: z.number(),
    }),
    z.object({
      kind: z.literal('gdpGrowth'),
      delta: z.number(),
    }),
    z.object({
      kind: z.literal('debt'),
      pctGdp: z.number(),
    }),
    z.object({
      kind: z.literal('faction'),
      id: FactionIdSchema,
      approval: z.number().optional(),
      power: z.number().optional(),
    }),
    z.object({
      kind: z.literal('popGroup'),
      id: PopGroupIdSchema,
      satisfaction: z.number().optional(),
      sizePct: z.number().optional(),
    }),
    z.object({
      kind: z.literal('region'),
      target: z.string().min(1),
      control: z.number().optional(),
      discontent: z.number().optional(),
      autonomy: z.enum(['none', 'devolved', 'autonomous']).optional(),
    }),
    z.object({
      kind: z.literal('relation'),
      nation: z.string().min(1),
      delta: z.number(),
      recognition: z.enum(['unrecognized', 'adHoc', 'deFacto', 'deJure']).optional(),
    }),
    z.object({
      kind: z.literal('flag'),
      flag: z.string().min(1),
      value: FlagValueSchema,
      turns: z.number().optional(),
    }),
    z.object({
      kind: z.literal('timed'),
      turns: z.number().int().positive(),
      effects: z.array(EffectSchema),
    }),
    z.object({
      kind: z.literal('sanction'),
      from: z.string().min(1),
      type: z.enum(['targeted', 'economic', 'technology', 'swiftCutoff']),
      turns: z.number().nullable(),
    }),
    z.object({
      kind: z.literal('startCrisis'),
      crisisId: z.string().min(1),
    }),
    z.object({
      kind: z.literal('queueEvent'),
      eventId: z.string().min(1),
      delay: z.number(),
    }),
    z.object({ kind: z.literal('startRegimeTransition'), direction: z.enum(['backsliding', 'democratization']) }),
    z.object({
      kind: z.literal('gameOver'),
      reason: z.string().min(1),
    }),
    z.object({
      kind: z.literal('setWorldOrder'),
      worldOrder: z.enum(['rulesBased', 'coldWar', 'anarchy']),
      tensionDelta: z.number().optional(),
    }),
    z.object({ kind: z.literal('transitionRisk'), delta: z.number() }),
  ]),
);

export const PolicyNodeSchema = z.object({
  id: z.string().min(1),
  ministry: MinistryIdSchema,
  branch: z.union([z.literal(1), z.literal(2)]),
  tier: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  name: z.string().min(1),
  description: z.string().min(1),
  pcCost: z.number().nonnegative(),
  budgetCost: z.number().nonnegative(),
  upkeep: z.number().nonnegative(),
  baseLag: z.number().int().positive(),
  sensitive: z.boolean(),
  constitutional: z.boolean(),
  requires: z.array(z.string()),
  excludes: z.array(z.string()),
  minFunding: z.number().nonnegative(),
  effects: z.array(EffectSchema),
  ongoing: z.array(EffectSchema),
  factionReactions: z.record(FactionIdSchema, z.number()).default({}),
  newbornOnly: z.boolean().optional(),
});

export const PolicyListSchema = z.array(PolicyNodeSchema).length(30);

export const EventOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  tag: z.enum(['lawful', 'hardline', 'pragmatic', 'concession']),
  description: z.string().min(1),
  requires: z.array(ConditionSchema).optional(),
  cost: z
    .object({
      politicalCapital: z.number().optional(),
      pctAnnualRevenue: z.number().optional(),
    })
    .optional(),
  effects: z.array(EffectSchema),
  setupModifiers: z
    .array(
      z.object({
        when: z.array(ConditionSchema),
        effects: z.array(EffectSchema),
        note: z.string().min(1),
      }),
    )
    .optional(),
  chance: z
    .object({
      p: z.number().min(0).max(1),
      scaledBy: z.string().optional(),
      success: z.array(EffectSchema),
      failure: z.array(EffectSchema),
    })
    .optional(),
  stamp: z.enum(['ĐÃ PHÊ DUYỆT', 'PHỦ QUYẾT', 'VI HIẾN', 'TỐI MẬT', 'KHẨN']),
});

export const EventCardSchema = z.object({
  id: z.string().min(1),
  deck: z.enum(['conflictMemo', 'dilemma', 'crisis', 'diplomacy', 'newborn', 'exile', 'multipolar', 'constitutional', 'aiDigitalEra', 'doctrine', 'summitDiplomacy']),
  title: z.string().min(1),
  dossierPrefix: z.string().min(1),
  body: z.string().min(1),
  conditions: z.array(ConditionSchema),
  weight: z.number().positive(),
  cooldown: z.number().int().nonnegative(),
  once: z.boolean(),
  systemNotes: z
    .array(
      z.object({
        when: z.array(ConditionSchema),
        text: z.string().min(1),
      }),
    )
    .optional(),
  options: z.array(EventOptionSchema).min(2),
});

export const ConflictMemoListSchema = z.array(EventCardSchema).min(6);
export const DilemmaListSchema = z.array(EventCardSchema).min(20);
export const CrisisListSchema = z.array(EventCardSchema).length(5);
export const DiplomacyEventListSchema = z.array(EventCardSchema).min(6);
export const NewbornEventListSchema = z.array(EventCardSchema).min(8);
export const Phase6EventListSchema = z.array(EventCardSchema).min(9);
export const CabinetEventListSchema = z.array(EventCardSchema).min(6);
export const ExileEventListSchema = z.array(EventCardSchema).min(8);
export const MultipolarEventListSchema = z.array(EventCardSchema).min(4);
export const HybridGeopoliticsEventListSchema = z.array(EventCardSchema).length(8);
export const EconomicMiraclesTrapsEventListSchema = z.array(EventCardSchema).length(12);
export const ConstitutionalCrisisPackSchema = z.array(EventCardSchema).length(8);
export const UrbanHousingWelfarePackSchema = z.array(EventCardSchema).length(8);
export const ShadowStateCapturePackSchema = z.array(EventCardSchema).length(6);
export const AiDigitalEraPackSchema = z.array(EventCardSchema).length(6);
export const DoctrineEventListSchema = z.array(EventCardSchema).length(6);
export const SummitDiplomacyEventListSchema = z.array(EventCardSchema).length(6);
export const SocietyCulturePackSchema = z.array(EventCardSchema).length(25);
export const DisasterEnvAgriPackSchema = z.array(EventCardSchema).length(25);
export const PoliticsScandalPackSchema = z.array(EventCardSchema).length(25);
export const BorderGlobalLifePackSchema = z.array(EventCardSchema).length(25);
export const PppInfraEventListSchema = z.array(EventCardSchema).length(4);

export const HeadlineTemplateSchema = z.object({
  id: z.string().min(1),
  category: z.string().min(1),
  tone: z.enum(['praise', 'neutral', 'critical']),
  text: z.string().min(1),
});

export const HeadlinesDataSchema = z.object({
  outlets: z.object({
    free: z.array(z.string().min(1)).min(1),
    stateCensorship: z.array(z.string().min(1)).min(1),
    oligarchic: z.array(z.string().min(1)).min(1),
    socialMediaWar: z.array(z.string().min(1)).min(1),
  }),
  templates: z.array(HeadlineTemplateSchema).min(12),
});

export type HeadlinesData = z.infer<typeof HeadlinesDataSchema>;
