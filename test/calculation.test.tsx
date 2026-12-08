import type { Practitioner, PractitionerRole } from 'fhir/r4';
import {
  act,
  fireEvent,
  waitFor,
  within,
  screen
} from '@testing-library/react';
import {
  inputDecimal,
  inputInteger,
  inputText,
  selectTab,
  chooseSelectOption
} from '@aehrc/questionnaire-test-toolkit';
import { queryItem, requireItem } from './support/items';
import { useFormEnvironment } from './support/environment';
import {
  getInputText,
  renderGpccmp,
  answerAt,
  patientPath
} from './support/form';
import { patient, practitioner, practitionerRole } from './support/fixtures';

useFormEnvironment();

describe('Observation calculations', () => {
  test("sets today's date when height is entered", async () => {
    const { container } = await renderGpccmp();

    await selectTab(container, 'clinicaldetails');
    const observationsContainer = requireItem(
      container,
      'clinicaldetails-observations-maingrid'
    );
    const dateFieldValueBefore = await getInputText(
      observationsContainer,
      'clinicaldetails-observations-maingrid-height-newresultdate'
    );
    expect(dateFieldValueBefore).toBe('');

    await inputDecimal(
      observationsContainer,
      'clinicaldetails-observations-maingrid-height-newresultvalue',
      170.55
    );
    const dateFieldValueAfter = await getInputText(
      observationsContainer,
      'clinicaldetails-observations-maingrid-height-newresultdate'
    );
    expect(dateFieldValueAfter).toBe('17/08/2026');
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-maingrid',
          'clinicaldetails-observations-maingrid-height'
        ],
        'clinicaldetails-observations-maingrid-height-newresultvalue'
      )
    ).toEqual([{ valueDecimal: 170.55 }]);
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-maingrid',
          'clinicaldetails-observations-maingrid-height'
        ],
        'clinicaldetails-observations-maingrid-height-newresultdate'
      )
    ).toEqual([{ valueDate: '2026-08-17' }]);
  });

  test("sets today's date when weight is entered", async () => {
    const { container } = await renderGpccmp();

    await selectTab(container, 'clinicaldetails');
    const observationsContainer = requireItem(
      container,
      'clinicaldetails-observations-maingrid'
    );
    const dateFieldValueBefore = await getInputText(
      observationsContainer,
      'clinicaldetails-observations-maingrid-weight-newresultdate'
    );
    expect(dateFieldValueBefore).toBe('');

    await inputDecimal(
      observationsContainer,
      'clinicaldetails-observations-maingrid-weight-newresultvalue',
      70.55
    );
    const dateFieldValueAfter = await getInputText(
      observationsContainer,
      'clinicaldetails-observations-maingrid-weight-newresultdate'
    );
    expect(dateFieldValueAfter).toBe('17/08/2026');
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-maingrid',
          'clinicaldetails-observations-maingrid-weight'
        ],
        'clinicaldetails-observations-maingrid-weight-newresultvalue'
      )
    ).toEqual([{ valueDecimal: 70.55 }]);
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-maingrid',
          'clinicaldetails-observations-maingrid-weight'
        ],
        'clinicaldetails-observations-maingrid-weight-newresultdate'
      )
    ).toEqual([{ valueDate: '2026-08-17' }]);
  });

  test('calculates BMI from height and weight', async () => {
    const { container } = await renderGpccmp();

    await selectTab(container, 'clinicaldetails');
    const observationsContainer = requireItem(
      container,
      'clinicaldetails-observations-maingrid'
    );
    await inputDecimal(
      observationsContainer,
      'clinicaldetails-observations-maingrid-height-newresultvalue',
      170.55
    );
    await inputDecimal(
      observationsContainer,
      'clinicaldetails-observations-maingrid-weight-newresultvalue',
      70.32
    );
    const bmiFieldValue = await getInputText(
      observationsContainer,
      'clinicaldetails-observations-maingrid-bmi-newresultvalue'
    );
    expect(bmiFieldValue).toBe('24.2');
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-maingrid',
          'clinicaldetails-observations-maingrid-weight'
        ],
        'clinicaldetails-observations-maingrid-weight-newresultvalue'
      )
    ).toEqual([{ valueDecimal: 70.32 }]);
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-maingrid',
          'clinicaldetails-observations-maingrid-height'
        ],
        'clinicaldetails-observations-maingrid-height-newresultvalue'
      )
    ).toEqual([{ valueDecimal: 170.55 }]);
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-maingrid',
          'clinicaldetails-observations-maingrid-bmi'
        ],
        'clinicaldetails-observations-maingrid-bmi-newresultvalue'
      )
    ).toEqual([{ valueDecimal: 24.2 }]);
  });

  test("sets today's date when waist circumference is entered", async () => {
    const { container } = await renderGpccmp();

    await selectTab(container, 'clinicaldetails');
    const observationsContainer = requireItem(
      container,
      'clinicaldetails-observations-maingrid'
    );
    const dateFieldValueBefore = await getInputText(
      observationsContainer,
      'clinicaldetails-observations-maingrid-waistcircumference-newdate'
    );
    expect(dateFieldValueBefore).toBe('');

    await inputDecimal(
      observationsContainer,
      'clinicaldetails-observations-maingrid-waistcircumference-newresultvalue',
      80.55
    );
    const dateFieldValueAfter = await getInputText(
      observationsContainer,
      'clinicaldetails-observations-maingrid-waistcircumference-newdate'
    );
    expect(dateFieldValueAfter).toBe('17/08/2026');
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-maingrid',
          'clinicaldetails-observations-maingrid-waistcircumference'
        ],
        'clinicaldetails-observations-maingrid-waistcircumference-newresultvalue'
      )
    ).toEqual([{ valueDecimal: 80.55 }]);
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-maingrid',
          'clinicaldetails-observations-maingrid-waistcircumference'
        ],
        'clinicaldetails-observations-maingrid-waistcircumference-newdate'
      )
    ).toEqual([{ valueDate: '2026-08-17' }]);
  });

  test("sets today's date when pulse rate is entered", async () => {
    const { container } = await renderGpccmp();

    await selectTab(container, 'clinicaldetails');
    const observationsContainer = requireItem(
      container,
      'clinicaldetails-observations-maingrid'
    );
    const dateFieldValueBefore = await getInputText(
      observationsContainer,
      'clinicaldetails-observations-maingrid-pulserate-newresultdate'
    );
    expect(dateFieldValueBefore).toBe('');

    await inputInteger(
      observationsContainer,
      'clinicaldetails-observations-maingrid-pulserate-newresultvalue',
      70
    );
    const dateFieldValueAfter = await getInputText(
      observationsContainer,
      'clinicaldetails-observations-maingrid-pulserate-newresultdate'
    );
    expect(dateFieldValueAfter).toBe('17/08/2026');
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-maingrid',
          'clinicaldetails-observations-maingrid-pulserate'
        ],
        'clinicaldetails-observations-maingrid-pulserate-newresultvalue'
      )
    ).toEqual([{ valueInteger: 70 }]);
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-maingrid',
          'clinicaldetails-observations-maingrid-pulserate'
        ],
        'clinicaldetails-observations-maingrid-pulserate-newresultdate'
      )
    ).toEqual([{ valueDate: '2026-08-17' }]);
  });

  test("sets today's date when pulse rhythm is selected", async () => {
    const { container } = await renderGpccmp();

    await selectTab(container, 'clinicaldetails');
    const observationsContainer = requireItem(
      container,
      'clinicaldetails-observations-maingrid'
    );
    const dateFieldValueBefore = await getInputText(
      observationsContainer,
      'clinicaldetails-observations-maingrid-pulserhythm-newresultdate'
    );
    expect(dateFieldValueBefore).toBe('');

    await chooseSelectOption(
      observationsContainer,
      'clinicaldetails-observations-maingrid-pulserhythm-newresultvalue',
      'Pulse regular'
    );
    const dateFieldValueAfter = await getInputText(
      observationsContainer,
      'clinicaldetails-observations-maingrid-pulserhythm-newresultdate'
    );
    expect(dateFieldValueAfter).toBe('17/08/2026');
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-maingrid',
          'clinicaldetails-observations-maingrid-pulserhythm'
        ],
        'clinicaldetails-observations-maingrid-pulserhythm-newresultdate'
      )
    ).toEqual([{ valueDate: '2026-08-17' }]);
  });

  test("sets today's date when oxygen saturation is entered", async () => {
    const { container } = await renderGpccmp();

    await selectTab(container, 'clinicaldetails');
    const observationsContainer = requireItem(
      container,
      'clinicaldetails-observations-maingrid'
    );
    const dateFieldValueBefore = await getInputText(
      observationsContainer,
      'clinicaldetails-observations-maingrid-oxygensaturation-newresultdate'
    );
    expect(dateFieldValueBefore).toBe('');

    await inputDecimal(
      observationsContainer,
      'clinicaldetails-observations-maingrid-oxygensaturation-newresultvalue',
      20
    );
    const dateFieldValueAfter = await getInputText(
      observationsContainer,
      'clinicaldetails-observations-maingrid-oxygensaturation-newresultdate'
    );
    expect(dateFieldValueAfter).toBe('17/08/2026');
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-maingrid',
          'clinicaldetails-observations-maingrid-oxygensaturation'
        ],
        'clinicaldetails-observations-maingrid-oxygensaturation-newresultvalue'
      )
    ).toEqual([{ valueInteger: 20 }]);
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-maingrid',
          'clinicaldetails-observations-maingrid-oxygensaturation'
        ],
        'clinicaldetails-observations-maingrid-oxygensaturation-newresultdate'
      )
    ).toEqual([{ valueDate: '2026-08-17' }]);
  });
});

describe('Blood pressure calculations', () => {
  test("sets today's date when systolic pressure is entered", async () => {
    const { container } = await renderGpccmp();

    await selectTab(container, 'clinicaldetails');
    const bloodPressureContainer = requireItem(
      container,
      'clinicaldetails-observations-bpgrid'
    );
    const dateFieldValueBefore = await getInputText(
      bloodPressureContainer,
      'clinicaldetails-observations-bpgrid-bp-newresultdate'
    );
    expect(dateFieldValueBefore).toBe('');

    await inputDecimal(
      bloodPressureContainer,
      'clinicaldetails-observations-bpgrid-bp-newresultsystolic',
      120
    );
    const dateFieldValueAfter = await getInputText(
      bloodPressureContainer,
      'clinicaldetails-observations-bpgrid-bp-newresultdate'
    );
    expect(dateFieldValueAfter).toBe('17/08/2026');
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-bpgrid',
          'clinicaldetails-observations-bpgrid-bp'
        ],
        'clinicaldetails-observations-bpgrid-bp-newresultsystolic'
      )
    ).toEqual([{ valueInteger: 120 }]);
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-bpgrid',
          'clinicaldetails-observations-bpgrid-bp'
        ],
        'clinicaldetails-observations-bpgrid-bp-newresultdate'
      )
    ).toEqual([{ valueDate: '2026-08-17' }]);
  });

  test("sets today's date when diastolic pressure is entered", async () => {
    const { container } = await renderGpccmp();

    await selectTab(container, 'clinicaldetails');
    const bloodPressureContainer = requireItem(
      container,
      'clinicaldetails-observations-bpgrid'
    );
    const dateFieldValueBefore = await getInputText(
      bloodPressureContainer,
      'clinicaldetails-observations-bpgrid-bp-newresultdate'
    );
    expect(dateFieldValueBefore).toBe('');

    await inputDecimal(
      bloodPressureContainer,
      'clinicaldetails-observations-bpgrid-bp-newresultdiastolic',
      80
    );
    const dateFieldValueAfter = await getInputText(
      bloodPressureContainer,
      'clinicaldetails-observations-bpgrid-bp-newresultdate'
    );
    expect(dateFieldValueAfter).toBe('17/08/2026');
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-bpgrid',
          'clinicaldetails-observations-bpgrid-bp'
        ],
        'clinicaldetails-observations-bpgrid-bp-newresultdiastolic'
      )
    ).toEqual([{ valueInteger: 80 }]);
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-bpgrid',
          'clinicaldetails-observations-bpgrid-bp'
        ],
        'clinicaldetails-observations-bpgrid-bp-newresultdate'
      )
    ).toEqual([{ valueDate: '2026-08-17' }]);
  });

  test("sets today's date when systolic and diastolic pressures are entered", async () => {
    const { container } = await renderGpccmp();

    await selectTab(container, 'clinicaldetails');
    const bloodPressureContainer = requireItem(
      container,
      'clinicaldetails-observations-bpgrid'
    );
    const dateFieldValueBefore = await getInputText(
      bloodPressureContainer,
      'clinicaldetails-observations-bpgrid-bp-newresultdate'
    );
    expect(dateFieldValueBefore).toBe('');

    await inputDecimal(
      bloodPressureContainer,
      'clinicaldetails-observations-bpgrid-bp-newresultsystolic',
      120
    );
    await inputDecimal(
      bloodPressureContainer,
      'clinicaldetails-observations-bpgrid-bp-newresultdiastolic',
      80
    );
    const dateFieldValueAfter = await getInputText(
      bloodPressureContainer,
      'clinicaldetails-observations-bpgrid-bp-newresultdate'
    );
    expect(dateFieldValueAfter).toBe('17/08/2026');
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-bpgrid',
          'clinicaldetails-observations-bpgrid-bp'
        ],
        'clinicaldetails-observations-bpgrid-bp-newresultdiastolic'
      )
    ).toEqual([{ valueInteger: 80 }]);
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-bpgrid',
          'clinicaldetails-observations-bpgrid-bp'
        ],
        'clinicaldetails-observations-bpgrid-bp-newresultsystolic'
      )
    ).toEqual([{ valueInteger: 120 }]);
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-bpgrid',
          'clinicaldetails-observations-bpgrid-bp'
        ],
        'clinicaldetails-observations-bpgrid-bp-newresultdate'
      )
    ).toEqual([{ valueDate: '2026-08-17' }]);
  });
});

describe('Substance use calculations', () => {
  test("sets today's date when smoking status is selected", async () => {
    const { container } = await renderGpccmp();

    await selectTab(container, 'clinicaldetails');
    const substanceUseContainer = requireItem(
      container,
      'clinicaldetails-observations-substanceusegrid'
    );
    const dateFieldValueBefore = await getInputText(
      substanceUseContainer,
      'clinicaldetails-observations-substanceusegrid-smokingstatus-newresultdate'
    );
    expect(dateFieldValueBefore).toBe('');

    await chooseSelectOption(
      substanceUseContainer,
      'clinicaldetails-observations-substanceusegrid-smokingstatus-newresultvalue',
      'Current smoker'
    );
    const dateFieldValueAfter = await getInputText(
      substanceUseContainer,
      'clinicaldetails-observations-substanceusegrid-smokingstatus-newresultdate'
    );
    expect(dateFieldValueAfter).toBe('17/08/2026');
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-substanceusegrid',
          'clinicaldetails-observations-substanceusegrid-smokingstatus'
        ],
        'clinicaldetails-observations-substanceusegrid-smokingstatus-newresultdate'
      )
    ).toEqual([{ valueDate: '2026-08-17' }]);
  });

  test("sets today's date when alcohol consumption status is selected", async () => {
    const { container } = await renderGpccmp();

    await selectTab(container, 'clinicaldetails');
    const substanceUseContainer = requireItem(
      container,
      'clinicaldetails-observations-substanceusegrid'
    );
    const dateFieldValueBefore = await getInputText(
      substanceUseContainer,
      'clinicaldetails-observations-substanceusegrid-alcoholstatus-newresultdate'
    );
    expect(dateFieldValueBefore).toBe('');
    await chooseSelectOption(
      substanceUseContainer,
      'clinicaldetails-observations-substanceusegrid-alcoholstatus-newresultvalue',
      'Current drinker'
    );
    const dateFieldValueAfter = await getInputText(
      substanceUseContainer,
      'clinicaldetails-observations-substanceusegrid-alcoholstatus-newresultdate'
    );
    expect(dateFieldValueAfter).toBe('17/08/2026');
    expect(
      answerAt(
        [
          'container',
          'clinicaldetails',
          'clinicaldetails-observations',
          'clinicaldetails-observations-substanceusegrid',
          'clinicaldetails-observations-substanceusegrid-alcoholstatus'
        ],
        'clinicaldetails-observations-substanceusegrid-alcoholstatus-newresultdate'
      )
    ).toEqual([{ valueDate: '2026-08-17' }]);
  });
});

const providerSystem =
  'http://ns.electronichealth.net.au/id/medicare-provider-number';

for (const [birthDate, age] of [
  ['1976-08-16', 50],
  ['1976-08-17', 50],
  ['1976-08-18', 49]
] as const) {
  test(`calculates age ${age} from birth date ${birthDate} and shows My Aged Care only from 50`, async () => {
    const { container } = await renderGpccmp({
      patient: { ...patient, birthDate }
    });
    expect(await getInputText(container, 'patient-age')).toBe(String(age));
    expect(answerAt(patientPath, 'patient-age')).toEqual([
      { valueInteger: age }
    ]);
    expect(Boolean(queryItem(container, 'patient-myagedcare'))).toBe(age >= 50);
  });
}

const main = 'clinicaldetails-observations-maingrid';
const substance = 'clinicaldetails-observations-substanceusegrid';
const bp = 'clinicaldetails-observations-bpgrid-bp';
const observationPath = [
  'container',
  'clinicaldetails',
  'clinicaldetails-observations'
];

// Literal inputs/answers: no expected value is evaluated from the form's expressions.
for (const [grid, row, dateSuffix, first, changed, type] of [
  [main, 'height', 'newresultdate', 170.55, 180, 'valueDecimal'],
  [main, 'weight', 'newresultdate', 70.32, 80, 'valueDecimal'],
  [main, 'waistcircumference', 'newdate', 80.55, 90, 'valueDecimal'],
  [main, 'pulserate', 'newresultdate', 70, 80, 'valueInteger'],
  [main, 'oxygensaturation', 'newresultdate', 95, 98, 'valueInteger']
] as const) {
  test(`keeps today's ${row} date only while ${row} has a value`, async () => {
    const { container } = await renderGpccmp();
    await selectTab(container, 'clinicaldetails');
    const parent = `${grid}-${row}`;
    const source = `${parent}-newresultvalue`;
    const date = `${parent}-${dateSuffix}`;
    const path = [...observationPath, grid, parent];
    await expectDate(container, path, date, false);
    for (const value of [first, changed, '', first]) {
      await inputText(container, source, String(value));
      await waitFor(() =>
        expect(answerAt(path, source) ?? []).toEqual(
          value === '' ? [] : [{ [type]: value }]
        )
      );
      await expectDate(container, path, date, value !== '');
    }
  });
}

for (const [grid, row, first, changed, firstCode, changedCode] of [
  [
    main,
    'pulserhythm',
    'Pulse regular',
    'Pulse irregular',
    '271636001',
    '61086009'
  ],
  [
    substance,
    'smokingstatus',
    'Current smoker',
    'Former smoker',
    '77176002',
    '8517006'
  ],
  [
    substance,
    'alcoholstatus',
    'Current drinker',
    'Former drinker',
    '219006',
    '82581004'
  ]
] as const) {
  test(`keeps today's ${row} date only while ${row} has a coding`, async () => {
    const { container } = await renderGpccmp();
    await selectTab(container, 'clinicaldetails');
    const parent = `${grid}-${row}`;
    const source = `${parent}-newresultvalue`;
    const date = `${parent}-newresultdate`;
    const path = [...observationPath, grid, parent];
    await expectDate(container, path, date, false);
    await waitFor(
      () =>
        expect(
          requireItem(container, source).querySelector('input, textarea')
        ).not.toBeNull(),
      { timeout: 10000 }
    );
    for (const [label, code] of [
      [first, firstCode],
      [changed, changedCode]
    ] as const) {
      if (label === first) {
        await chooseSelectOption(container, source, label);
      } else {
        await act(async () => {
          fireEvent.click(
            within(requireItem(container, source)).getByRole('button', {
              name: 'Open'
            })
          );
        });
        const option = await screen.findByRole('option', {
          name: label
        });
        await act(async () => {
          fireEvent.click(option);
        });
      }
      await waitFor(() =>
        expect(answerAt(path, source)).toEqual([
          {
            valueCoding: {
              system: 'http://snomed.info/sct',
              code,
              display: label
            }
          }
        ])
      );
      await expectDate(container, path, date, true);
    }
    // MUI's real clear button, within the exact editable item, clears the coding.
    const clear = within(requireItem(container, source)).getByRole('button', {
      name: 'Clear'
    });
    expect(clear.hasAttribute('disabled')).toBe(false);
    await act(async () => {
      fireEvent.click(clear);
    });
    await waitFor(() => expect(answerAt(path, source) ?? []).toEqual([]));
    await expectDate(container, path, date, false);
    await chooseSelectOption(container, source, first);
    await expectDate(container, path, date, true);
  });
}

async function expectDate(
  container: HTMLElement,
  path: string[],
  id: string,
  present: boolean
) {
  await waitFor(async () => {
    expect(await getInputText(container, id)).toBe(present ? '17/08/2026' : '');
    expect(answerAt(path, id) ?? []).toEqual(
      present ? [{ valueDate: '2026-08-17' }] : []
    );
  });
}

test("keeps today's blood pressure date only while systolic or diastolic is entered", async () => {
  const { container } = await renderGpccmp();
  await selectTab(container, 'clinicaldetails');
  const path = [...observationPath, 'clinicaldetails-observations-bpgrid', bp];
  const date = `${bp}-newresultdate`;
  await expectDate(container, path, date, false);
  for (const [systolic, diastolic] of [
    [120, ''],
    [120, 80],
    ['', 80],
    ['', ''],
    ['', 85],
    [130, 85],
    [130, ''],
    ['', '']
  ] as const) {
    await inputText(container, `${bp}-newresultsystolic`, String(systolic));
    await inputText(container, `${bp}-newresultdiastolic`, String(diastolic));
    await waitFor(() => {
      expect(answerAt(path, `${bp}-newresultsystolic`) ?? []).toEqual(
        systolic === '' ? [] : [{ valueInteger: systolic }]
      );
      expect(answerAt(path, `${bp}-newresultdiastolic`) ?? []).toEqual(
        diastolic === '' ? [] : [{ valueInteger: diastolic }]
      );
    });
    await expectDate(
      container,
      path,
      date,
      systolic !== '' || diastolic !== ''
    );
  }
});

test('recalculates BMI as height and weight change, blanks it without both or with zero height, and keeps it read-only', async () => {
  const { container } = await renderGpccmp();
  await selectTab(container, 'clinicaldetails');
  const path = [...observationPath, main, `${main}-bmi`];
  const result = `${main}-bmi-newresultvalue`;
  const check = async (expected?: number) => {
    await waitFor(async () => {
      expect(await getInputText(container, result)).toBe(
        expected === undefined ? '' : String(expected)
      );
      expect(answerAt(path, result) ?? []).toEqual(
        expected === undefined ? [] : [{ valueDecimal: expected }]
      );
    });
  };
  await check();
  await inputText(container, `${main}-weight-newresultvalue`, '70.32');
  await check();
  await inputText(container, `${main}-height-newresultvalue`, '0');
  await check();
  await inputText(container, `${main}-height-newresultvalue`, '170.55');
  await check(24.2);
  await inputText(container, `${main}-weight-newresultvalue`, '0');
  await check(0);
  await inputText(container, `${main}-weight-newresultvalue`, '80');
  await check(27.5);
  await inputText(container, `${main}-height-newresultvalue`, '200');
  await check(20);
  await inputText(container, `${main}-height-newresultvalue`, '');
  await check();
  expect(await getInputText(container, `${main}-weight-newresultvalue`)).toBe(
    '80'
  );
  await inputText(container, `${main}-height-newresultvalue`, '200');
  await check(20);
  await inputText(container, `${main}-weight-newresultvalue`, '');
  await check();
  await inputText(container, `${main}-height-newresultvalue`, '');
  await check();
  await inputText(container, `${main}-height-newresultvalue`, '170.55');
  await check();
  await inputText(container, `${main}-weight-newresultvalue`, '70.32');
  await check(24.2);
  await expect(inputText(container, result, '99')).rejects.toThrow(
    /read.only|disabled|protected/i
  );
  await check(24.2);
});

for (const [name, user, role, expectedName, phones, emails, providers] of [
  [
    'missing',
    { ...practitioner, name: [] },
    { ...practitionerRole, telecom: [], identifier: [] },
    '',
    [],
    [],
    []
  ],
  [
    'single',
    practitioner,
    {
      ...practitionerRole,
      telecom: [
        { system: 'phone', value: '0311111111' },
        { system: 'email', value: 'one@example.com' }
      ],
      identifier: [{ system: providerSystem, value: '1234561A' }]
    },
    'Jane Smith',
    ['0311111111'],
    ['one@example.com'],
    ['1234561A']
  ],
  [
    'multiple official preferred',
    {
      ...practitioner,
      name: [
        { use: 'usual', text: 'Usual Name' },
        { use: 'official', given: ['Ada', 'Jane'], family: 'Jones' },
        { use: 'official', text: 'Later Official' }
      ]
    },
    {
      ...practitionerRole,
      telecom: [
        { system: 'phone', value: '0311111111' },
        { system: 'phone', value: '0322222222' },
        { system: 'email', value: 'one@example.com' },
        { system: 'email', value: 'two@example.com' },
        { system: 'fax', value: '0399999999' }
      ],
      identifier: [
        { system: providerSystem, value: '1234561A' },
        { system: providerSystem, value: '2345672B' },
        { system: 'urn:other', value: 'exclude-me' }
      ]
    },
    'Ada Jane Jones',
    ['0311111111', '0322222222'],
    ['one@example.com', 'two@example.com'],
    ['1234561A', '2345672B']
  ],
  [
    'fallback text',
    {
      ...practitioner,
      name: [{ use: 'usual', text: 'Dr Alex Lee' }, { text: 'Later Name' }]
    },
    practitionerRole,
    'Dr Alex Lee',
    [],
    [],
    []
  ]
] satisfies readonly [
  string,
  Practitioner,
  PractitionerRole,
  string,
  string[],
  string[],
  string[]
][]) {
  test(`calculates practitioner name, phones, emails and provider numbers (${name})`, async () => {
    const { container } = await renderGpccmp({ user, role });
    await selectTab(container, 'practitioner');
    expect(await getInputText(container, 'practitioner-name')).toBe(
      expectedName
    );
    expect(
      answerAt(['container', 'practitioner'], 'practitioner-name') ?? []
    ).toEqual(expectedName ? [{ valueString: expectedName }] : []);
    for (const [id, values] of [
      ['practitioner-phone', phones],
      ['practitioner-email', emails],
      ['practitioner-medicareprovidernumber', providers]
    ] as const) {
      expect(answerAt(['container', 'practitioner'], id) ?? []).toEqual(
        values.map((valueString) => ({ valueString }))
      );
      const item = requireItem(container, id);
      const inputs = within(item)
        .getAllByRole('textbox')
        .map(
          (input) => (input as HTMLInputElement | HTMLTextAreaElement).value
        );
      expect(inputs.filter(Boolean)).toEqual(values);
    }
  });
}
