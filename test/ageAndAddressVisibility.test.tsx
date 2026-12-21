import type { Address } from 'fhir/r4';
import { vi } from 'vitest';
import {
  checkRadioOption,
  inputText,
  selectTab
} from '@aehrc/questionnaire-test-toolkit';
import { useFormEnvironment } from './support/environment';
import { queryItem, requireItem } from './support/items';
import {
  getInputText,
  renderGpccmp,
  answerAt,
  patientPath,
  homeAddressPath,
  clinicAddressPath,
  responseForPersistence
} from './support/form';
import { patient, clinicLocation } from './support/fixtures';

useFormEnvironment();

describe('My Aged Care age boundary', () => {
  for (const [name, birthDate, age] of [
    ['shows My Aged Care for a patient over 50', '1975-08-16', 51],
    ['hides My Aged Care for a patient under 50', '1977-08-16', 49],
    ['shows My Aged Care for a patient aged 50', '1976-08-16', 50]
  ] as const) {
    test(name, async () => {
      const { container } = await renderGpccmp({
        patient: { ...patient, birthDate }
      });
      expect(await getInputText(container, 'patient-age')).toBe(String(age));
      expect(answerAt(patientPath, 'patient-age')).toEqual([
        { valueInteger: age }
      ]);
      expect(Boolean(queryItem(container, 'patient-myagedcare'))).toBe(
        age >= 50
      );
      if (age >= 50) {
        await checkRadioOption(
          container,
          'patient-myagedcare-registered',
          'Yes'
        );
        await inputText(container, 'patient-myagedcare-number', '1234567890');
        await inputText(
          container,
          'patient-myagedcare-comment',
          'This is a comment'
        );
        expect(await getInputText(container, 'patient-myagedcare-number')).toBe(
          '1234567890'
        );
        expect(
          await getInputText(container, 'patient-myagedcare-comment')
        ).toBe('This is a comment');
        expect(
          answerAt(
            [...patientPath, 'patient-myagedcare'],
            'patient-myagedcare-number'
          )
        ).toEqual([{ valueString: '1234567890' }]);
        expect(
          answerAt(
            [...patientPath, 'patient-myagedcare'],
            'patient-myagedcare-comment'
          )
        ).toEqual([{ valueString: 'This is a comment' }]);
      } else {
        expect(
          answerAt(
            [...patientPath, 'patient-myagedcare'],
            'patient-myagedcare-number'
          ) ?? []
        ).toEqual([]);
      }
    });
  }

  test('leaves the age blank and hides My Aged Care when the patient has no birth date', async () => {
    const { birthDate: _birthDate, ...withoutBirthDate } = patient;
    const { container } = await renderGpccmp({ patient: withoutBirthDate });
    expect(await getInputText(container, 'patient-age')).toBe('');
    expect(answerAt(patientPath, 'patient-age') ?? []).toEqual([]);
    expect(queryItem(container, 'patient-myagedcare')).toBeUndefined();
  });

  // When the age could be one of two values, the form shows the lower one.
  for (const [today, birthDate, age] of [
    ['2026-08-17', '1976-07', 50],
    ['2026-08-30', '1976-08', 49],
    ['2026-08-31', '1976-08', 50],
    ['2026-08-17', '1976-09', 49],
    ['2026-12-30', '1976', 49],
    ['2026-12-31', '1976', 50],
    ['2026-08-17', '2026-08', 0],
    ['2026-08-17', '2026', 0]
  ] as const) {
    test(`on ${today} shows age ${age} for the partial birth date ${birthDate} and My Aged Care only from 50`, async () => {
      vi.setSystemTime(new Date(`${today}T12:00:00`));
      const { container } = await renderGpccmp({
        patient: { ...patient, birthDate }
      });
      expect(await getInputText(container, 'patient-age')).toBe(String(age));
      expect(answerAt(patientPath, 'patient-age')).toEqual([
        { valueInteger: age }
      ]);
      expect(Boolean(queryItem(container, 'patient-myagedcare'))).toBe(
        age >= 50
      );
    });
  }
});

describe('Home Address', () => {
  test('shows the populated home address details', async () => {
    const { container } = await renderGpccmp({
      patient: {
        ...patient,
        address: [
          {
            use: 'home',
            type: 'physical',
            line: ['123 Main St'],
            city: 'Sydney',
            state: 'NSW',
            postalCode: '2000'
          }
        ]
      }
    });
    requireItem(container, 'patient-contact-homeaddress-details');
    for (const [suffix, visible, answer] of [
      ['streetaddress', '123 Main St', { valueString: '123 Main St' }],
      ['city', 'Sydney', { valueString: 'Sydney' }],
      [
        'state',
        'New South Wales',
        {
          valueCoding: {
            system:
              'https://healthterminologies.gov.au/fhir/CodeSystem/australian-states-territories-1',
            code: 'NSW',
            display: 'New South Wales'
          }
        }
      ],
      ['postcode', '2000', { valueString: '2000' }]
    ] as const) {
      const id = `patient-contact-homeaddress-details-${suffix}`;
      expect(await getInputText(container, id)).toBe(visible);
      expect(
        answerAt(
          [...homeAddressPath, 'patient-contact-homeaddress-details'],
          id
        )
      ).toEqual([answer]);
    }
  });

  test('hides home address details when the patient has no fixed address', async () => {
    const { container } = await renderGpccmp({
      patient: {
        ...patient,
        address: [
          {
            use: 'home',
            type: 'physical',
            extension: [
              {
                url: 'http://hl7.org.au/fhir/StructureDefinition/no-fixed-address',
                valueBoolean: true
              }
            ]
          }
        ]
      }
    });
    requireItem(container, 'patient-contact-homeaddress');
    expect(
      answerAt(homeAddressPath, 'patient-contact-homeaddress-nofixedaddress')
    ).toEqual([{ valueBoolean: true }]);
    expect(
      queryItem(container, 'patient-contact-homeaddress-details')
    ).toBeUndefined();
    for (const suffix of ['streetaddress', 'city', 'state', 'postcode']) {
      const id = `patient-contact-homeaddress-details-${suffix}`;
      expect(queryItem(container, id)).toBeUndefined();
      expect(
        answerAt(
          [...homeAddressPath, 'patient-contact-homeaddress-details'],
          id
        ) ?? []
      ).toEqual([]);
    }
  });
});

describe('Clinic Address', () => {
  test('shows the populated clinic address', async () => {
    const { container } = await renderGpccmp();
    await selectTab(container, 'practitioner');
    requireItem(container, 'practitioner-clinicdetails-address');
    for (const [suffix, visible, answer] of [
      ['streetaddress', '1 Clinic Road', { valueString: '1 Clinic Road' }],
      ['city', 'Melbourne', { valueString: 'Melbourne' }],
      [
        'state',
        'Victoria',
        {
          valueCoding: {
            system:
              'https://healthterminologies.gov.au/fhir/CodeSystem/australian-states-territories-1',
            code: 'VIC',
            display: 'Victoria'
          }
        }
      ],
      ['postcode', '3000', { valueString: '3000' }]
    ] as const) {
      const id = `practitioner-clinicdetails-address-${suffix}`;
      expect(await getInputText(container, id)).toBe(visible);
      expect(answerAt(clinicAddressPath, id)).toEqual([answer]);
    }
  });
});

for (const postal of [true, false]) {
  test(`${postal ? 'shows and populates' : 'hides'} the postal address when the patient has ${postal ? 'one' : 'none'}, without undefined environment variable warnings`, async () => {
    // Call through: retain every diagnostic while asserting this particular defect is absent.
    const diagnostic = vi.spyOn(console, 'warn');
    const error = vi.spyOn(console, 'error');
    try {
      const { container } = await renderGpccmp({
        patient: {
          ...patient,
          address: postal
            ? [
                {
                  type: 'postal',
                  use: 'home',
                  line: ['PO Box 42'],
                  city: 'Sydney',
                  state: 'NSW',
                  postalCode: '2000'
                }
              ]
            : []
        }
      });
      expect(
        Boolean(queryItem(container, 'patient-contact-postaladdress'))
      ).toBe(postal);
      const path = [
        ...patientPath,
        'patient-contact',
        'patient-contact-postaladdress'
      ];
      expect(
        answerAt(path, 'patient-contact-postaladdress-streetaddress') ?? []
      ).toEqual(postal ? [{ valueString: 'PO Box 42' }] : []);
      if (postal)
        expect(
          await getInputText(
            container,
            'patient-contact-postaladdress-streetaddress'
          )
        ).toBe('PO Box 42');
      for (const [suffix, visible, answer] of [
        ['city', 'Sydney', { valueString: 'Sydney' }],
        [
          'state',
          'New South Wales',
          {
            valueCoding: {
              system:
                'https://healthterminologies.gov.au/fhir/CodeSystem/australian-states-territories-1',
              code: 'NSW',
              display: 'New South Wales'
            }
          }
        ],
        ['postcode', '2000', { valueString: '2000' }]
      ] as const) {
        const id = `patient-contact-postaladdress-${suffix}`;
        expect(answerAt(path, id) ?? []).toEqual(postal ? [answer] : []);
        expect(answerAt(path, id, responseForPersistence()) ?? []).toEqual(
          postal ? [answer] : []
        );
        if (postal) expect(await getInputText(container, id)).toBe(visible);
      }
      expect(
        [...diagnostic.mock.calls, ...error.mock.calls]
          .map((args) => args.map(String).join(' '))
          .filter((s) => s.includes('undefined environment variable:'))
      ).toEqual([]);
    } finally {
      diagnostic.mockRestore();
      error.mockRestore();
    }
  });
}

for (const [variant, address, structured, text] of [
  [
    'lines only',
    {
      line: ['1 Clinic Road', 'Suite 2'],
      city: 'Melbourne',
      postalCode: '3000'
    },
    true,
    false
  ],
  ['text only', { text: 'Clinic written address' }, false, true],
  [
    'both',
    {
      line: ['1 Clinic Road', 'Suite 2'],
      text: 'Clinic written address',
      city: 'Melbourne',
      postalCode: '3000'
    },
    false,
    true
  ],
  ['neither', {}, true, false]
] satisfies readonly [string, Address, boolean, boolean][]) {
  test(`shows and saves only the ${text ? 'text' : 'structured'} clinic address when the Location address has ${variant}`, async () => {
    const { container } = await renderGpccmp({
      location: { ...clinicLocation, address }
    });
    await selectTab(container, 'practitioner');
    expect(
      Boolean(queryItem(container, 'practitioner-clinicdetails-address'))
    ).toBe(structured);
    expect(
      Boolean(queryItem(container, 'practitioner-clinicdetails-addresstext'))
    ).toBe(text);
    const expectedLines = address.line
      ? [{ valueString: '1 Clinic Road, Suite 2' }]
      : [];
    const textPath = [
      'container',
      'practitioner',
      'practitioner-clinicdetails'
    ];
    // Raw population may retain disabled alternatives. Persistence follows enabled precedence.
    expect(
      answerAt(
        clinicAddressPath,
        'practitioner-clinicdetails-address-streetaddress'
      ) ?? []
    ).toEqual(expectedLines);
    expect(
      answerAt(textPath, 'practitioner-clinicdetails-addresstext') ?? []
    ).toEqual(address.text ? [{ valueString: 'Clinic written address' }] : []);
    expect(
      answerAt(
        clinicAddressPath,
        'practitioner-clinicdetails-address-streetaddress',
        responseForPersistence()
      ) ?? []
    ).toEqual(structured ? expectedLines : []);
    expect(
      answerAt(
        textPath,
        'practitioner-clinicdetails-addresstext',
        responseForPersistence()
      ) ?? []
    ).toEqual(text ? [{ valueString: 'Clinic written address' }] : []);
    if (structured)
      expect(
        await getInputText(
          container,
          'practitioner-clinicdetails-address-streetaddress'
        )
      ).toBe(address.line ? '1 Clinic Road, Suite 2' : '');
    if (text)
      expect(
        await getInputText(container, 'practitioner-clinicdetails-addresstext')
      ).toBe('Clinic written address');
  });
}

for (const fixed of [true, false, undefined]) {
  test(`${fixed === true ? 'hides home address details and leaves them out of the saved response' : 'shows and saves home address details'} when the no-fixed-address flag is ${fixed === undefined ? 'absent' : String(fixed)}`, async () => {
    const { container } = await renderGpccmp({
      patient: {
        ...patient,
        address: [
          {
            use: 'home',
            type: 'physical',
            line: ['9 Home Road'],
            city: 'Sydney',
            state: 'NSW',
            postalCode: '2000',
            ...(fixed === undefined
              ? {}
              : {
                  extension: [
                    {
                      url: 'http://hl7.org.au/fhir/StructureDefinition/no-fixed-address',
                      valueBoolean: fixed
                    }
                  ]
                })
          }
        ]
      }
    });
    const details = 'patient-contact-homeaddress-details';
    const path = [
      ...patientPath,
      'patient-contact',
      'patient-contact-homeaddress',
      details
    ];
    expect(Boolean(queryItem(container, details))).toBe(fixed !== true);
    expect(answerAt(path, `${details}-streetaddress`)).toEqual([
      { valueString: '9 Home Road' }
    ]);
    expect(
      answerAt(path, `${details}-streetaddress`, responseForPersistence()) ?? []
    ).toEqual(fixed === true ? [] : [{ valueString: '9 Home Road' }]);
    if (fixed !== true)
      expect(await getInputText(container, `${details}-streetaddress`)).toBe(
        '9 Home Road'
      );
    await expect(
      inputText(
        container,
        'patient-contact-homeaddress-nofixedaddress',
        'false'
      )
    ).rejects.toThrow(/read.only|disabled|protected/i);
    expect(Boolean(queryItem(container, details))).toBe(fixed !== true);
  });
}
