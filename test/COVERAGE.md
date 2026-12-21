# Population coverage

How the GP CCMP Questionnaire's population inputs are tested: 15 FHIR queries, 4 launch contexts,
7 population contexts and 71 initial expressions. Each initial expression has at least one test that
checks the value it puts in the form. `clinicalQueryResponses.test.tsx` fails if this table stops
listing exactly the Questionnaire's initial expressions.

Clinical responses are fixtures; no test calls a clinical server. Terminology is live (Ontoserver).
Server-side create and versioned update of the saved response belong to the GP CCMP Inferno kit.
The Questionnaire defines no extraction, so there are no extraction or writeback tests.

## Tests

The tables below refer to tests by these short names.

**Value tests** mount the form and check the value each item shows or saves.

| Short name | File | Test |
|---|---|---|
| patient details | `population.test.tsx` | populates patient details |
| no fixed address | `population.test.tsx` | populates the no-fixed-address flag from the patient and hides the home address details |
| practitioner and clinic details | `population.test.tsx` | populates practitioner and clinic details |
| conditions | `population.test.tsx` | populates recorded conditions |
| allergies | `population.test.tsx` | populates recorded allergies |
| medications | `population.test.tsx` | populates recorded medications |
| height | `population.test.tsx` | shows the last height result |
| weight | `population.test.tsx` | shows the last weight result |
| BMI | `population.test.tsx` | shows the last BMI result calculated from the last height and weight |
| waist circumference | `population.test.tsx` | shows the last waist circumference result |
| pulse rate | `population.test.tsx` | shows the last pulse rate result |
| pulse rhythm | `population.test.tsx` | shows the last pulse rhythm result |
| oxygen saturation | `population.test.tsx` | shows the last oxygen saturation result |
| blood pressure | `population.test.tsx` | shows the last blood pressure result |
| smoking status | `population.test.tsx` | shows the last smoking status result |
| alcohol status | `population.test.tsx` | shows the last alcohol consumption status result |
| earlier plans | `population.test.tsx` | populates plan type, last completed date and in-progress status from earlier plans (`plan-type` = Review) |
| no birth date | `ageAndAddressVisibility.test.tsx` | leaves the age blank and hides My Aged Care when the patient has no birth date |
| partial birth date | `ageAndAddressVisibility.test.tsx` | on _today_ shows age _age_ for the partial birth date _date_ and My Aged Care only from 50 |
| clinic address variants | `ageAndAddressVisibility.test.tsx` | shows and saves only the text or structured clinic address when the Location address has lines only, text only, both or neither |
| practitioner calculations | `calculation.test.tsx` | calculates practitioner name, phones, emails and provider numbers |

**Query tests** are in `clinicalQueryResponses.test.tsx`. Empty and failed-request tests run
population without mounting the form, because the toolkit wrapper fails the render on any rejected
request. Each one checks that only that query's items change.

| Short name | Test |
|---|---|
| requests | sends each of the 16 clinical requests exactly once |
| full scenario | fills every query-fed item in the full scenario |
| empty _query_ | empty _query_ response changes only its items |
| failed _query_ | failed _query_ request leaves only its items empty |
| encounter | accepts an encounter launch context, which no answer or request depends on |
| saved response | saves a QuestionnaireResponse with the required elements and the Questionnaire's structure |

The IG's "Review vs New" check: **earlier plans** (Review) and **empty
GPCCMPLatestCompletedAmended** (New).

## Queries

Every query is checked by **requests** (each sent exactly once, with the exact URL) and by
**full scenario** (every item it feeds gets a value).

| Query | Value tests | Empty and failed tests |
|---|---|---|
| `GPCCMPLatest` | earlier plans | `empty GPCCMPLatest` (`plan-inprogress` = false), `failed GPCCMPLatest` |
| `GPCCMPLatestCompletedAmended` | earlier plans | `empty GPCCMPLatestCompletedAmended` (`plan-type` = New), `failed GPCCMPLatestCompletedAmended` |
| `PractitionerRoleLocation` | practitioner and clinic details, clinic address variants | `empty PractitionerRoleLocation`, `failed PractitionerRoleLocation` |
| `Condition` | conditions | `empty Condition`, `failed Condition` |
| `AllergyIntolerance` | allergies | `empty AllergyIntolerance`, `failed AllergyIntolerance` |
| `MedicationStatement` | medications | `empty MedicationStatement`, `failed MedicationStatement` |
| `ObsBodyHeight` | height, BMI | `empty ObsBodyHeight`, `failed ObsBodyHeight` |
| `ObsBodyWeight` | weight, BMI | `empty ObsBodyWeight`, `failed ObsBodyWeight` |
| `ObsWaistCircumference` | waist circumference | `empty ObsWaistCircumference`, `failed ObsWaistCircumference` |
| `ObsPulseRate` | pulse rate | `empty ObsPulseRate`, `failed ObsPulseRate` |
| `ObsPulseRhythm` | pulse rhythm | `empty ObsPulseRhythm`, `failed ObsPulseRhythm` |
| `ObsOxygenSaturation` | oxygen saturation | `empty ObsOxygenSaturation`, `failed ObsOxygenSaturation` |
| `ObsBloodPressure` | blood pressure | `empty ObsBloodPressure`, `failed ObsBloodPressure` |
| `ObsSmokingStatus` | smoking status | `empty ObsSmokingStatus`, `failed ObsSmokingStatus` |
| `ObsAlcoholStatus` | alcohol status | `empty ObsAlcoholStatus`, `failed ObsAlcoholStatus` |

## Launch contexts

| Context | What reads it | Tests |
|---|---|---|
| `patient` | 29 initial expressions, every query URL | patient details, no fixed address; every query and request test |
| `user` | `practitioner-name` calculation; saved response `author` | practitioner calculations; saved response |
| `gpccmppractitionerrole` | Read as `PractitionerRole/{id}`; `PractitionerRoleLocation` URL; practitioner phone, email and provider-number calculations | requests; `failed PractitionerRole launch-context read`; practitioner calculations |
| `encounter` | Copied to `QuestionnaireResponse.encounter`; no item or query reads it | encounter |

## Population contexts

| Context | Source | Tests |
|---|---|---|
| `MedicareNumberArray` | `%patient` | patient details |
| `HomeAddressArray` | `%patient` | patient details, no fixed address |
| `PostalAddressArray` | `%patient` | patient details |
| `ContactsArray` | `%patient` | patient details |
| `ConditionArray` | `Condition` | conditions; empty and failed Condition |
| `AllergyIntoleranceArray` | `AllergyIntolerance` | allergies; empty and failed AllergyIntolerance |
| `MedicationStatementArray` | `MedicationStatement` | medications; empty and failed MedicationStatement |

## Initial expressions

| Item | Source | Value test | Empty and failed tests |
|---|---|---|---|
| `patient-name` | `%patient` | patient details | — |
| `patient-preferredname` | `%patient` | patient details | — |
| `patient-preferredpronouns` | `%patient` | patient details | — |
| `patient-dob` | `%patient` | patient details | — |
| `patient-age` | `%patient` | patient details, partial birth date | no birth date |
| `patient-sexatbirth` | `%patient` | patient details | — |
| `patient-genderidentity` | `%patient` | patient details | — |
| `patient-firstnationsstatus` | `%patient` | patient details | — |
| `patient-ctg` | `%patient` | patient details | — |
| `patient-medicare-number` | `%patient` via `%MedicareNumberArray` | patient details | — |
| `patient-medicare-referencenumber` | `%patient` via `%MedicareNumberArray` | patient details | — |
| `patient-medicare-expiry` | `%patient` via `%MedicareNumberArray` | patient details | — |
| `patient-contact-homephone` | `%patient` | patient details | — |
| `patient-contact-mobilephone` | `%patient` | patient details | — |
| `patient-contact-email` | `%patient` | patient details | — |
| `patient-contact-homeaddress-nofixedaddress` | `%patient` via `%HomeAddressArray` | no fixed address | — |
| `patient-contact-homeaddress-details-streetaddress` | `%patient` via `%HomeAddressArray` | patient details, no fixed address | — |
| `patient-contact-homeaddress-details-city` | `%patient` via `%HomeAddressArray` | patient details | — |
| `patient-contact-homeaddress-details-state` | `%patient` via `%HomeAddressArray` | patient details | — |
| `patient-contact-homeaddress-details-postcode` | `%patient` via `%HomeAddressArray` | patient details | — |
| `patient-contact-postaladdress-purpose` | `%patient` via `%PostalAddressArray` | patient details | — |
| `patient-contact-postaladdress-streetaddress` | `%patient` via `%PostalAddressArray` | patient details | — |
| `patient-contact-postaladdress-city` | `%patient` via `%PostalAddressArray` | patient details | — |
| `patient-contact-postaladdress-state` | `%patient` via `%PostalAddressArray` | patient details | — |
| `patient-contact-postaladdress-postcode` | `%patient` via `%PostalAddressArray` | patient details | — |
| `patient-contacts-role` | `%patient` via `%ContactsArray` | patient details | — |
| `patient-contacts-name` | `%patient` via `%ContactsArray` | patient details | — |
| `patient-contacts-phone` | `%patient` via `%ContactsArray` | patient details | — |
| `patient-contacts-email` | `%patient` via `%ContactsArray` | patient details | — |
| `practitioner-clinicdetails-name` | `PractitionerRoleLocation` | practitioner and clinic details | empty PractitionerRoleLocation, failed PractitionerRoleLocation |
| `practitioner-clinicdetails-address-streetaddress` | `PractitionerRoleLocation` | practitioner and clinic details | empty PractitionerRoleLocation, failed PractitionerRoleLocation |
| `practitioner-clinicdetails-address-city` | `PractitionerRoleLocation` | practitioner and clinic details | empty PractitionerRoleLocation, failed PractitionerRoleLocation |
| `practitioner-clinicdetails-address-state` | `PractitionerRoleLocation` | practitioner and clinic details | empty PractitionerRoleLocation, failed PractitionerRoleLocation |
| `practitioner-clinicdetails-address-postcode` | `PractitionerRoleLocation` | practitioner and clinic details | empty PractitionerRoleLocation, failed PractitionerRoleLocation |
| `practitioner-clinicdetails-addresstext` | `PractitionerRoleLocation` | clinic address variants (text only, both) | — (the full scenario has no address text, so empty and failed change nothing) |
| `clinicaldetails-problemsdiagnoses-recordedproblems-condition` | `Condition` via `%ConditionArray` | conditions | empty Condition, failed Condition |
| `clinicaldetails-problemsdiagnoses-recordedproblems-clinicalstatus` | `Condition` via `%ConditionArray` | conditions | empty Condition, failed Condition |
| `clinicaldetails-problemsdiagnoses-recordedproblems-onsetdate` | `Condition` via `%ConditionArray` | conditions | empty Condition, failed Condition |
| `clinicaldetails-problemsdiagnoses-recordedproblems-abatementdate` | `Condition` via `%ConditionArray` | conditions | empty Condition, failed Condition |
| `clinicaldetails-allergies-recordedallergies-substance` | `AllergyIntolerance` via `%AllergyIntoleranceArray` | allergies | empty AllergyIntolerance, failed AllergyIntolerance |
| `clinicaldetails-allergies-recordedallergies-status` | `AllergyIntolerance` via `%AllergyIntoleranceArray` | allergies | empty AllergyIntolerance, failed AllergyIntolerance |
| `clinicaldetails-allergies-recordedallergies-manifestation` | `AllergyIntolerance` via `%AllergyIntoleranceArray` | allergies | empty AllergyIntolerance, failed AllergyIntolerance |
| `clinicaldetails-allergies-recordedallergies-comment` | `AllergyIntolerance` via `%AllergyIntoleranceArray` | allergies | empty AllergyIntolerance, failed AllergyIntolerance |
| `clinicaldetails-medications-recordedmedications-medication` | `MedicationStatement` via `%MedicationStatementArray` | medications | empty MedicationStatement, failed MedicationStatement |
| `clinicaldetails-medications-recordedmedications-status` | `MedicationStatement` via `%MedicationStatementArray` | medications | empty MedicationStatement, failed MedicationStatement |
| `clinicaldetails-medications-recordedmedications-dosage` | `MedicationStatement` via `%MedicationStatementArray` | medications | empty MedicationStatement, failed MedicationStatement |
| `clinicaldetails-medications-recordedmedications-indication` | `MedicationStatement` via `%MedicationStatementArray` | medications | empty MedicationStatement, failed MedicationStatement |
| `clinicaldetails-medications-recordedmedications-comment` | `MedicationStatement` via `%MedicationStatementArray` | medications | empty MedicationStatement, failed MedicationStatement |
| `clinicaldetails-observations-maingrid-height-lastresultvalue` | `ObsBodyHeight` | height, BMI | empty ObsBodyHeight, failed ObsBodyHeight |
| `clinicaldetails-observations-maingrid-height-lastresultdate` | `ObsBodyHeight` | height | empty ObsBodyHeight, failed ObsBodyHeight |
| `clinicaldetails-observations-maingrid-weight-lastresultvalue` | `ObsBodyWeight` | weight, BMI | empty ObsBodyWeight, failed ObsBodyWeight |
| `clinicaldetails-observations-maingrid-weight-lastresultdate` | `ObsBodyWeight` | weight | empty ObsBodyWeight, failed ObsBodyWeight |
| `clinicaldetails-observations-maingrid-bmi-lastresultvalue` | `ObsBodyWeight`, `ObsBodyHeight` | BMI | empty ObsBodyWeight, failed ObsBodyWeight; empty ObsBodyHeight, failed ObsBodyHeight |
| `clinicaldetails-observations-maingrid-waistcircumference-lastresultvalue` | `ObsWaistCircumference` | waist circumference | empty ObsWaistCircumference, failed ObsWaistCircumference |
| `clinicaldetails-observations-maingrid-waistcircumference-lastresultdate` | `ObsWaistCircumference` | waist circumference | empty ObsWaistCircumference, failed ObsWaistCircumference |
| `clinicaldetails-observations-maingrid-pulserate-lastresultvalue` | `ObsPulseRate` | pulse rate | empty ObsPulseRate, failed ObsPulseRate |
| `clinicaldetails-observations-maingrid-pulserate-lastresultdate` | `ObsPulseRate` | pulse rate | empty ObsPulseRate, failed ObsPulseRate |
| `clinicaldetails-observations-maingrid-pulserhythm-lastresultvalue` | `ObsPulseRhythm` | pulse rhythm | empty ObsPulseRhythm, failed ObsPulseRhythm |
| `clinicaldetails-observations-maingrid-pulserhythm-lastresultdate` | `ObsPulseRhythm` | pulse rhythm | empty ObsPulseRhythm, failed ObsPulseRhythm |
| `clinicaldetails-observations-maingrid-oxygensaturation-lastresultvalue` | `ObsOxygenSaturation` | oxygen saturation | empty ObsOxygenSaturation, failed ObsOxygenSaturation |
| `clinicaldetails-observations-maingrid-oxygensaturation-lastresultdate` | `ObsOxygenSaturation` | oxygen saturation | empty ObsOxygenSaturation, failed ObsOxygenSaturation |
| `clinicaldetails-observations-bpgrid-bp-lastresultvaluesystolic` | `ObsBloodPressure` | blood pressure | empty ObsBloodPressure, failed ObsBloodPressure |
| `clinicaldetails-observations-bpgrid-bp-lastresultvaluediastolic` | `ObsBloodPressure` | blood pressure | empty ObsBloodPressure, failed ObsBloodPressure |
| `clinicaldetails-observations-bpgrid-bp-lastresultdate` | `ObsBloodPressure` | blood pressure | empty ObsBloodPressure, failed ObsBloodPressure |
| `clinicaldetails-observations-substanceusegrid-smokingstatus-lastresultvalue` | `ObsSmokingStatus` | smoking status | empty ObsSmokingStatus, failed ObsSmokingStatus |
| `clinicaldetails-observations-substanceusegrid-smokingstatus-lastresultdate` | `ObsSmokingStatus` | smoking status | empty ObsSmokingStatus, failed ObsSmokingStatus |
| `clinicaldetails-observations-substanceusegrid-alcoholstatus-lastresultvalue` | `ObsAlcoholStatus` | alcohol status | empty ObsAlcoholStatus, failed ObsAlcoholStatus |
| `clinicaldetails-observations-substanceusegrid-alcoholstatus-lastresultdate` | `ObsAlcoholStatus` | alcohol status | empty ObsAlcoholStatus, failed ObsAlcoholStatus |
| `plan-type` | `GPCCMPLatestCompletedAmended` | earlier plans | empty GPCCMPLatestCompletedAmended, failed GPCCMPLatestCompletedAmended |
| `plan-lastcompleteddate` | `GPCCMPLatestCompletedAmended` | earlier plans | empty GPCCMPLatestCompletedAmended, failed GPCCMPLatestCompletedAmended |
| `plan-inprogress` | `GPCCMPLatest` | earlier plans | empty GPCCMPLatest, failed GPCCMPLatest |
