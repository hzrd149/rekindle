import {
  ReplaySubject,
  share,
  timer,
  type MonoTypeOperatorFunction,
} from "rxjs";

export function shareAndHold<T>(
  time: number = 60_000,
): MonoTypeOperatorFunction<T> {
  return share({
    connector: () => new ReplaySubject(1),
    resetOnRefCountZero: () => timer(time),
  });
}
