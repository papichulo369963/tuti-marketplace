// Calls for the team's panel. The team signs in apart from the people who buy and sell.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { request } from "../data/http";
import type { Claim, Me, Order, Product } from "../data/types";

const KEY = "tuti.team";
let token: string | null = null;

type Step = { status: string; tx_id: string; at: string };
export type Settlement = { network: string; vault_id: string; status: string; steps: Step[] };
export type TeamOrder = Omit<Order, "delivery_code" | "qr_payload" | "role" | "counterpart"> & {
  buyer_handle: string;
  seller_handle: string;
  settlement?: Settlement;
};
export type TeamClaim = Claim & { can_decide: boolean; order: TeamOrder; decided_by?: string; appeal_decided_by?: string };
export type TeamPerson = Me & { id: string; blocked: boolean; sample: boolean };
export type TeamListing = Product & { reports: string[] };
export type LogRow = { at: string; actor: string; action: string; target: string; detail: string };
export type Payment = {
  mode: "simulated" | "solana";
  network: string;
  ready: boolean;
  problem?: string;
  program?: string;
  operator?: string;
  operator_sol?: number | null;
};
export type Overview = {
  member: string;
  payment: Payment;
  data_survives_restart: boolean;
  money_held_bob: number;
  orders_held: number;
  sales_done: number;
  fees_bob: number;
  people: number;
  claims_to_decide: number;
  appeals_to_decide: number;
  reports_open: number;
};
export type Decision = { kind: "refund" | "release" | "split"; buyer_bob: number; explanation: string };

const get = <T>(path: string) => request<T>(`/admin${path}`, { token });
const send = (path: string, body: unknown = {}) => request(`/admin${path}`, { method: "POST", body, token });

export const teamApi = {
  /** True if this browser still has a session of the team. */
  async restore(): Promise<boolean> {
    token = await AsyncStorage.getItem(KEY).catch(() => null);
    return token !== null;
  },
  async login(name: string, password: string): Promise<void> {
    token = (await request<{ token: string }>("/admin/login", { method: "POST", body: { name, password } })).token;
    await AsyncStorage.setItem(KEY, token).catch(() => undefined);
  },
  leave(): void {
    token = null;
    AsyncStorage.removeItem(KEY).catch(() => undefined);
  },
  overview: () => get<Overview>("/overview"),
  claims: async () => (await get<{ claims: TeamClaim[] }>("/claims")).claims,
  orders: async () => (await get<{ orders: TeamOrder[] }>("/orders")).orders,
  listings: async () => (await get<{ products: TeamListing[] }>("/listings")).products,
  people: async () => (await get<{ people: TeamPerson[] }>("/people")).people,
  log: async () => (await get<{ log: LogRow[] }>("/log")).log,
  decide: (claimId: string, d: Decision) => send(`/claims/${claimId}/decide`, d),
  decideAppeal: (claimId: string, d: Decision) => send(`/claims/${claimId}/decide-appeal`, d),
  reviewListing: (productId: string, action: "take-down" | "restore" | "dismiss") => send(`/listings/${productId}/${action}`),
  block: (handle: string, blocked: boolean) => send(`/people/${encodeURIComponent(handle)}/block`, { blocked }),
};
