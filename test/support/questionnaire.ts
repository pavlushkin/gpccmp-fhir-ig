import type { Questionnaire, QuestionnaireItem } from 'fhir/r4';
import generated from '../../fsh-generated/resources/Questionnaire-GPChronicConditionManagementPlan.json';
import type { ResponseStep } from './response';

export const nodes: {
  item: QuestionnaireItem;
  path: string[];
}[] = [];
function walk(items: QuestionnaireItem[], parent: string[] = []) {
  for (const item of items) {
    const path = [...parent, item.linkId];
    nodes.push({ item, path });
    walk(item.item ?? [], path);
  }
}
walk((generated as Questionnaire).item ?? []);
export function node(id: string) {
  const found = nodes.find((n) => n.item.linkId === id);
  if (!found) throw new Error(`Unknown Questionnaire item ${id}`);
  return found;
}
export function path(
  id: string,
  occurrences: Record<string, number> = {}
): ResponseStep[] {
  return node(id).path.map((linkId) => ({
    linkId,
    occurrence: occurrences[linkId] ?? 0
  }));
}
