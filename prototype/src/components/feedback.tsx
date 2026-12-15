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
import { describeElement, draftProblems, FEEDBACK_KINDS, isScreenshotType, MAX_SCREENSHOT_BYTES, proposalText, proposalTitle, VERDICTS, type FeedbackContext, type FeedbackDraft, type PickedElement, type Verdict } from "@/lib/feedback.ts";
import { SCENARIOS } from "@/lib/scenarios.ts";
import { useStore } from "@/lib/store.tsx";

type Mode = "idle" | "picking" | "writing" | "capturing";

const NAME_KEY = "ab-containers-feedback-name";
const DECIDE_EVENT = "ab-containers:decide";

const EMPTY: FeedbackDraft = { kind: "bug", title: "", note: "", name: "", verdict: "" };

/** The block a "Proposed" tag sits in, and its words without the tag or its popover. */
function proposalBlock(tag: Element): { block: Element; text: string } {
  const block = tag.closest("p, li, td, th, .cx-qbox, .cx-spread, section") ?? tag.parentElement ?? tag;
  const copy = block.cloneNode(true) as Element;
  copy.querySelectorAll(".q-wrap").forEach((n) => n.remove());
  return { block, text: copy.textContent ?? "" };
}

/** Open the feedback panel to decide on the proposal this tag belongs to. */
export function askForDecision(tag: Element) {
  window.dispatchEvent(new CustomEvent(DECIDE_EVENT, { detail: tag }));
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
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")!.drawImage(video, 0, 0);
    const png = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
    if (png && png.size <= MAX_SCREENSHOT_BYTES) return png;
    const jpeg = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.82));
    if (!jpeg) throw new Error("The browser could not make a picture of the tab.");
    return jpeg;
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
  const [configured, setConfigured] = useState<boolean | null>(null);
  const titleRef = useRef<HTMLInputElement | null>(null);
  const startRef = useRef<HTMLButtonElement | null>(null);
  const byKeyboard = useRef(false);

  const stop = useCallback(() => {
    setMode("idle");
    setProposal("");
    setDraft((d) => ({ ...EMPTY, name: d.name }));
    setHover(null);
    setBox(null);
    setPicked(null);
    setImage(null);
    setProblems([]);
    startRef.current?.focus();
  }, []);

  const choose = useCallback((el: Element | null) => {
    setPicked(el);
    setHover(null);
    setMode("writing");
  }, []);

  // A "Proposed" tag asks for a decision: skip picking, the tag's block is the subject.
  useEffect(() => {
    const onDecide = (e: Event) => {
      const tag = (e as CustomEvent<Element>).detail;
      const { block, text } = proposalBlock(tag);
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

  useEffect(() => {
    if (mode !== "writing") return;
    setDraft((d) => ({ ...d, name: d.name || readName() }));
    titleRef.current?.focus();
    let live = true;
    import("@/lib/feedback-firebase.ts").then((m) => live && setConfigured(m.isConfigured()));
    return () => {
      live = false;
    };
  }, [mode]);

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
    if (picked) element = describeElement(picked, (picked as HTMLElement).innerText ?? picked.textContent ?? "");
    return {
      page: pathname + (typeof window === "undefined" ? "" : window.location.search),
      role: roleFor(pathname),
      moment: scenario ? `${scenario.label} · ${scenario.when}` : state.scenario,
      clock: stamp(state.clock),
      theme: state.demo.theme,
      element,
      viewport: `${window.innerWidth}×${window.innerHeight}`,
      userAgent: navigator.userAgent,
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

  const onAttach = (file: File | undefined) => {
    if (!file) return;
    if (!isScreenshotType(file.type)) return setProblems(["The picture must be a PNG, JPEG or WebP image."]);
    if (file.size > MAX_SCREENSHOT_BYTES) return setProblems(["The picture is larger than 5 MB. Try a smaller one."]);
    setProblems([]);
    setImage(file);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = draftProblems(draft);
    setProblems(found);
    if (found.length) return;
    setSending(true);
    try {
      const { sendFeedback } = await import("@/lib/feedback-firebase.ts");
      await sendFeedback(draft, context(), image);
      keepName(draft.name.trim());
      stop();
      toast(draft.kind === "proposal"
        ? "Thank you. Your answer was sent and will appear as a GitHub issue for the maintainers to record."
        : "Thank you. Your feedback was sent and will appear as a GitHub issue in a minute or two.");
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
            <button type="button" className="demo-btn" onClick={stop}>Cancel</button>
          </span>
        </div>
      )}

      {mode === "writing" && (
        <div className="demo-panel" data-feedback-ui onClick={(e) => { if (e.target === e.currentTarget) stop(); }} onKeyDown={(e) => { if (e.key === "Escape") stop(); }}>
          <form className="demo-panel-in fb-form" role="dialog" aria-modal="true" aria-labelledby="fb-title" onSubmit={onSubmit} noValidate>
            <div className="demo-spread">
              <h2 id="fb-title">{draft.kind === "proposal" ? "Should the app do this?" : "Feedback on this screen"}</h2>
              <button type="button" className="demo-btn" onClick={stop}>Close</button>
            </div>
            {draft.kind === "proposal" && (
              <blockquote className="fb-proposal">{proposal || "This screen shows something the scope pack only proposed."}</blockquote>
            )}
            <p className="demo-muted">
              {draft.kind === "proposal" ? <>The scope pack proposed this; it needs a yes or no from the product owners. </> : picked ? <>About: <b>{pickedName(picked)}</b>. </> : <>About the whole page. </>}
              This becomes a <b>public</b> issue on the project&apos;s GitHub, with the page, the person you&apos;re playing and the moment of the year added for you.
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

            <label className="fb-field">Your name <span className="demo-muted">Optional. Shown on the public issue.</span>
              <input value={draft.name} maxLength={80} autoComplete="name" onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </label>

            <div className="fb-shot">
              <span className="fb-label">Screenshot <span className="demo-muted">Optional. Also public: don&apos;t include real people&apos;s details.</span></span>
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
