import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import type { Response } from "express";

const mocks = vi.hoisted(() => ({
  auth: true,
  db: {} as unknown,
  load: vi.fn(),
  save: vi.fn(),
  remove: vi.fn(),
}));
vi.mock("../../lib/supabase", () => ({ createServerSupabase: () => mocks.db }));
vi.mock("../../middleware/auth", () => ({
  requireAuth: (_r: unknown, res: Response, next: () => void) => {
    if (!mocks.auth) return void res.status(401).end();
    res.locals.userId = "owner";
    next();
  },
  requireMfaIfEnrolled: (_r: unknown, _res: Response, next: () => void) => next(),
}));
vi.mock("../../lib/chileLegalConnections", async (original) => ({
  ...(await original<typeof import("../../lib/chileLegalConnections")>()),
  loadChileLegalConnection: mocks.load,
  saveChileLegalConnection: mocks.save,
  deleteChileLegalConnection: mocks.remove,
}));
import { app } from "../../app";

const PERSONAL = { userId: "owner", orgId: null };
const FIRM = "11111111-1111-4111-8111-111111111111";

/** Answers the two reads resolveWorkspaceFilter makes. */
function membershipDb(member: boolean) {
  return {
    from(table: string) {
      const builder = {
        select: () => builder,
        is: () => builder,
        eq: () => builder,
        maybeSingle: async () => ({
          data: table === "org_members" ? (member ? { org_id: FIRM } : null) : { kind: "team" },
          error: null,
        }),
      };
      return builder;
    },
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.auth = true;
  mocks.db = {};
  mocks.load.mockResolvedValue({ installed: true, enabled: true });
  mocks.save.mockResolvedValue(undefined);
  mocks.remove.mockResolvedValue(undefined);
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("/user/integrations/chile-legal", () => {
  it("reads the Personal switch", async () => {
    mocks.load.mockResolvedValue({ installed: false, enabled: false });
    const res = await request(app).get("/user/integrations/chile-legal");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ installed: false, enabled: false });
    expect(mocks.load).toHaveBeenCalledWith(PERSONAL, mocks.db);
  });

  it("adds or switches the connector and answers with its status", async () => {
    const res = await request(app).patch("/user/integrations/chile-legal").send({ enabled: true });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ installed: true, enabled: true });
    expect(mocks.save).toHaveBeenCalledWith(PERSONAL, true, mocks.db);
  });

  it("refuses a switch that is not a boolean", async () => {
    const res = await request(app).patch("/user/integrations/chile-legal").send({ enabled: "yes" });
    expect(res.status).toBe(400);
    expect(mocks.save).not.toHaveBeenCalled();
  });

  it("removes the connector from the workspace", async () => {
    mocks.load.mockResolvedValue({ installed: false, enabled: false });
    const res = await request(app).delete("/user/integrations/chile-legal");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ installed: false, enabled: false });
    expect(mocks.remove).toHaveBeenCalledWith(PERSONAL, mocks.db);
  });

  it("acts on an organization's workspace the caller belongs to", async () => {
    mocks.db = membershipDb(true);
    await request(app).patch(`/user/integrations/chile-legal?workspace=${FIRM}`).send({ enabled: false });
    expect(mocks.save).toHaveBeenCalledWith({ userId: "owner", orgId: FIRM }, false, mocks.db);
  });

  it("refuses a workspace the caller does not belong to, without touching connections", async () => {
    mocks.db = membershipDb(false);
    for (const res of [
      await request(app).get(`/user/integrations/chile-legal?workspace=${FIRM}`),
      await request(app).patch(`/user/integrations/chile-legal?workspace=${FIRM}`).send({ enabled: true }),
      await request(app).delete(`/user/integrations/chile-legal?workspace=${FIRM}`),
    ]) {
      expect(res.status).toBe(404);
      expect(res.body).toMatchObject({ code: "workspace_not_found" });
    }
    expect(mocks.load).not.toHaveBeenCalled();
    expect(mocks.save).not.toHaveBeenCalled();
    expect(mocks.remove).not.toHaveBeenCalled();
  });

  it("requires sign-in", async () => {
    mocks.auth = false;
    expect((await request(app).get("/user/integrations/chile-legal")).status).toBe(401);
    expect(mocks.load).not.toHaveBeenCalled();
  });
});
