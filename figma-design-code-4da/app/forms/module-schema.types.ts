import type { ReactNode } from "react";
import type { DashboardTaskItem } from "@/api/statistics.api";
import type { FormFieldSchema, ModalTabDef } from "@/components/shared/modals/ModalForm";
import type { DetailField, FilterConfig, TableColumn } from "@/components/shared/table/TableList";
import type { Language, TranslationDictionary } from "@/i18n/translations";
import type { OverviewStatistics, User } from "@/types";

export interface CrudModalConfig {
  title: string;
  tabs?: ModalTabDef[];
  fields: FormFieldSchema[];
  editingId: string | null;
  initialValues: Record<string, unknown> | null;
  showUpload?: boolean;
  onSave: (values: Record<string, unknown>, editingId: string | null) => Promise<void>;
}

export interface ModuleViewContext {
  t: TranslationDictionary;
  lang: Language;
  user: User;
  stats?: OverviewStatistics;
  tasks?: DashboardTaskItem[];
}

export interface AcademicModuleDescriptor<T extends { id?: string; stt: string }> {
  breadcrumbLabel: (ctx: ModuleViewContext) => string;
  title: (ctx: ModuleViewContext) => string;
  searchPlaceholder: (ctx: ModuleViewContext) => string;
  searchPredicate: (item: T, q: string, ctx: ModuleViewContext) => boolean;
  filterOptions: (ctx: ModuleViewContext) => { value: string; label: string }[];
  filterPredicate: (item: T, filterVal: string) => boolean;
  columns: (ctx: ModuleViewContext) => TableColumn<T>[];
  detailTitle: (item: T, ctx: ModuleViewContext) => string;
  detailFields: (ctx: ModuleViewContext) => DetailField<T>[];
  topSlot?: (ctx: ModuleViewContext) => ReactNode;
  showApproval?: boolean;
  canEditRow?: (item: T, user: User) => boolean;
  recordLabel: (item: T) => string;
  modalTitleAdd: (ctx: ModuleViewContext) => string;
  modalTitleEdit: (ctx: ModuleViewContext) => string;
  modalTabs: (ctx: ModuleViewContext) => ModalTabDef[];
  showUpload?: boolean;
  initialAddValues: Record<string, unknown>;
  addFields: (ctx: ModuleViewContext) => FormFieldSchema[];
  editFields: (ctx: ModuleViewContext) => FormFieldSchema[];
  normalizePayload: (values: Record<string, unknown>, ctx: ModuleViewContext) => Record<string, unknown>;
}
