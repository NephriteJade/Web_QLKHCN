import { describe, expect, it } from "vitest";
import { TRANSLATIONS, trData } from "@/i18n/translations";
import { ApiError } from "@/lib/api/client";
import { errorMessage } from "@/lib/errors";

describe("i18n VI/EN/JA & RFC 7807 Error Mapping", () => {
  it("maps domain ProblemDetail error codes to clear Vietnamese messages", () => {
    expect(errorMessage(new ApiError("Bad", 401, "INVALID_CREDENTIALS"))).toMatch(/mật khẩu/i);
    expect(errorMessage(new ApiError("Locked", 403, "ACCOUNT_LOCKED"))).toMatch(/tạm khóa/i);
    expect(errorMessage(new ApiError("CSRF", 403, "CSRF_INVALID"))).toMatch(/CSRF/i);
    expect(errorMessage(new ApiError("Denied", 403, "PERMISSION_DENIED"))).toMatch(/quyền/i);
    expect(errorMessage(new ApiError("Self", 409, "CANNOT_DELETE_SELF"))).toMatch(/chính mình/i);
    expect(errorMessage(new ApiError("LastAdmin", 409, "LAST_SYSTEM_ADMIN"))).toMatch(/cuối cùng/i);
    expect(errorMessage(new ApiError("Large", 413, "FILE_TOO_LARGE"))).toMatch(/10 MB/i);
  });

  it("provides complete synchronized dictionaries across VI, EN, and JA", () => {
    const viKeys = Object.keys(TRANSLATIONS.vi).sort();
    expect(Object.keys(TRANSLATIONS.en).sort()).toEqual(viKeys);
    expect(Object.keys(TRANSLATIONS.ja).sort()).toEqual(viKeys);

    expect(trData("Quản trị viên", "en")).toBe("Administrator");
    expect(trData("Quản trị viên", "ja")).toBe("管理者");
    expect(trData("PGS. TS. Trần Thu Hương", "en")).toBe("Assoc. Prof. Dr. Trần Thu Hương");
    expect(trData("Tiến sĩ Trần Quốc Huy", "ja")).toBe("博士 Trần Quốc Huy");
  });
});
