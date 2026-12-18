type Handler = () => void;
type UnSubscribe = () => void;

type EventsRegistry = Record<string, Handler[]>;

interface Result {
  on: (callback: Handler) => UnSubscribe;
  emit: () => void;
}

const events: EventsRegistry = {};

export function createEventEmitter(event: string): Result {
  const emit = (): void => (events[event] || []).forEach((fn) => fn());
  const on = (cb: Handler): UnSubscribe => {
    // A wrapper per subscription, so unsubscribe removes only this one even
    // when the same callback is subscribed more than once
    const handler: Handler = () => cb();

    (events[event] = events[event] || []).push(handler);

    return () => {
      events[event] = events[event]!.filter((fn) => fn !== handler);
    };
  };

  return { on, emit };
}
