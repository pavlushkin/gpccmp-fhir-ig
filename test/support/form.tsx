import type {
  FhirResource,
  Patient,
  Practitioner,
  PractitionerRole,
  Location,
  Questionnaire,
  QuestionnaireResponse,
  QuestionnaireResponseItemAnswer
} from 'fhir/r4';
import { render } from '@testing-library/react';
import { BehavioralTestWrapper } from '@aehrc/questionnaire-test-toolkit';
import {
  getResponse,
  removeEmptyAnswersFromResponse
} from '@aehrc/smart-forms-renderer';
import generated from '../../fsh-generated/resources/Questionnaire-GPChronicConditionManagementPlan.json';
import { gpccmpClinicalAdapter } from './gpccmpClinical';
import { requireItem, waitForFormReady } from './items';
import { queryResponseItem } from './response';
import { path } from './questionnaire';
import {
  patient as defaultPatient,
  practitioner,
  practitionerRole,
  clinicLocation as defaultClinicLocation
} from './fixtures';

export const patientPath = ['container', 'patient'];
export const homeAddressPath = [
  ...patientPath,
  'patient-contact',
  'patient-contact-homeaddress'
];
export const clinicAddressPath = [
  'container',
  'practitioner',
  'practitioner-clinicdetails',
  'practitioner-clinicdetails-address'
];

/** Parent paths are explicit; repeat occurrence is always selected deliberately. */
export function answerAt(
  parent: readonly string[],
  linkId: string,
  response: QuestionnaireResponse = getResponse(),
  occurrence?: number
) {
  return queryResponseItem(
    [...parent.map((linkId) => ({ linkId })), { linkId, occurrence }],
    response
  )?.answer;
}

/** Independent request contract, with explicit empty searchsets for expected no-data queries.
 * Supplied resources test population, not whether a clinical server implements these searches.
 */
export async function renderGpccmp({
  patient = defaultPatient,
  resources = [],
  user = practitioner,
  role = practitionerRole,
  location = defaultClinicLocation,
  questionnaireResponse
}: {
  patient?: Patient;
  resources?: FhirResource[];
  user?: Practitioner;
  role?: PractitionerRole;
  location?: Location;
  questionnaireResponse?: QuestionnaireResponse;
} = {}) {
  const adapter = gpccmpClinicalAdapter({ patient, resources, role, location });
  const rendered = render(
    <BehavioralTestWrapper
      questionnaire={generated as Questionnaire}
      questionnaireResponse={questionnaireResponse}
      patient={patient}
      user={user}
      fhirContext={[
        {
          type: 'PractitionerRole',
          reference: `PractitionerRole/${role.id}`
        }
      ]}
      fetchResourceCallback={adapter.fetchResourceCallback}
    />
  );
  await waitForFormReady(rendered.container, ['patient-name', 'patient-age'], {
    timeoutMs: 20000
  });
  if (adapter.requests.some((r) => !r.matched))
    throw new Error('Unmatched clinical requests after initialization');
  return { ...rendered, adapter };
}

/** Read by exact ID and reject ambiguous repeats before using a toolkit getter. */
export async function getInputText(scope: HTMLElement, linkId: string) {
  const item = requireItem(scope, linkId);
  const input = item.querySelector<HTMLInputElement | HTMLTextAreaElement>(
    'input, textarea'
  );
  if (!input) throw new Error(`Expected an input for ${linkId}`);
  return input.value;
}

export async function getRadioValue(scope: HTMLElement, linkId: string) {
  const input = requireItem(scope, linkId).querySelector<HTMLInputElement>(
    'input:checked'
  );
  if (!input) throw new Error(`Expected a selected radio for ${linkId}`);
  return input.value;
}

export async function getCqfText(scope: HTMLElement, linkId: string) {
  const text = requireItem(scope, linkId)
    .textContent?.replace(/\s+/g, ' ')
    .trim();
  if (!text) throw new Error(`Expected display text for ${linkId}`);
  return text;
}

/** Apply the renderer's public response-cleaning policy before host persistence. */
export function responseForPersistence() {
  return removeEmptyAnswersFromResponse(
    generated as Questionnaire,
    getResponse()
  );
}

export function answers(
  id: string,
  occurrences: Record<string, number> = {},
  response = getResponse()
) {
  return queryResponseItem(path(id, occurrences), response)?.answer ?? [];
}
export function expectAnswers(
  id: string,
  expected: QuestionnaireResponseItemAnswer[],
  occurrences: Record<string, number> = {}
) {
  expect(answers(id, occurrences), `${id}: raw`).toEqual(expected);
  if (expected.length === 0) {
    const raw = queryResponseItem(path(id, occurrences));
    expect(raw, `${id}: cleared raw item omitted`).toBeUndefined();
    expect(raw?.answer, `${id}: absent answer property`).toBeUndefined();
    expect(
      queryResponseItem(path(id, occurrences), responseForPersistence()),
      `${id}: cleaned empty item omitted`
    ).toBeUndefined();
  }
  expect(
    answers(id, occurrences, responseForPersistence()),
    `${id}: cleaned`
  ).toEqual(expected);
}

export function expectGroupCount(
  id: string,
  count: number,
  occurrences: Record<string, number> = {}
) {
  const parentPath = path(id, occurrences).slice(0, -1);
  for (const response of [getResponse(), responseForPersistence()]) {
    const siblings = parentPath.length
      ? queryResponseItem(parentPath, response)?.item
      : response.item;
    expect(
      siblings?.filter((item) => item.linkId === id) ?? [],
      `${id}: raw/cleaned collection size`
    ).toHaveLength(count);
  }
}
