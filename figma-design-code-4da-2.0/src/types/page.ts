import type { FormFieldSchema, ModalTabDef } from "@src/components/common/ModalForm";
// Page-level view contracts shared by the dashboard shell and every screen.
import type { Language, TranslationDictionary } from "@src/i18n/translations";
import type { User } from "./auth";
import type { NavItemKey, WorkflowFields } from "./domain";
import type { ModulePermission, PermissionModuleKey } from "./permission";

export interface ActiveCrudModal {
  title: string;
  tabs?: ModalTabDef[];
  fields: FormFieldSchema[];
  editingStt: string | null;
  initialValues: Record<string, any> | null;
  showUpload?: boolean;
  onSave: (values: Record<string, any>, editingStt: string | null) => void;
}

export interface ActiveDeleteConfirm {
  itemLabel: string;
  onConfirm: () => void;
}

export interface CrudHandle<T extends { stt: string }> {
  items: T[];
  addItem: (record: Omit<T, "stt"> & { stt?: string }) => T;
  updateItem: (stt: string, patch: Partial<T>) => void;
  deleteItem: (stt: string) => void;
}

export interface SharedPageProps {
  user: User;
  currentLang: Language;
  t: TranslationDictionary;
  perm: (moduleKey: PermissionModuleKey) => ModulePermission;
  setCrudModal: (modal: ActiveCrudModal | null) => void;
  setDeleteConfirm: (confirm: ActiveDeleteConfirm | null) => void;
  showToast: (msg: string) => void;
  approveRecord: <T extends WorkflowFields & { stt: string }>(
    item: T,
    crud: { updateItem: (stt: string, patch: Partial<T>) => void },
    setSelected: (updater: (prev: T | null) => T | null) => void,
    label: string,
    targetView: NavItemKey,
  ) => void;
  openSupplementRequest: <T extends WorkflowFields & { stt: string }>(
    item: T,
    crud: { updateItem: (stt: string, patch: Partial<T>) => void },
    setSelected: (updater: (prev: T | null) => T | null) => void,
    label: string,
    targetView: NavItemKey,
  ) => void;
}
