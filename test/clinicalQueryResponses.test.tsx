import { readFileSync } from 'node:fs';
import { populateQuestionnaire } from '@aehrc/sdc-populate';
import type {
  Encounter,
  FhirResource,
  Questionnaire,
  QuestionnaireItem,
  QuestionnaireResponse,
  QuestionnaireResponseItem
} from 'fhir/r4';
import generated from '../fsh-generated/resources/Questionnaire-GPChronicConditionManagementPlan.json';
import { requestKey } from './support/clinicalRequests';
import { consoleDiagnostics } from './support/diagnostics';
import { useFormEnvironment } from './support/environment';
import { renderGpccmp, responseForPersistence } from './support/form';
import { gpccmpClinicalAdapter } from './support/gpccmpClinical';
import {
  patient,
  practitioner,
  practitionerRole,
  makeSearchSetBundle,
  resolvedCondition,
  allergy,
  currentMedication,
  obsBodyHeight,
  obsBodyWeight,
  obsWaistCircumference,
  obsHeartRate,
  obsHeartRhythm,
  obsOxygenSaturation,
  obsBloodPressure,
  obsTobaccoSmokingStatus,
  obsAlcoholConsumption,
  questionnaireResponsePlan,
  questionnaireResponsePlanDraft
} from './support/fixtures';

useFormEnvironment();

const questionnaire = generated as Questionnaire;
const canonical =
  'http://www.health.gov.au/assessments/GPChronicConditionManagementPlan';

/** One resource for every clinical query, so every query-sourced item has a value. */
const fullScenario: FhirResource[] = [
  questionnaireResponsePlan,
  questionnaireResponsePlanDraft,
  resolvedCondition,
  allergy,
  currentMedication,
  obsBodyHeight,
  obsBodyWeight,
  obsWaistCircumference,
  obsHeartRate,
  obsHeartRhythm,
  obsOxygenSaturation,
  obsBloodPressure,
  obsTobaccoSmokingStatus,
  obsAlcoholConsumption
];

const obs = (code: string) =>
  `Observation?code=${code}&_sort=-date&patient=${patient.id}`;
const clinicItems = [
  'practitioner-clinicdetails-name',
  'practitioner-clinicdetails-address-streetaddress',
  'practitioner-clinicdetails-address-city',
  'practitioner-clinicdetails-address-state',
  'practitioner-clinicdetails-address-postcode'
];
const bmi = 'clinicaldetails-observations-maingrid-bmi-lastresultvalue';
const grid = (row: string, ...fields: string[]) =>
  fields.map((field) => `clinicaldetails-observations-${row}-${field}`);

interface Query {
  name: string;
  /** Exact request, written from the Questionnaire's x-fhir-query for the fixture IDs. */
  request: string;
  /** Initial-expression items this request fills in the full scenario. */
  items: string[];
  /** Answers an empty searchset produces instead of no answer. */
  whenEmpty?: Record<string, QuestionnaireResponseItem['answer']>;
}

/** The 15 x-fhir-query variables, in Questionnaire order. */
const queries: Query[] = [
  {
    name: 'GPCCMPLatest',
    request: `QuestionnaireResponse?questionnaire=${canonical}&_count=1&_sort=-authored&patient=${patient.id}`,
    items: ['plan-inprogress'],
    whenEmpty: { 'plan-inprogress': [{ valueBoolean: false }] }
  },
  {
    name: 'GPCCMPLatestCompletedAmended',
    request: `QuestionnaireResponse?questionnaire=${canonical}&status=completed,amended&_count=1&_sort=-authored&patient=${patient.id}`,
    items: ['plan-type', 'plan-lastcompleteddate'],
    whenEmpty: { 'plan-type': [{ valueString: 'New' }] }
  },
  {
    name: 'PractitionerRoleLocation',
    request: `PractitionerRole?_id=${practitionerRole.id}&_include=PractitionerRole:location`,
    items: clinicItems
  },
  {
    name: 'Condition',
    request: `Condition?patient=${patient.id}&category=http://terminology.hl7.org/CodeSystem/condition-category|problem-list-item`,
    items: ['condition', 'clinicalstatus', 'onsetdate', 'abatementdate'].map(
      (field) => `clinicaldetails-problemsdiagnoses-recordedproblems-${field}`
    )
  },
  {
    name: 'AllergyIntolerance',
    request: `AllergyIntolerance?patient=${patient.id}`,
    items: ['substance', 'status', 'manifestation', 'comment'].map(
      (field) => `clinicaldetails-allergies-recordedallergies-${field}`
    )
  },
  {
    name: 'MedicationStatement',
    request: `MedicationStatement?patient=${patient.id}&status=active&_include=MedicationStatement:medication`,
    items: ['medication', 'status', 'dosage', 'indication', 'comment'].map(
      (field) => `clinicaldetails-medications-recordedmedications-${field}`
    )
  },
  {
    name: 'ObsBodyHeight',
    request: obs('8302-2'),
    items: [
      ...grid('maingrid-height', 'lastresultvalue', 'lastresultdate'),
      bmi
    ]
  },
  {
    name: 'ObsBodyWeight',
    request: obs('29463-7'),
    items: [
      ...grid('maingrid-weight', 'lastresultvalue', 'lastresultdate'),
      bmi
    ]
  },
  {
    name: 'ObsWaistCircumference',
    request: obs('8280-0'),
    items: grid(
      'maingrid-waistcircumference',
      'lastresultvalue',
      'lastresultdate'
    )
  },
  {
    name: 'ObsPulseRate',
    request: obs('78564009'),
    items: grid('maingrid-pulserate', 'lastresultvalue', 'lastresultdate')
  },
  {
    name: 'ObsPulseRhythm',
    request: obs('364095004'),
    items: grid('maingrid-pulserhythm', 'lastresultvalue', 'lastresultdate')
  },
  {
    name: 'ObsOxygenSaturation',
    request: obs('2708-6'),
    items: grid(
      'maingrid-oxygensaturation',
      'lastresultvalue',
      'lastresultdate'
    )
  },
  {
    name: 'ObsBloodPressure',
    request: obs('85354-9'),
    items: grid(
      'bpgrid-bp',
      'lastresultvaluesystolic',
      'lastresultvaluediastolic',
      'lastresultdate'
    )
  },
  {
    name: 'ObsSmokingStatus',
    request: obs('1747861000168109'),
    items: grid(
      'substanceusegrid-smokingstatus',
      'lastresultvalue',
      'lastresultdate'
    )
  },
  {
    name: 'ObsAlcoholStatus',
    request: obs('897148007'),
    items: grid(
      'substanceusegrid-alcoholstatus',
      'lastresultvalue',
      'lastresultdate'
    )
  }
];

/** The PractitionerRole launch context is read by reference before the queries run. */
const roleRead = `PractitionerRole/${practitionerRole.id}`;

type Answers = Record<string, QuestionnaireResponseItem['answer'] | null>;

function answersByLinkId(response: QuestionnaireResponse): Answers {
  const answers: Answers = {};
  const walk = (items: QuestionnaireResponseItem[] = []) => {
    for (const item of items) {
      if (item.answer?.length) answers[item.linkId] = item.answer;
      walk(item.item);
      for (const answer of item.answer ?? []) walk(answer.item);
    }
  };
  walk(response.item);
  return answers;
}

/** Items whose answers differ, with `null` for an answer that is missing. */
function changedAnswers(before: Answers, after: Answers): Answers {
  return Object.fromEntries(
    [...new Set([...Object.keys(before), ...Object.keys(after)])]
      .filter((id) => JSON.stringify(before[id]) !== JSON.stringify(after[id]))
      .map((id) => [id, after[id] ?? null])
  );
}

/**
 * Headless population with the same inputs `renderGpccmp` gives the toolkit wrapper. The wrapper
 * deliberately fails the render when any request rejects, so request failures are tested here.
 */
async function populate(
  respond?: (key: string) => FhirResource | Error | undefined,
  encounter?: Encounter
) {
  const adapter = gpccmpClinicalAdapter({ resources: fullScenario });
  const { populateSuccess, populateResult } = await populateQuestionnaire({
    questionnaire,
    patient,
    user: practitioner,
    encounter,
    fhirContext: [{ type: 'PractitionerRole', reference: roleRead }],
    fetchResourceCallback: async (query, config) => {
      const override = respond?.(requestKey(query));
      if (override instanceof Error) throw override;
      return override ?? adapter.callback(query, config);
    },
    fetchResourceRequestConfig: { sourceServerUrl: 'http://mock.example' }
  });
  expect(populateSuccess).toBe(true);
  if (!populateResult) throw new Error('Population returned no result');
  return {
    answers: answersByLinkId(populateResult.populatedResponse),
    requests: adapter.requests.map((r) => requestKey(r.query)).sort()
  };
}

let fullScenarioRun: ReturnType<typeof populate> | undefined;
/** The unchanged full scenario, populated once and compared against each altered run. */
const populateFull = () => (fullScenarioRun ??= populate());

describe('Clinical query responses', () => {
  test('sends each of the 16 clinical requests exactly once', async () => {
    const { requests } = await populateFull();
    expect(requests).toEqual(
      [roleRead, ...queries.map((q) => q.request)].map(requestKey).sort()
    );
  });

  test('fills every query-fed item in the full scenario', async () => {
    const { answers } = await populateFull();
    const missing = queries
      .flatMap((q) => q.items)
      .filter((id) => answers[id] === undefined);
    expect(missing).toEqual([]);
  });

  test.each(queries.map((q) => [q.name, q] as const))(
    'empty %s response changes only its items',
    async (_, { request, items, whenEmpty }) => {
      const { answers: full } = await populateFull();
      const { answers } = await populate((key) =>
        key === requestKey(request) ? makeSearchSetBundle([]) : undefined
      );
      expect(changedAnswers(full, answers)).toEqual(
        Object.fromEntries(items.map((id) => [id, whenEmpty?.[id] ?? null]))
      );
    }
  );

  test.each(
    [
      ...queries,
      {
        name: 'PractitionerRole launch-context read',
        request: roleRead,
        items: clinicItems
      }
    ].map((q) => [q.name, q] as const)
  )(
    'failed %s request leaves only its items empty',
    async (_, { request, items }) => {
      const { answers: full } = await populateFull();
      const { answers } = await populate((key) =>
        key === requestKey(request) ? new Error('HTTP 500') : undefined
      );
      expect(changedAnswers(full, answers)).toEqual(
        Object.fromEntries(items.map((id) => [id, null]))
      );

      // sdc-populate reports the failed request; take those warnings out of the console gate.
      const isPopulateWarning = (args: unknown[]) =>
        String(args[0]).startsWith('SDC-Populate');
      expect(consoleDiagnostics.some(isPopulateWarning)).toBe(true);
      const others = consoleDiagnostics.filter(
        (args) => !isPopulateWarning(args)
      );
      consoleDiagnostics.splice(0, consoleDiagnostics.length, ...others);
    }
  );

  test("saves a QuestionnaireResponse with the required elements and the Questionnaire's structure", async () => {
    await renderGpccmp({ resources: fullScenario });
    const saved = responseForPersistence();

    expect(saved).toMatchObject({
      resourceType: 'QuestionnaireResponse',
      questionnaire: canonical,
      status: 'in-progress',
      subject: { reference: `Patient/${patient.id}` },
      author: { reference: `Practitioner/${practitioner.id}` }
    });
    expect(saved.authored).toBeTruthy();

    // Every saved item sits under its Questionnaire parent, and carries answers or children.
    const misplaced: string[] = [];
    const check = (
      items: QuestionnaireResponseItem[] = [],
      definitions: QuestionnaireItem[] = []
    ) => {
      for (const item of items) {
        const definition = definitions.find((d) => d.linkId === item.linkId);
        if (!definition || !(item.answer?.length || item.item?.length))
          misplaced.push(item.linkId);
        check(item.item, definition?.item);
        for (const answer of item.answer ?? [])
          check(answer.item, definition?.item);
      }
    };
    check(saved.item, questionnaire.item);
    expect(misplaced).toEqual([]);
  });

  test('accepts an encounter launch context, which no answer or request depends on', async () => {
    const { answers: full, requests: fullRequests } = await populateFull();
    const { answers, requests } = await populate(undefined, {
      resourceType: 'Encounter',
      id: 'encounter-1',
      status: 'in-progress',
      class: {
        system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
        code: 'AMB'
      }
    });
    expect(answers).toEqual(full);
    expect(requests).toEqual(fullRequests);
  });

  test('test/COVERAGE.md lists every initial expression exactly once', () => {
    const expected: string[] = [];
    const collect = (items: QuestionnaireItem[] = []) => {
      for (const item of items) {
        if (
          item.extension?.some((e) =>
            e.url.endsWith('sdc-questionnaire-initialExpression')
          )
        )
          expected.push(item.linkId);
        collect(item.item);
      }
    };
    collect(questionnaire.item);

    // Vitest runs from the IG root; jsdom's import.meta.url is not a file URL.
    const table = readFileSync('test/COVERAGE.md', 'utf8').split(
      '## Initial expressions'
    )[1];
    const mapped = [...table.matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1]);
    expect(mapped.sort()).toEqual(expected.sort());
  });
});
