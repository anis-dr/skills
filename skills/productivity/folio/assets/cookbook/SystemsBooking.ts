export const buyers = ["Nia", "Sol"] as const;
export type Buyer = typeof buyers[number];
export const opening: Buyer[] = ["Nia", "Sol", "Nia", "Sol"];
export type Policy = "blind" | "checked";
export type Fault = "online" | "request" | "reply";

type Seat = { owner: Buyer | null; version: number };
const empty: Seat = { owner: null, version: 0 };

// This is one indivisible operation. Even a stale write can succeed in blind mode.
function claim(seat: Seat, buyer: Buyer, expected: number, policy: Policy): Seat {
  if (policy === "checked" && (seat.version !== expected || seat.owner)) return seat;
  return { owner: buyer, version: seat.version + 1 };
}

export type Kiosk = { read?: number; outcome?: "Sold" | "Ticket" | "Conflict" };
export type BookingEvent = {
  seat: Seat;
  kiosks: Record<Buyer, Kiosk>;
  actor?: Buyer;
  label: string;
  detail: string;
};

export function replay(order: readonly Buyer[], policy: Policy) {
  const history: BookingEvent[] = [{
    seat: empty, kiosks: { Nia: {}, Sol: {} },
    label: "Start", detail: "Seat 12A is free. Neither kiosk has checked it yet."
  }];

  for (const actor of order) {
    const prior = history[history.length - 1];
    const { seat, kiosks } = prior;
    const kiosk = kiosks[actor];
    if (kiosk.outcome) continue;
    if (kiosk.read === undefined) {
      history.push({
        actor, seat, label: actor + " reads",
        kiosks: { ...kiosks, [actor]: { read: seat.version, outcome: seat.owner ? "Sold" : undefined } },
        detail: seat.owner
          ? actor + " sees the seat belongs to " + seat.owner + ". The kiosk stops here."
          : actor + " sees a free seat at version " + seat.version + "."
      });
    } else {
      const next = claim(seat, actor, kiosk.read, policy);
      const won = next.owner === actor;
      history.push({
        actor, seat: next, label: actor + " tries",
        kiosks: { ...kiosks, [actor]: { ...kiosk, outcome: won ? "Ticket" : "Conflict" } },
        detail: !won
          ? "Version " + kiosk.read + " is stale. " + actor + " gets no ticket."
          : seat.owner
            ? actor + " replaces " + seat.owner + " on the list. Both kiosks have printed tickets."
            : actor + " gets seat 12A. The server advances to version " + next.version + "."
      });
    }
  }
  return history;
}

// A lost request prevents the sale. A lost reply only prevents confirmation.
export function disconnect(buyer: Buyer, fault: Fault) {
  const seat = fault === "request" ? empty : claim(empty, buyer, empty.version, "checked");
  return { owner: seat.owner, ticket: fault === "online" && seat.owner === buyer };
}
