import { trData, type Language, type TranslationDictionary } from "@/i18n/translations";
import type { User } from "@/types";
import { BlackUserAvatar } from "../dashboard-icons";

interface ProfileModalProps {
  isOpen: boolean;
  user: User;
  roleLabel: string;
  permissionLabel: string;
  lang: Language;
  t: TranslationDictionary;
  onClose: () => void;
  onEditSelfProfile: () => void;
}

export function ProfileModal({
  isOpen,
  user,
  roleLabel,
  permissionLabel,
  lang,
  t,
  onClose,
  onEditSelfProfile,
}: ProfileModalProps) {
  if (!isOpen) return null;

  return (
    <div className="confirm-dialog-backdrop" onClick={onClose}>
      <div className="confirm-dialog-card profile-dialog-card" onClick={(e) => e.stopPropagation()}>
        <div className="profile-modal-head">
          <BlackUserAvatar size={50} />
          <div>
            <h3 className="profile-modal-name">{trData(user.fullName, lang) || "Name"}</h3>
            <span className="profile-modal-email">
              {user.code || "NumberID"} - {user.email || `${user.code}@vju.ac.vn`}
            </span>
            <span className="profile-modal-role">{roleLabel}</span>
          </div>
        </div>

        <div className="record-fields-grid profile-modal-grid">
          <div className="record-field-item">
            <span className="record-field-label">{t.staffCode}</span>
            <span className="record-field-value">{user.code || "AD-001"}</span>
          </div>
          <div className="record-field-item">
            <span className="record-field-label">{t.workUnit}</span>
            <span className="record-field-value">
              {trData(user.department, lang) || trData("Trường Đại học Việt Nhật", lang)}
            </span>
          </div>
          <div className="record-field-item">
            <span className="record-field-label">{t.accountStatus}</span>
            <span className="record-field-value vju-text-success">● {t.activeStatus}</span>
          </div>
          <div className="record-field-item">
            <span className="record-field-label">{t.systemPermission}</span>
            <span className="record-field-value">{permissionLabel}</span>
          </div>
        </div>

        <div className="dialog-actions-end">
          <button type="button" className="btn-modal-cancel" onClick={onClose}>
            {t.close}
          </button>
          <button type="button" className="btn-modal-submit" onClick={onEditSelfProfile}>
            {t.permissions.editOwnProfile}
          </button>
        </div>
      </div>
    </div>
  );
}
