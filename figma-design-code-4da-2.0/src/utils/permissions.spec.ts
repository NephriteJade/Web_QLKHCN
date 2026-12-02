import { describe, expect, it } from "vitest";
import type { User } from "@src/types";
import {
  canEditOwnedRecord,
  recordInvolvesUser,
  stripAcademicTitle,
} from "./permissions";

const teacher = {
  fullName: "PGS. TS. Trần Thu Hương",
  username: "teacher",
  code: "GV0012",
} as Pick<User, "fullName" | "username" | "code">;

const student = {
  fullName: "Lê Văn Nam",
  username: "student",
  code: "21020001",
} as Pick<User, "fullName" | "username" | "code">;

describe("stripAcademicTitle", () => {
  it("removes stacked academic titles", () => {
    expect(stripAcademicTitle("PGS. TS. Trần Thu Hương")).toBe(
      "Trần Thu Hương",
    );
    expect(stripAcademicTitle("GS. TS. Vũ Đình Lãm")).toBe("Vũ Đình Lãm");
  });
});

describe("recordInvolvesUser", () => {
  it("matches the current teacher inside a titled member list", () => {
    expect(
      recordInvolvesUser(teacher, [
        "Lê Thu Hà, PGS. TS. Trần Thu Hương, Nguyễn Hà My",
      ]),
    ).toBe(true);
  });

  it("matches a single-titled supervisor", () => {
    expect(
      recordInvolvesUser(teacher, [
        "Phó giáo sư Lê Thu Hà; Tiến sĩ Trần Quốc Huy",
      ]),
    ).toBe(false);
    expect(
      recordInvolvesUser(teacher, ["ThS. Trần Thu Hương"]),
    ).toBe(true);
  });

  it("matches a student by full name or student code", () => {
    expect(
      recordInvolvesUser(student, ["Nguyễn Bảo Ngọc, Lê Văn Nam"]),
    ).toBe(true);
    expect(recordInvolvesUser(student, ["21020001"])).toBe(true);
    expect(recordInvolvesUser(student, ["Nguyễn Bảo Ngọc"])).toBe(false);
  });
});

describe("canEditOwnedRecord", () => {
  it("only lets a student edit their own not-submitted or supplement records", () => {
    expect(canEditOwnedRecord("student", true, undefined)).toBe(true);
    expect(canEditOwnedRecord("student", true, "supplement")).toBe(true);
    expect(canEditOwnedRecord("student", true, "pending")).toBe(false);
    expect(canEditOwnedRecord("student", true, "approved")).toBe(false);
    expect(canEditOwnedRecord("student", false, "supplement")).toBe(false);
  });

  it("locks a teacher's records after approval", () => {
    expect(canEditOwnedRecord("teacher", true, undefined)).toBe(true);
    expect(canEditOwnedRecord("teacher", true, "pending")).toBe(true);
    expect(canEditOwnedRecord("teacher", true, "approved")).toBe(false);
    expect(canEditOwnedRecord("teacher", false, "pending")).toBe(false);
  });

  it("always allows an admin to edit any record", () => {
    expect(canEditOwnedRecord("admin", false, "approved")).toBe(true);
  });
});
