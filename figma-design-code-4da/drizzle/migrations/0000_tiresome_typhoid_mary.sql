CREATE TABLE "attachments" (
	"id" text PRIMARY KEY NOT NULL,
	"original_name" text NOT NULL,
	"mime_type" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"storage_key" text NOT NULL,
	"sha256" text NOT NULL,
	"uploaded_by_user_id" text,
	"created_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"actor_user_id" text,
	"actor_code" text DEFAULT 'SYSTEM' NOT NULL,
	"action" text NOT NULL,
	"module_key" text NOT NULL,
	"target_id" text NOT NULL,
	"summary" text NOT NULL,
	"detail_json" text,
	"created_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text,
	"role_target" text,
	"title" text NOT NULL,
	"content" text NOT NULL,
	"category" text DEFAULT 'Hệ thống' NOT NULL,
	"target_view" text,
	"is_read" boolean DEFAULT false NOT NULL,
	"i18n_json" text,
	"created_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "password_reset_otps" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text,
	"account" text NOT NULL,
	"otp_hash" text NOT NULL,
	"reset_token" text,
	"attempts" integer DEFAULT 0 NOT NULL,
	"expires_at" text NOT NULL,
	"consumed_at" text,
	"created_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "role_permissions" (
	"id" text PRIMARY KEY NOT NULL,
	"role" text NOT NULL,
	"scope" text DEFAULT 'GLOBAL' NOT NULL,
	"module_key" text NOT NULL,
	"can_create" boolean DEFAULT false NOT NULL,
	"can_edit" boolean DEFAULT false NOT NULL,
	"can_delete" boolean DEFAULT false NOT NULL,
	"can_approve" boolean DEFAULT false NOT NULL,
	"updated_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_permission_overrides" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"role_override" text,
	"scope" text DEFAULT 'UNIT' NOT NULL,
	"module_key" text NOT NULL,
	"can_create" boolean DEFAULT false NOT NULL,
	"can_edit" boolean DEFAULT false NOT NULL,
	"can_delete" boolean DEFAULT false NOT NULL,
	"can_approve" boolean DEFAULT false NOT NULL,
	"updated_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"role" text NOT NULL,
	"expires_at" text NOT NULL,
	"revoked_at" text,
	"user_agent" text DEFAULT '',
	"created_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"stt" text DEFAULT '01' NOT NULL,
	"username" text NOT NULL,
	"code" text NOT NULL,
	"email" text NOT NULL,
	"full_name" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" text DEFAULT 'student' NOT NULL,
	"role_title" text DEFAULT 'Sinh viên' NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"department" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"avatar_url" text,
	"google_subject" text,
	"last_login_at" text,
	"anonymized_at" text,
	"notes" text DEFAULT '',
	"created_at" text DEFAULT now() NOT NULL,
	"updated_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bachelor_theses" (
	"id" text PRIMARY KEY NOT NULL,
	"stt" text NOT NULL,
	"student_code" text DEFAULT '',
	"student_name" text NOT NULL,
	"capstone_name" text NOT NULL,
	"status" text DEFAULT 'doing' NOT NULL,
	"status_text" text DEFAULT 'Đang thực hiện' NOT NULL,
	"class_cohort" text NOT NULL,
	"class_name" text DEFAULT '',
	"cohort" text DEFAULT '',
	"program" text NOT NULL,
	"assign_date" text DEFAULT '',
	"supervisor_date" text DEFAULT '',
	"expected_end_date" text DEFAULT '',
	"progress_percent" integer DEFAULT 0 NOT NULL,
	"supervisor" text NOT NULL,
	"language" text DEFAULT 'Tiếng Việt',
	"notes" text DEFAULT '',
	"approval_status" text,
	"approval_note" text DEFAULT '',
	"approval_updated_at" text,
	"submitted_by" text,
	"approved_by" text,
	"owner_user_id" text,
	"attachment_json" text,
	"created_at" text DEFAULT now() NOT NULL,
	"updated_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "certificates" (
	"id" text PRIMARY KEY NOT NULL,
	"stt" text NOT NULL,
	"lecturer_code" text DEFAULT '',
	"full_name" text NOT NULL,
	"dob" text DEFAULT '',
	"birth_place" text DEFAULT '',
	"gender" text DEFAULT 'Nam',
	"unit" text DEFAULT '',
	"academic_degree" text DEFAULT 'Tiến sĩ',
	"major" text NOT NULL,
	"entry_year" integer DEFAULT 2020 NOT NULL,
	"cert_number" text DEFAULT '',
	"cert_types" text DEFAULT '',
	"issue_date" text DEFAULT '',
	"issued_by" text DEFAULT '',
	"cert_status" text DEFAULT '',
	"notes" text DEFAULT '',
	"pedagogy_cert" text DEFAULT '',
	"manager_cert" text DEFAULT '',
	"it_basic_cert" text DEFAULT '',
	"it_advanced_cert" text DEFAULT '',
	"approval_status" text,
	"approval_note" text DEFAULT '',
	"approval_updated_at" text,
	"submitted_by" text,
	"approved_by" text,
	"owner_user_id" text,
	"attachment_json" text,
	"created_at" text DEFAULT now() NOT NULL,
	"updated_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "conferences" (
	"id" text PRIMARY KEY NOT NULL,
	"stt" text NOT NULL,
	"conference" text NOT NULL,
	"organizer" text DEFAULT '',
	"deadline" text NOT NULL,
	"event_dates" text NOT NULL,
	"location" text NOT NULL,
	"field" text NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"status_text" text DEFAULT 'Chờ giải quyết' NOT NULL,
	"notes" text DEFAULT '',
	"approval_status" text,
	"approval_note" text DEFAULT '',
	"approval_updated_at" text,
	"submitted_by" text,
	"approved_by" text,
	"owner_user_id" text,
	"attachment_json" text,
	"created_at" text DEFAULT now() NOT NULL,
	"updated_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "courses" (
	"id" text PRIMARY KEY NOT NULL,
	"stt" text NOT NULL,
	"name" text NOT NULL,
	"code" text DEFAULT '',
	"level" text DEFAULT 'Thạc sĩ',
	"program" text DEFAULT '',
	"credits" integer DEFAULT 3,
	"academic_year" text DEFAULT '2025-2026',
	"lecturer" text DEFAULT '',
	"co_lecturer" text DEFAULT 'Chưa có đồng hướng dẫn',
	"language" text DEFAULT 'Tiếng Anh',
	"start_date" text DEFAULT '',
	"end_date" text DEFAULT '',
	"status" text DEFAULT 'Đang diễn ra',
	"notes" text DEFAULT '',
	"approval_status" text,
	"approval_note" text DEFAULT '',
	"approval_updated_at" text,
	"submitted_by" text,
	"approved_by" text,
	"owner_user_id" text,
	"attachment_json" text,
	"created_at" text DEFAULT now() NOT NULL,
	"updated_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "faculty_profiles" (
	"id" text PRIMARY KEY NOT NULL,
	"stt" text NOT NULL,
	"lecturer_code" text DEFAULT '',
	"full_name" text NOT NULL,
	"title" text NOT NULL,
	"unit" text DEFAULT '',
	"english_cert" text DEFAULT '',
	"it_cert" text DEFAULT '',
	"lead_books" integer DEFAULT 0 NOT NULL,
	"co_books" integer DEFAULT 0 NOT NULL,
	"phd_advisees" integer DEFAULT 0 NOT NULL,
	"bachelor_advisees" integer DEFAULT 0 NOT NULL,
	"projects_led" integer DEFAULT 0 NOT NULL,
	"passport" text DEFAULT '',
	"approval_status" text,
	"approval_note" text DEFAULT '',
	"approval_updated_at" text,
	"submitted_by" text,
	"approved_by" text,
	"owner_user_id" text,
	"attachment_json" text,
	"created_at" text DEFAULT now() NOT NULL,
	"updated_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "faculty_topics" (
	"id" text PRIMARY KEY NOT NULL,
	"stt" text NOT NULL,
	"code" text NOT NULL,
	"title" text NOT NULL,
	"leader" text NOT NULL,
	"unit" text NOT NULL,
	"duration" text DEFAULT '',
	"evaluation" text DEFAULT 'Chưa xếp loại - Đang thực hiện',
	"members_count" integer DEFAULT 1 NOT NULL,
	"members" text DEFAULT '',
	"topic_type" text DEFAULT 'Đề tài nghiên cứu cấp cơ sở',
	"reward" text DEFAULT 'Chưa có',
	"acceptance_date" text DEFAULT '',
	"project_program" text DEFAULT '',
	"proof_file" text DEFAULT '',
	"approval_status" text,
	"approval_note" text DEFAULT '',
	"approval_updated_at" text,
	"submitted_by" text,
	"approved_by" text,
	"owner_user_id" text,
	"attachment_json" text,
	"created_at" text DEFAULT now() NOT NULL,
	"updated_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "master_theses" (
	"id" text PRIMARY KEY NOT NULL,
	"stt" text NOT NULL,
	"student_code" text DEFAULT '',
	"student_name" text NOT NULL,
	"thesis_name" text NOT NULL,
	"class_cohort" text NOT NULL,
	"degree" text DEFAULT 'Thạc sĩ',
	"program" text NOT NULL,
	"status" text DEFAULT 'doing' NOT NULL,
	"status_text" text DEFAULT 'Đang thực hiện' NOT NULL,
	"defense_date" text DEFAULT '',
	"supervisor" text NOT NULL,
	"co_supervisor" text DEFAULT 'Chưa có đồng hướng dẫn',
	"language" text DEFAULT 'Tiếng Anh',
	"start_date" text DEFAULT '',
	"notes" text DEFAULT '',
	"approval_status" text,
	"approval_note" text DEFAULT '',
	"approval_updated_at" text,
	"submitted_by" text,
	"approved_by" text,
	"owner_user_id" text,
	"attachment_json" text,
	"created_at" text DEFAULT now() NOT NULL,
	"updated_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "overview_tasks" (
	"id" text PRIMARY KEY NOT NULL,
	"stt" text NOT NULL,
	"title" text NOT NULL,
	"department" text NOT NULL,
	"assignee" text NOT NULL,
	"deadline" text NOT NULL,
	"status" text DEFAULT 'processing' NOT NULL,
	"status_text" text DEFAULT 'Đang xử lý' NOT NULL,
	"notes" text DEFAULT '',
	"approval_status" text,
	"approval_note" text DEFAULT '',
	"approval_updated_at" text,
	"submitted_by" text,
	"approved_by" text,
	"owner_user_id" text,
	"attachment_json" text,
	"created_at" text DEFAULT now() NOT NULL,
	"updated_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "phd_candidates" (
	"id" text PRIMARY KEY NOT NULL,
	"stt" text NOT NULL,
	"candidate_code" text DEFAULT '',
	"candidate_name" text NOT NULL,
	"thesis" text NOT NULL,
	"cohort" text NOT NULL,
	"status" text DEFAULT 'doing' NOT NULL,
	"status_text" text DEFAULT 'Đang nghiên cứu' NOT NULL,
	"unit" text NOT NULL,
	"institution" text DEFAULT 'Trường Đại học Việt Nhật',
	"degree" text DEFAULT 'Tiến sĩ',
	"supervisor" text NOT NULL,
	"notes" text DEFAULT '',
	"approval_status" text,
	"approval_note" text DEFAULT '',
	"approval_updated_at" text,
	"submitted_by" text,
	"approved_by" text,
	"owner_user_id" text,
	"attachment_json" text,
	"created_at" text DEFAULT now() NOT NULL,
	"updated_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "publications" (
	"id" text PRIMARY KEY NOT NULL,
	"stt" text NOT NULL,
	"title" text NOT NULL,
	"authors_count" integer DEFAULT 1 NOT NULL,
	"authors" text NOT NULL,
	"journal_type" text NOT NULL,
	"journal_name" text NOT NULL,
	"publish_date" text NOT NULL,
	"semester_year" text DEFAULT 'Học kỳ 1 / 2025-2026',
	"evidence_code" text DEFAULT 'updated' NOT NULL,
	"evidence_code_text" text DEFAULT 'Đã cập nhật' NOT NULL,
	"issn" text DEFAULT '',
	"volume_issue_page" text DEFAULT '',
	"pages" text DEFAULT '',
	"budget" text DEFAULT '',
	"category" text DEFAULT 'KHCN',
	"link" text DEFAULT '',
	"language" text DEFAULT 'Tiếng Anh',
	"topic" text DEFAULT '',
	"research_group" text DEFAULT '',
	"proof_file" text DEFAULT '',
	"notes" text DEFAULT '',
	"approval_status" text,
	"approval_note" text DEFAULT '',
	"approval_updated_at" text,
	"submitted_by" text,
	"approved_by" text,
	"owner_user_id" text,
	"attachment_json" text,
	"created_at" text DEFAULT now() NOT NULL,
	"updated_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "student_research" (
	"id" text PRIMARY KEY NOT NULL,
	"stt" text NOT NULL,
	"topic_code" text DEFAULT '',
	"topic_name" text NOT NULL,
	"level" text DEFAULT 'Cấp trường',
	"field" text DEFAULT '',
	"status" text DEFAULT 'doing' NOT NULL,
	"status_text" text DEFAULT 'Đang thực hiện / Chưa xếp loại' NOT NULL,
	"students" text NOT NULL,
	"class_cohort" text NOT NULL,
	"supervisor" text NOT NULL,
	"report_date" text DEFAULT '',
	"start_date" text DEFAULT '',
	"language" text DEFAULT 'Tiếng Việt',
	"notes" text DEFAULT '',
	"approval_status" text,
	"approval_note" text DEFAULT '',
	"approval_updated_at" text,
	"submitted_by" text,
	"approved_by" text,
	"owner_user_id" text,
	"attachment_json" text,
	"created_at" text DEFAULT now() NOT NULL,
	"updated_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "password_reset_otps" ADD CONSTRAINT "password_reset_otps_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_permission_overrides" ADD CONSTRAINT "user_permission_overrides_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_sessions" ADD CONSTRAINT "user_sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "audit_logs_module_idx" ON "audit_logs" USING btree ("module_key","created_at");--> statement-breakpoint
CREATE INDEX "notifications_user_idx" ON "notifications" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "password_reset_otps_account_idx" ON "password_reset_otps" USING btree ("account");--> statement-breakpoint
CREATE UNIQUE INDEX "role_perm_uq" ON "role_permissions" USING btree ("role","module_key");--> statement-breakpoint
CREATE UNIQUE INDEX "user_perm_override_uq" ON "user_permission_overrides" USING btree ("user_id","module_key");--> statement-breakpoint
CREATE INDEX "user_sessions_user_idx" ON "user_sessions" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "users_username_uq" ON "users" USING btree ("username");--> statement-breakpoint
CREATE UNIQUE INDEX "users_code_uq" ON "users" USING btree ("code");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_uq" ON "users" USING btree ("email");--> statement-breakpoint
CREATE INDEX "users_role_status_idx" ON "users" USING btree ("role","status");