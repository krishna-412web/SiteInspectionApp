import type { Inspection } from '../../types/Inspection';

export type InspectionListRow =
  | { type: 'heading'; id: string; title: string }
  | { type: 'inspection'; id: string; inspection: Inspection };

export function inspectionRows(inspections: Inspection[]): InspectionListRow[] {
  const rows: InspectionListRow[] = [];
  for (const status of ['draft', 'submitted'] as const) {
    const group = inspections
      .filter(item => item.status === status)
      .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
    if (group.length) {
      rows.push({
        type: 'heading',
        id: `heading-${status}`,
        title: `${status === 'draft' ? 'IN PROGRESS' : 'SUBMITTED'} · ${
          group.length
        }`,
      });
      rows.push(
        ...group.map(inspection => ({
          type: 'inspection' as const,
          id: inspection.id,
          inspection,
        })),
      );
    }
  }
  return rows;
}
