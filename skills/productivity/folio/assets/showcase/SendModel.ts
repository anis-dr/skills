type Draft = { id: string; text: string };
export type Message = Draft & { seq: number };

// One sender in one conversation. Earlier messages are already on both devices.
const checkpoint = 0;
export const draft = { id: "original", text: "Platform 4, by the clock." };
export const correction = { id: "correction", text: "They moved us to 7." };

export function append(log: Message[], request: Draft) {
  const old = log.find(m => m.id === request.id);
  if (old) {
    if (old.text !== request.text) throw new Error("ID reused for a different message");
    return log;
  }
  return [...log, { ...request, seq: checkpoint + log.length + 1 }];
}

export const committed = append([], draft);
export const thread = append(committed, correction);

// Replay the same race under either cursor rule. A live update beats the history fetch.
export function sync(step: number) {
  const ordered = step === 2;
  const inbox = new Map<number, Message>();
  let cursor = checkpoint;
  function receive(message: Message) {
    inbox.set(message.seq, message);
    if (ordered) {
      while (inbox.has(cursor + 1)) cursor++;
    } else {
      cursor = Math.max(cursor, message.seq);
    }
  }
  if (step > 0) {
    receive(thread[1]);
    const after = cursor;
    thread.filter(m => m.seq > after).forEach(receive);
  }
  return { inbox, cursor };
}
