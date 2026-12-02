export type Target = "_blank" | "_self";
export type Quote = "it's" | 'say "hi"' | "C:\\new" | "line\nbreak";
export type Big = 10n | 20n;
export type Formatter = (value: Target) => string;
export type TargetMap = Record<"x" | "y", Target>;

export class MyEl extends HTMLElement {
  targets?: Target[];
  quote?: Quote;
  big?: Big;
  format?: Formatter;
  map?: TargetMap;
}

customElements.define("my-el", MyEl);
