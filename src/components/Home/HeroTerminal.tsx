"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";

const commands = [
  {
    name: "help",
    description: "List portfolio commands.",
    status: "Portfolio commands listed.",
  },
  {
    name: "projects",
    description: "Show links to NurByte projects.",
    status: "Project links available.",
  },
  {
    name: "about",
    description: "Show the studio profile link.",
    status: "Studio profile link available.",
  },
  {
    name: "contact",
    description: "Show the contact form link.",
    status: "Contact form link available.",
  },
  {
    name: "clear",
    description: "Clear the transcript.",
    status: "Transcript cleared.",
  },
] as const;

const results = {
  projects: [
    { href: "#projects", label: "Featured projects" },
    { href: "/docflow", label: "DocFlow" },
    { href: "/hosts-editor", label: "Hosts Editor" },
  ],
  about: [{ href: "#about", label: "About NurByte" }],
  contact: [{ href: "#contact", label: "Contact form" }],
};

const inputLimit = 64;
const transcriptLimit = 12;
const subscribeToHydration = () => () => {};

type Command = (typeof commands)[number]["name"];
type Result = Exclude<Command, "clear"> | "invalid";
type Entry = { id: number; result: Result };

function TerminalResult({ result }: { result: Result }) {
  if (result === "help") {
    return (
      <ul>
        {commands.map(({ name, description }) => (
          <li key={name}>
            <code>{name}</code> · {description}
          </li>
        ))}
      </ul>
    );
  }
  if (result === "invalid") {
    return <p>Unknown command. Type help or choose a command above.</p>;
  }
  return (
    <ul>
      {results[result].map(({ href, label }) => (
        <li key={href}>
          <a href={href}>{label}</a>
        </li>
      ))}
    </ul>
  );
}

export default function HeroTerminal() {
  const interactive = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );
  const [input, setInput] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [announcement, setAnnouncement] = useState({ id: 0, text: "" });
  const counter = useRef(0);
  const transcript = useRef<HTMLDivElement>(null);
  const followOutput = useRef(true);

  useEffect(() => {
    const output = transcript.current;
    if (output && followOutput.current) output.scrollTop = output.scrollHeight;
  }, [entries]);

  function run(raw: string) {
    const value = raw.trim().toLowerCase();
    const malformed = raw.length > inputLimit || /[\r\n]/.test(raw);
    if (!value && !malformed) return;

    const command = malformed
      ? undefined
      : commands.find(({ name }) => name === value);
    const id = ++counter.current;
    setInput("");

    if (command?.name === "clear") {
      followOutput.current = true;
      setEntries([]);
      setAnnouncement({ id, text: command.status });
      return;
    }

    const output = transcript.current;
    followOutput.current =
      !output ||
      output.scrollHeight - output.clientHeight - output.scrollTop <= 4;
    const result = command?.name ?? "invalid";
    setEntries((previous) => [
      ...previous.slice(1 - transcriptLimit),
      { id, result },
    ]);
    setAnnouncement({
      id,
      text:
        command?.status ??
        "Unknown command. Type help or choose a command above.",
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run(input);
  }

  return (
    <section className="terminal" aria-labelledby="portfolio-terminal-label">
      <div className="term-bar">
        <i aria-hidden="true" />
        <i aria-hidden="true" />
        <i aria-hidden="true" />
        <span id="portfolio-terminal-label">NurByte portfolio terminal</span>
      </div>
      <form className="terminal-prompt" onSubmit={submit}>
        <label className="sr-only" htmlFor="portfolio-command">
          Command
        </label>
        <span aria-hidden="true">$</span>
        <textarea
          id="portfolio-command"
          rows={1}
          disabled={!interactive}
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
          placeholder="Type a command"
          value={input}
          onChange={(event) =>
            setInput(event.currentTarget.value.slice(0, inputLimit + 1))
          }
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <button type="submit" disabled={!interactive}>
          Run
        </button>
      </form>
      <div
        className="terminal-commands"
        aria-label="Available commands"
        role="group"
      >
        {commands.map(({ name }) => (
          <button
            key={name}
            type="button"
            disabled={!interactive}
            onClick={() => run(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <div
        ref={transcript}
        className="terminal-transcript"
        role="region"
        aria-label="Command transcript"
        tabIndex={0}
      >
        {entries.length === 0 ? (
          <p>Choose a command or type help.</p>
        ) : (
          <ol>
            {entries.map(({ id, result }) => (
              <li key={id} className="terminal-entry">
                {result !== "invalid" && <code>{`$ ${result}`}</code>}
                <TerminalResult result={result} />
              </li>
            ))}
          </ol>
        )}
      </div>
      <div role="status" className="sr-only">
        <span key={announcement.id}>{announcement.text}</span>
      </div>
      <noscript>Enable JavaScript to run portfolio commands.</noscript>
    </section>
  );
}
