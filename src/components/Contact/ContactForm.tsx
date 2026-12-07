"use client";

import { CornerDownLeft } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import styles from "./ContactForm.module.scss";
import { TerminalOutput, useTypingSound } from "./TerminalOutput";

type Step = "name" | "category" | "email" | "message" | "challenge" | "sending" | "done";
type Tone = "command" | "question" | "success" | "muted" | "warning" | "error";
type Line = { id: number; text: string; tone: Tone };
const categories = [
  {
    value: "project",
    label: "Project inquiry",
    help: "I have a project idea or need help",
  },
  {
    value: "collaboration",
    label: "Collaboration",
    help: "Partnership, freelance or business",
  },
  { value: "hello", label: "Hello", help: "I just want to say hi" },
] as const;
const promptLabels = {
  name: "What's your name?",
  category: "What would you like to talk about?",
  email: "What email can I reply to?",
  message: "What message would you like to send?",
};
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Category = (typeof categories)[number];

export default function ContactForm() {
  const [step, setStep] = useState<Step>("name");
  const [lines, setLines] = useState<Line[]>([
    { id: 0, text: "nurbyte@dev:~$ contact --start", tone: "command" },
    { id: 1, text: "Contact session ready.", tone: "success" },
    { id: 2, text: promptLabels.name, tone: "question" },
  ]);
  const [value, setValue] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category>(categories[0]);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [captcha, setCaptcha] = useState<{ token: string; question: string } | null>(null);
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [captchaUnavailable, setCaptchaUnavailable] = useState(false);
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [error, setError] = useState("");
  const [announcement, setAnnouncement] = useState({ id: 0, text: "" });
  const viewportRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const captchaRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const sendingRef = useRef(false);
  const lineId = useRef(2);
  const sound = useTypingSound();
  const prompt =
    step === "name" || step === "category" || step === "email"
      ? promptLabels[step]
      : undefined;

  function announce(text: string) {
    setAnnouncement(({ id }) => ({ id: id + 1, text }));
  }

  function append(text: string, tone: Tone) {
    const entry = { id: ++lineId.current, text, tone };
    setLines((previous) => [...previous, entry]);
    announce(text);
  }

  function advance(next: Step) {
    setError("");
    setStep(next);
  }

  function invalid(
    text: string,
    field: HTMLInputElement | HTMLTextAreaElement | null,
  ) {
    const attempted = field?.value.trim();
    if (attempted) append(`> ${attempted}`, "command");
    append(text, "error");
    if (field === messageRef.current) setMessage("");
    else setValue("");
    setError(text);
    field?.focus({ preventScroll: true });
  }

  useEffect(() => {
    const viewport = viewportRef.current;
    if (viewport) {
      viewport.scrollTop = step === "message" && !error
        ? Math.max(0, viewport.scrollHeight - viewport.clientHeight - 100)
        : viewport.scrollHeight;
    }
  }, [lines, step, error]);

  useEffect(() => {
    const field = messageRef.current;
    if (step !== "message" || !field) return;
    field.style.height = "auto";
    field.style.height = `${field.scrollHeight}px`;
  }, [message, step]);

  useEffect(() => {
    if (step === "name") return;
    const target =
      step === "message"
        ? messageRef.current
        : step === "challenge"
          ? captchaRef.current
        : step === "done"
            ? doneRef.current
            : inputRef.current;
    target?.focus({ preventScroll: true });
  }, [step]);

  function choose(topic: Category) {
    setCategory(topic);
    setValue("");
    append(`> ${topic.label}`, "command");
    append(`Topic selected: ${topic.label}.`, "success");
    append(promptLabels.email, "question");
    advance("email");
  }

  function run() {
    const clean = value.trim();
    switch (step) {
      case "name":
        if (clean.length < 2 || clean.length > 80) {
          invalid("Enter your name using 2–80 characters.", inputRef.current);
          return;
        }
        setName(clean);
        setValue("");
        append(`> ${clean}`, "command");
        append("Name saved.", "success");
        append(promptLabels.category, "question");
        advance("category");
        break;
      case "category": {
        const selected =
          clean === ""
            ? categories[categoryIndex]
            : categories.find(
                (item, index) =>
                  item.value === clean.toLowerCase() ||
                  String(index + 1) === clean,
              );
        if (!selected) {
          invalid("Choose topic 1, 2 or 3.", inputRef.current);
          return;
        }
        choose(selected);
        break;
      }
      case "email":
        if (!emailPattern.test(clean) || clean.length > 160) {
          invalid(
            "Enter a valid email address, such as name@example.com.",
            inputRef.current,
          );
          return;
        }
        setEmail(clean);
        setValue("");
        append(`> ${clean}`, "command");
        append("Reply address saved.", "success");
        append(promptLabels.message, "question");
        advance("message");
        break;
    }
  }

  function selectTopic(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || step !== "category") return;
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const direction = event.key === "ArrowDown" ? 1 : -1;
    const next =
      (categoryIndex + direction + categories.length) % categories.length;
    setError("");
    setValue("");
    setCategoryIndex(next);
    announce(categories[next].label);
  }

  async function loadCaptcha() {
    setCaptcha(null);
    setCaptchaAnswer("");
    setCaptchaUnavailable(false);
    try {
      const response = await fetch("/api/contact/challenge", { cache: "no-store" });
      if (!response.ok) throw new Error("Unavailable");
      const challenge = await response.json() as { token: string; question: string };
      if (!challenge.token || !challenge.question) throw new Error("Unavailable");
      setCaptcha(challenge);
    } catch {
      setCaptchaUnavailable(true);
    }
  }

  function submitMessage() {
    const clean = message.trim();
    if (clean.length < 10 || clean.length > 250) {
      invalid("Write a message using 10–250 characters.", messageRef.current);
      return;
    }
    setMessage(clean);
    append(`> ${clean}`, "command");
    append("Message ready.", "success");
    void loadCaptcha();
    advance("challenge");
  }

  function submitChallenge() {
    if (!captcha || !captchaAnswer.trim()) {
      append("Answer the question before sending.", "error");
      setError("Answer the question before sending.");
      captchaRef.current?.focus({ preventScroll: true });
      return;
    }
    append(captcha.question, "question");
    append(`> ${captchaAnswer.trim()}`, "command");
    void send();
  }

  async function send() {
    if (sendingRef.current) return;
    sendingRef.current = true;
    advance("sending");
    append("Sending message…", "muted");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          category: category.value,
          message,
          captchaToken: captcha?.token,
          captchaAnswer,
        }),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        error?: string;
        confirmationSent?: boolean;
      };
      if (!response.ok || !result.ok)
        throw new Error(
          result.error || "The message could not be sent. Please try again.",
        );
      append(
        result.confirmationSent
          ? "Delivered. Check your email."
          : "Delivered without email confirmation.",
        result.confirmationSent ? "success" : "warning",
      );
      advance("done");
    } catch (failure) {
      const message = failure instanceof Error
        ? failure.message
        : "The message could not be sent. Please try again.";
      append(message, "error");
      setError(message);
      setStep("challenge");
      void loadCaptcha();
      if (message.includes("answer")) {
        requestAnimationFrame(() => captchaRef.current?.focus());
      }
    } finally {
      sendingRef.current = false;
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === "message") submitMessage();
    else if (step === "challenge") submitChallenge();
    else run();
  }

  function focusPrompt(event: MouseEvent<HTMLFormElement>) {
    const target = event.target as HTMLElement;
    if (target.closest("button, input, textarea, a, select") || window.getSelection()?.toString()) return;
    const field = step === "message" ? messageRef.current : step === "challenge" ? captchaRef.current : inputRef.current;
    field?.focus({ preventScroll: true });
  }

  return (
    <form
      className={`${styles.terminal} contact-terminal contact-cli`}
      aria-labelledby="contact-terminal-title"
      onSubmit={submit}
      onClick={focusPrompt}
      onPointerDownCapture={sound.unlock}
      onKeyDownCapture={sound.unlock}
    >
      <div className={`term-bar ${styles.bar}`}>
        <div className={styles.barTitle}>
          <i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" />
          <span id="contact-terminal-title">nurbyte@dev: ~/contact</span>
        </div>
        <button
          type="button"
          className={styles.sound}
          aria-label="Typing sound"
          aria-pressed={sound.enabled}
          onClick={() => void sound.toggle()}
        >
          Sound {sound.enabled ? "on" : "off"}
        </button>
      </div>
      <div className="sr-only" role="status" aria-atomic="true">
        <span key={announcement.id}>{announcement.text}</span>
      </div>
      <div ref={viewportRef} className={styles.screen}>
        <div className={styles.history}>
          {lines.map(({ id, text, tone }) => (
            <div
              key={id}
              id={tone === "error" && error === text && id === lines.at(-1)?.id ? "contact-terminal-error" : undefined}
              className={tone === "question" ? styles.question : `cli-${tone}`}
            >
              <TerminalOutput
                text={text}
                active={id === lines.at(-1)?.id}
                tick={id > 1 ? sound.click : undefined}
              />
            </div>
          ))}
        </div>
        {prompt && (
          <div className={styles.field}>
            <label htmlFor="contact-terminal-input" className="sr-only">
              {prompt}
            </label>
            <div className={styles.prompt}>
              <span className={styles.sigil} aria-hidden="true">
                $
              </span>
              <input
                id="contact-terminal-input"
                ref={inputRef}
                value={value}
                onChange={(event) => {
                  setValue(event.target.value);
                  setError("");
                }}
                onKeyDown={selectTopic}
                aria-required="true"
                aria-invalid={Boolean(error)}
                aria-describedby={
                  error
                    ? "contact-terminal-error"
                    : step === "category"
                      ? "contact-topic-help"
                      : undefined
                }
                maxLength={step === "name" ? 80 : step === "email" ? 160 : 20}
                autoComplete={
                  step === "name" ? "name" : step === "email" ? "email" : "off"
                }
                inputMode={step === "email" ? "email" : "text"}
                enterKeyHint="next"
                spellCheck={false}
              />
              <button type="submit" className={styles.action}>
                Continue <CornerDownLeft aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
        {step === "category" && (
          <div className={styles.topics}>
            <p id="contact-topic-help">
              Type a number or use ↑ and ↓ to select a topic.
            </p>
            {categories.map((topic, index) => (
              <button
                key={topic.value}
                type="button"
                className={styles.topic}
                data-active={index === categoryIndex}
                onClick={() => choose(topic)}
              >
                <span>
                  [{index + 1}] {topic.label}
                </span>
                <small>{topic.help}</small>
              </button>
            ))}
          </div>
        )}
        {step === "message" && (
          <div className={styles.field}>
            <label htmlFor="contact-terminal-message" className="sr-only">
              {promptLabels.message}
            </label>
            <div className={styles.compose}>
              <span className={styles.sigil} aria-hidden="true">
                &gt;
              </span>
              <textarea
                id="contact-terminal-message"
                rows={1}
                ref={messageRef}
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  setError("");
                }}
                onKeyDown={(event) => {
                  if (
                    !event.nativeEvent.isComposing &&
                    event.key === "Enter" &&
                    !event.shiftKey
                  ) {
                    event.preventDefault();
                    submitMessage();
                  }
                }}
                maxLength={250}
                aria-required="true"
                aria-invalid={Boolean(error)}
                aria-describedby={
                  error ? "contact-terminal-error" : "contact-message-count"
                }
              />
              <button type="submit" className={styles.action}>Continue <CornerDownLeft aria-hidden="true" /></button>
            </div>
            <div className={styles.composeActions}>
              <span id="contact-message-count">{message.length}/250 · Shift+Enter for a new line</span>
            </div>
          </div>
        )}
        {step === "challenge" && (
            <div className={styles.field}>
              <label htmlFor="contact-captcha" id="contact-question">{captcha ? <TerminalOutput key={captcha.token} text={captcha.question} active tick={sound.click} /> : captchaUnavailable ? "Question unavailable" : "Loading question…"}</label>
              <div className={styles.prompt}>
                <span className={styles.sigil} aria-hidden="true">$</span>
                <input id="contact-captcha" ref={captchaRef} value={captchaAnswer} onChange={(event) => { setCaptchaAnswer(event.target.value); setError(""); }} inputMode="numeric" autoComplete="off" maxLength={20} aria-required="true" aria-invalid={error.toLowerCase().includes("answer")} aria-describedby={error.toLowerCase().includes("answer") ? "contact-terminal-error" : undefined} />
                {captchaUnavailable ? <button type="button" className={styles.action} onClick={() => void loadCaptcha()}>Try again</button> : <button type="submit" className={styles.action} disabled={!captcha}>Send message <CornerDownLeft aria-hidden="true" /></button>}
              </div>
            </div>
        )}
        {step === "done" && (
          <div className={styles.done} ref={doneRef} tabIndex={-1}>
            Session complete.
          </div>
        )}
      </div>
    </form>
  );
}
