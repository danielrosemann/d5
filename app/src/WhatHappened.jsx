import { createSignal, For, Show } from "solid-js";
import { whatHappened } from "./dashboard.js";
import { markAllRead } from "./events.js";

export function WhatHappened() {
  const [state, setState] = createSignal(whatHappened());
  const refresh = () => setState(whatHappened());
  return (
    <section class="what-happened">
      <h2>{state().headline}</h2>
      <Show when={state().items.length}>
        <ul>
          <For each={state().items}>
            {(item) => (
              <li class={item.read ? "read" : "unread"}>
                <span>{item.title}</span>
                <time>{new Date(item.ts).toLocaleString("de-DE")}</time>
              </li>
            )}
          </For>
        </ul>
        <button
          onClick={() => {
            markAllRead();
            refresh();
          }}
        >
          Alles gelesen
        </button>
      </Show>
      <Show when={state().hint}>
        <p>{state().hint}</p>
      </Show>
    </section>
  );
}
