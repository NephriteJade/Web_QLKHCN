import { trData, type Language, type TranslationDictionary } from "@/i18n/translations";
import type { NotificationItem } from "@/types";

export function NotificationDetailModal({
  notification,
  lang,
  t,
  onClose,
}: {
  notification: NotificationItem | null;
  lang: Language;
  t: TranslationDictionary;
  onClose: () => void;
}) {
  if (!notification) return null;
  const title = notification.i18n?.[lang]?.title || trData(notification.title, lang);
  const content = notification.i18n?.[lang]?.content || trData(notification.content, lang);

  return (
    <div className="confirm-dialog-backdrop" onClick={onClose}>
      <div className="confirm-dialog-card dialog-card-left" onClick={(e) => e.stopPropagation()}>
        <div className="notif-detail-head">
          <span className="notif-category-pill">{trData(notification.category, lang)}</span>
          <span className="notif-detail-time">{trData(notification.time, lang)}</span>
        </div>
        <h4 className="notif-detail-title">{title}</h4>
        <p className="notif-detail-body">{content}</p>
        <div className="dialog-actions-end">
          <button type="button" className="btn-modal-cancel" onClick={onClose}>
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}
