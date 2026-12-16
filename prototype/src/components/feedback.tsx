"use client";

/* Product owner feedback (ENG-004): point at anything on the page, say what is wrong or
   missing, and it becomes a GitHub issue. Part of the demo, not of the app.

   1. "Feedback" in the demo bar starts the picker. Hover outlines what you would pick; click
      picks it. With a keyboard, Tab to it and press Enter. Esc cancels. "The whole page"
      skips picking.
   2. The panel asks what kind of feedback, a title and a note. The page, the person you are
      playing, the moment of the year and the picked element are added for you.
   3. Optionally, capture this tab or attach a picture.

   A "Proposed" tag (ui.tsx `Q`) opens the same panel through `askForDecision`: the product
   owner says whether the app should do what the demo proposes, and the issue is labelled
   needs-decision. */

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { stamp } from "@/lib/format.ts";
import { browserSummary, clip, describeElement, draftProblems, FEEDBACK_KINDS, fitWithin, LIMITS, MAX_SCREENSHOT_BYTES, newRecordId, proposalText, proposalTitle, VERDICTS, type FeedbackContext, type FeedbackDraft, type PickedElement, type Verdict } from "@/lib/feedback.ts";
import { isConfigured } from "@/lib/feedback-config.ts";
import { SCENARIOS } from "@/lib/scenarios.ts";
import { useStore } from "@/lib/store.tsx";

type Mode = "idle" | "picking" | "writing" | "capturing";

const NAME_KEY = "ab-containers-feedback-name";
const DECIDE_EVENT = "ab-containers:decide";

const EMPTY: FeedbackDraft = { kind: "bug", title: "", note: "", name: "", verdict: "" };

/** Text that is never read into a record: the tag itself and its popover, anything a person
 *  can type into, and buttons' captions (a row of day buttons is not the proposal). A
 *  choice's button is kept: its caption is the choice the tag is about. */
const NOT_PROPOSAL_TEXT = ".q-wrap, input, textarea, select, [contenteditable], button:not(.choice-btn)";

/** The visible words inside `root`, skipping NOT_PROPOSAL_TEXT. Walks the text nodes rather
 *  than reading textContent, which would include a controlled textarea's typed value. */
function wordsIn(root: Element): string {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const parts: string[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.parentElement?.closest(NOT_PROPOSAL_TEXT)) parts.push(n.nodeValue ?? "");
  }
  return parts
    .join(" ")
    .replace(/\s+/g, " ")
    .replace(/\(\s*\)/g, "")
    .replace(/\s+([,.;:!?)])/g, "$1")
    .replace(/\(\s+/g, "(")
    .trim();
}

const HEADINGS = "h1, h2, h3, h4";

/** The proposal a "Proposed" tag belongs to: the block it is about, that block's words with
 *  the tag's qualifier ("Proposed · two days"), and the tag itself.
 *  - In a banner, the whole banner: its title and its text.
 *  - On a line of its own, what follows it: the next thing with words, by its heading if it
 *    has one. Such a tag is about the screen, so the screen's title goes first.
 *  - Otherwise the nearest block around it with words of its own. A word or two ("Reminders")
 *    says little alone, so the screen's title goes first then too. */
function proposalFor(button: Element): { block: Element; text: string; tag: HTMLElement | null } {
  const wrap = button.closest(".q-wrap") ?? button;
  const tag = wrap.querySelector<HTMLElement>(".cx-q");
  const qualifier = (tag?.textContent ?? "").replace(/^\s*Proposed\s*[·:]?\s*/i, "").trim();
  let block: Element = wrap.closest(".cx-banner") ?? wrap.parentElement ?? wrap;
  let words = wordsIn(block);
  let aboutScreen = false;
  if (!words) {
    for (let next = block.nextElementSibling; next; next = next.nextElementSibling) {
      const heading = next.matches(HEADINGS) ? next : next.querySelector(HEADINGS);
      const found = wordsIn(heading ?? next);
      if (found) {
        block = next;
        words = found;
        aboutScreen = true;
        break;
      }
    }
  }
  while (!words && block.parentElement && !block.matches("main, body, .body")) {
    block = block.parentElement;
    words = wordsIn(block);
  }
  const screen = (wrap.closest(".cx.app, .main")?.querySelector(".cx-appbar .ttl, .cx-cbar .ttl")?.textContent ?? "").trim();
  if (screen && (aboutScreen || words.split(" ").length < 4) && !words.toLowerCase().includes(screen.toLowerCase())) {
    words = words ? `${screen}: ${words}` : screen;
  }
  const text = qualifier && !words.includes(qualifier) ? `${words} (${qualifier})` : words;
  return { block, text: text.trim(), tag };
}

/** Open the feedback panel to decide on the proposal this button's tag belongs to. */
export function askForDecision(button: Element) {
  window.dispatchEvent(new CustomEvent(DECIDE_EVENT, { detail: button }));
}

/** Redraw a picture: at most MAX_SCREENSHOT_SIDE on its longest side and MAX_SCREENSHOT_BYTES
 *  in size. Only pixels survive, so a photo's EXIF data (where and when it was taken, the
 *  phone) is left behind. PNG keeps a screenshot sharp; a photo becomes JPEG. */
async function redraw(source: CanvasImageSource, width: number, height: number, preferPng: boolean): Promise<Blob> {
  for (const side of [1920, 1440, 1080]) {
    const size = fitWithin(width, height, side);
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    canvas.getContext("2d")!.drawImage(source, 0, 0, size.width, size.height);
    const tries: [string, number?][] = preferPng ? [["image/png"], ["image/jpeg", 0.85]] : [["image/jpeg", 0.85], ["image/jpeg", 0.7]];
    for (const [type, quality] of tries) {
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, type, quality));
      if (blob && blob.size <= MAX_SCREENSHOT_BYTES) return blob;
    }
  }
  throw new Error("The picture is too large to send, even made smaller.");
}

/** The demo's own controls are not what anyone is giving feedback on. */
const IGNORE = "[data-feedback-ui], .demo-bar, .demo-toast";

const ROLE_BY_PATH: [string, string][] = [
  ["/camp", "Project lead"],
  ["/collection", "Collection person"],
  ["/driver", "Driver"],
  ["/coordinator", "Coordinator"],
];

function roleFor(path: string): string {
  return ROLE_BY_PATH.find(([prefix]) => path.startsWith(prefix))?.[1] ?? "";
}

function pickable(target: EventTarget | null): Element | null {
  if (!(target instanceof Element)) return null;
  if (target.closest(IGNORE)) return null;
  if (target === document.body || target === document.documentElement) return null;
  return target;
}

/** A short human name for the picked element, for the panel's "About:" line. */
function pickedName(el: Element): string {
  const d = describeElement(el, (el as HTMLElement).innerText ?? el.textContent ?? "");
  const words = d.text || d.label;
  return words ? `"${words.length > 60 ? words.slice(0, 59) + "…" : words}"` : `a ${d.tag} element`;
}

function readName(): string {
  try {
    return window.localStorage.getItem(NAME_KEY) ?? "";
  } catch {
    return "";
  }
}

function keepName(name: string) {
  try {
    window.localStorage.setItem(NAME_KEY, name);
  } catch {
    /* private window: the name just isn't remembered */
  }
}

/** One frame of this tab, through the browser's own screen-share prompt. Desktop browsers
 *  only; phones attach a screenshot instead. */
async function captureTab(): Promise<Blob> {
  const stream = await navigator.mediaDevices.getDisplayMedia({
    video: { displaySurface: "browser" },
    audio: false,
    // Chrome: offer this tab first. Other browsers ignore it.
    ...({ preferCurrentTab: true } as object),
  });
  try {
    const video = document.createElement("video");
    video.srcObject = stream;
    video.muted = true;
    await video.play();
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    return await redraw(video, video.videoWidth, video.videoHeight, true);
  } finally {
    stream.getTracks().forEach((t) => t.stop());
  }
}

export function Feedback() {
  const { state, toast } = useStore();
  const pathname = usePathname() ?? "/";
  const [mode, setMode] = useState<Mode>("idle");
  const [picked, setPicked] = useState<Element | null>(null);
  const [hover, setHover] = useState<DOMRect | null>(null);
  const [box, setBox] = useState<DOMRect | null>(null);
  const [draft, setDraft] = useState<FeedbackDraft>(EMPTY);
  const [proposal, setProposal] = useState<string>("");
  const [image, setImage] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const configured = isConfigured();
  const titleRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const startRef = useRef<HTMLButtonElement | null>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const byKeyboard = useRef(false);
  /** The record's id, made once per piece of feedback so a retry writes the same record. */
  const recordId = useRef<string | null>(null);
  const attempted = useRef(false);

  /** Close the panel. A typed bug or missing-feature note is kept for next time unless it was
   *  sent; an answer to a proposal belongs to that proposal, so it is cleared. */
  const stop = useCallback((sent = false) => {
    setMode("idle");
    setProposal("");
    setDraft((d) => (sent || d.kind === "proposal" ? { ...EMPTY, name: d.name } : d));
    if (sent) {
      recordId.current = null;
      attempted.current = false;
      setImage(null);
    }
    setHover(null);
    setBox(null);
    setPicked(null);
    setProblems([]);
    (returnTo.current ?? startRef.current)?.focus();
    returnTo.current = null;
  }, []);

  const choose = useCallback((el: Element | null) => {
    setPicked(el);
    setHover(null);
    setMode("writing");
  }, []);

  // A "Proposed" tag asks for a decision: skip picking, the tag's block is the subject.
  useEffect(() => {
    const onDecide = (e: Event) => {
      const { block, text, tag } = proposalFor((e as CustomEvent<Element>).detail);
      returnTo.current = tag;
      recordId.current = null;
      attempted.current = false;
      setImage(null);
      setProposal(proposalText(text));
      setDraft((d) => ({ ...EMPTY, name: d.name, kind: "proposal", title: proposalTitle(text) }));
      setPicked(block);
      setHover(null);
      setMode("writing");
    };
    window.addEventListener(DECIDE_EVENT, onDecide);
    return () => window.removeEventListener(DECIDE_EVENT, onDecide);
  }, []);

  // Picking: outline what is under the pointer, take the click, never let it reach the app.
  useEffect(() => {
    if (mode !== "picking") return;
    const onMove = (e: PointerEvent) => {
      const el = pickable(document.elementFromPoint(e.clientX, e.clientY));
      setHover(el ? el.getBoundingClientRect() : null);
    };
    const onClick = (e: MouseEvent) => {
      const el = pickable(e.target);
      if (!el) return;
      e.preventDefault();
      e.stopPropagation();
      choose(el);
    };
    const swallow = (e: Event) => {
      if (pickable(e.target)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const onFocus = (e: FocusEvent) => {
      const el = pickable(e.target);
      setHover(el ? el.getBoundingClientRect() : null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        stop();
      } else if (e.key === "Enter") {
        const el = pickable(document.activeElement);
        if (el) {
          e.preventDefault();
          e.stopPropagation();
          choose(el);
        }
      }
    };
    document.addEventListener("pointermove", onMove, true);
    document.addEventListener("click", onClick, true);
    document.addEventListener("mousedown", swallow, true);
    document.addEventListener("submit", swallow, true);
    document.addEventListener("focusin", onFocus, true);
    document.addEventListener("keydown", onKey, true);
    document.documentElement.classList.add("fb-picking");
    // Started from the keyboard: skip the demo bar's own buttons, which can't be picked.
    if (byKeyboard.current) {
      byKeyboard.current = false;
      document.querySelector<HTMLElement>("main a[href], main button, main input, main select, main textarea, main [tabindex]:not([tabindex='-1'])")?.focus();
    }
    return () => {
      document.removeEventListener("pointermove", onMove, true);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("mousedown", swallow, true);
      document.removeEventListener("submit", swallow, true);
      document.removeEventListener("focusin", onFocus, true);
      document.removeEventListener("keydown", onKey, true);
      document.documentElement.classList.remove("fb-picking");
    };
  }, [mode, choose, stop]);

  // While writing, keep the picked element outlined, even if the page scrolls.
  useEffect(() => {
    if ((mode !== "writing" && mode !== "capturing") || !picked) return;
    const place = () => setBox(picked.isConnected ? picked.getBoundingClientRect() : null);
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [mode, picked]);

  // The panel is modal: Tab stays inside it and Esc closes it, wherever focus is.
  useEffect(() => {
    if (mode !== "writing") return;
    setDraft((d) => ({ ...d, name: d.name || readName() }));
    titleRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        stop();
        return;
      }
      if (e.key !== "Tab" || !formRef.current) return;
      const items = Array.from(formRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled]), textarea, select, a[href]"))
        .filter((el) => el.offsetParent !== null || el.getClientRects().length > 0);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const inside = formRef.current.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [mode, stop]);

  useEffect(() => {
    if (!image) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const context = (): FeedbackContext => {
    const scenario = SCENARIOS.find((x) => x.id === state.scenario);
    let element: PickedElement | null = null;
    if (picked) {
      // For a proposal, the issue quotes exactly the words the panel showed.
      element = describeElement(picked, draft.kind === "proposal" ? proposal : (picked as HTMLElement).innerText ?? "");
      if (draft.kind === "proposal") element.text = clip(proposal, LIMITS.text);
    }
    return {
      page: pathname + (typeof window === "undefined" ? "" : window.location.search),
      role: roleFor(pathname),
      moment: scenario ? `${scenario.label} · ${scenario.when}` : state.scenario,
      clock: stamp(state.clock),
      theme: state.demo.theme,
      element,
      viewport: `${window.innerWidth}×${window.innerHeight}`,
      userAgent: browserSummary(navigator.userAgent),
    };
  };

  const onCapture = async () => {
    setMode("capturing");
    // Let the panel disappear before the browser takes the frame.
    await new Promise((r) => setTimeout(r, 150));
    try {
      setImage(await captureTab());
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "NotAllowedError")) {
        toast("Couldn't capture the tab. You can attach a screenshot instead.");
      }
    } finally {
      setMode("writing");
    }
  };

  const onAttach = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setProblems(["That isn't a picture. Attach a PNG, JPEG or WebP image."]);
    try {
      const bitmap = await createImageBitmap(file);
      try {
        setImage(await redraw(bitmap, bitmap.width, bitmap.height, file.type === "image/png"));
      } finally {
        bitmap.close();
      }
      setProblems([]);
    } catch {
      setProblems(["This browser can't read that picture. Try a PNG or JPEG screenshot."]);
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = draftProblems(draft);
    setProblems(found);
    if (found.length) return;
    setSending(true);
    recordId.current ??= newRecordId((n) => crypto.getRandomValues(new Uint8Array(n)));
    const retry = attempted.current;
    attempted.current = true;
    try {
      const { sendFeedback } = await import("@/lib/feedback-firebase.ts");
      const { screenshot } = await sendFeedback(recordId.current, draft, context(), image, retry);
      const kind = draft.kind;
      keepName(draft.name.trim());
      stop(true);
      const sent = kind === "proposal"
        ? "Thank you. Your answer was sent and will appear as a GitHub issue for the maintainers to confirm with you."
        : "Thank you. Your feedback was sent and will appear as a GitHub issue in a minute or two.";
      toast(screenshot === "failed" ? `${sent} The screenshot didn't upload, so the issue will go without it.` : sent);
    } catch (err) {
      setProblems([err instanceof Error && err.name === "FeedbackError" ? err.message : "It didn't send. Check your connection and try again; your note is still here."]);
    } finally {
      setSending(false);
    }
  };

  const outline = mode === "picking" ? hover : box;

  return (
    <>
      <button ref={startRef} type="button" className="demo-btn" data-feedback-ui aria-pressed={mode !== "idle"} onClick={(e) => {
        if (mode !== "idle") return stop();
        returnTo.current = null;
        byKeyboard.current = e.detail === 0; // a click from Enter or Space has no pointer clicks
        setMode("picking");
      }}>
        Feedback
      </button>

      {outline && <div className="fb-outline" aria-hidden="true" style={{ top: outline.top, left: outline.left, width: outline.width, height: outline.height }} />}

      {mode === "picking" && (
        <div className="fb-hint" data-feedback-ui role="status">
          <span><b>Point at what your feedback is about</b> and click it. Keyboard: Tab to it and press Enter. Esc cancels.</span>
          <span className="fb-hint-actions">
            <button type="button" className="demo-btn" onClick={() => choose(null)}>The whole page</button>
            <button type="button" className="demo-btn" onClick={() => stop()}>Cancel</button>
          </span>
        </div>
      )}

      {mode === "writing" && (
        <div className="demo-panel" data-feedback-ui onClick={(e) => { if (e.target === e.currentTarget) stop(); }}>
          <form ref={formRef} className="demo-panel-in fb-form" role="dialog" aria-modal="true" aria-labelledby="fb-title" onSubmit={onSubmit} noValidate>
            <div className="demo-spread">
              <h2 id="fb-title">{draft.kind === "proposal" ? "Should the app do this?" : "Feedback on this screen"}</h2>
              <button type="button" className="demo-btn" onClick={() => stop()}>Close</button>
            </div>
            {draft.kind === "proposal" && (
              <blockquote className="fb-proposal">{proposal || "This screen shows something the scope pack only proposed."}</blockquote>
            )}
            <p className="demo-muted">
              {draft.kind === "proposal" ? <>The scope pack proposed this; it needs a yes or no from the product owners. </> : picked ? <>About: <b>{pickedName(picked)}</b>. </> : <>About the whole page. </>}
              This becomes a <b>public</b> issue on the project&apos;s GitHub. Added for you: the page, the person you&apos;re playing, the moment of the year, what you picked, and your browser and window size (such as &ldquo;Chrome 131 on macOS, 1280×800&rdquo;).
            </p>

            {configured === false && <p className="fb-problem" role="alert">Feedback isn&apos;t switched on for this copy of the demo, so nothing can be sent from here.</p>}

            {draft.kind === "proposal" ? (
              <fieldset className="fb-kind">
                <legend>Your answer</legend>
                {(Object.keys(VERDICTS) as Exclude<Verdict, "">[]).map((v) => (
                  <label key={v}><input type="radio" name="verdict" value={v} checked={draft.verdict === v} onChange={() => setDraft({ ...draft, verdict: v })} /> {VERDICTS[v]}</label>
                ))}
              </fieldset>
            ) : (
              <fieldset className="fb-kind">
                <legend>What kind of feedback?</legend>
                {(Object.keys(FEEDBACK_KINDS) as (keyof typeof FEEDBACK_KINDS)[]).map((k) => (
                  <label key={k}><input type="radio" name="kind" value={k} checked={draft.kind === k} onChange={() => setDraft({ ...draft, kind: k })} /> {FEEDBACK_KINDS[k]}</label>
                ))}
              </fieldset>
            )}

            <label className="fb-field">Title
              <input ref={titleRef} value={draft.title} maxLength={120} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder={draft.kind === "bug" ? "The Pay button does nothing" : "Coordinators need to see who paid by EFT"} />
            </label>

            <label className="fb-field">{draft.kind === "bug" ? "What happened, and what did you expect?" : draft.kind === "missing" ? "What is missing, and who needs it?" : <>Why, or what should change? <span className="demo-muted">Optional.</span></>}
              <textarea rows={6} value={draft.note} maxLength={4000} onChange={(e) => setDraft({ ...draft, note: e.target.value })} />
            </label>

            <label className="fb-field">Your name <span className="demo-muted">Optional. Shown on the public issue{draft.kind === "proposal" ? ". A maintainer will confirm your answer with you before it is recorded." : "."}</span>
              <input value={draft.name} maxLength={80} autoComplete="name" onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </label>

            <div className="fb-shot">
              <span className="fb-label">Screenshot <span className="demo-muted">Optional. Also public: don&apos;t include real people&apos;s details. Pictures are made smaller, and a photo&apos;s location data is removed.</span></span>
              {preview ? (
                <div className="fb-preview">
                  <img src={preview} alt="The screenshot that will be sent" />
                  <button type="button" className="demo-btn" onClick={() => setImage(null)}>Remove</button>
                </div>
              ) : (
                <div className="fb-shot-actions">
                  {typeof navigator !== "undefined" && "getDisplayMedia" in (navigator.mediaDevices ?? {}) && (
                    <button type="button" className="demo-btn" onClick={onCapture}>Capture this tab</button>
                  )}
                  <label className="demo-btn fb-file">Attach a picture
                    <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => onAttach(e.target.files?.[0])} />
                  </label>
                </div>
              )}
            </div>

            {problems.length > 0 && <ul className="fb-problem" role="alert">{problems.map((p) => <li key={p}>{p}</li>)}</ul>}

            <div className="fb-actions">
              <button type="submit" className="demo-btn fb-send" disabled={sending || configured === false}>{sending ? "Sending…" : "Send feedback"}</button>
              {draft.kind !== "proposal" && <button type="button" className="demo-btn" onClick={() => setMode("picking")}>Pick something else</button>}
            </div>
          </form>
        </div>
      )}
    </>
  );
}
