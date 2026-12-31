"use client";

import { useEffect, useRef, useState } from "react";

const TRIGGER_OPTIONS: string[] = [
  "New email received",
  "Form submitted",
  "Schedule — every hour",
  "Webhook called",
];

const ACTION_OPTIONS: string[] = [
  "Send Slack message",
  "Create spreadsheet row",
  "Generate AI summary",
  "Send email reply",
  "Update CRM record",
  "Call webhook",
];

type StepStatus = "pending" | "running" | "done";

type Step = {
  id: number;
  kind: "trigger" | "action";
  label: string;
  status: StepStatus;
  timestamp: string | null;
};

const STEP_DELAY_MS = 900;

export default function AgentSimulator() {
  const [trigger, setTrigger] = useState<string>(TRIGGER_OPTIONS[0]);
  const [action1, setAction1] = useState<string>(ACTION_OPTIONS[0]);
  const [action2, setAction2] = useState<string>(ACTION_OPTIONS[2]);
  const [action3, setAction3] = useState<string>(ACTION_OPTIONS[3]);
  const [steps, setSteps] = useState<Step[]>([]);
  const [running, setRunning] = useState<boolean>(false);
  const timeoutsRef = useRef<number[]>([]);

  const clearScheduled = () => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  };

  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach((id) => window.clearTimeout(id));
      timeoutsRef.current = [];
    };
  }, []);

  const handleReset = () => {
    clearScheduled();
    setSteps([]);
    setRunning(false);
  };

  const handleRun = () => {
    clearScheduled();
    const initial: Step[] = [
      { id: 0, kind: "trigger", label: trigger, status: "pending", timestamp: null },
      { id: 1, kind: "action", label: action1, status: "pending", timestamp: null },
      { id: 2, kind: "action", label: action2, status: "pending", timestamp: null },
      { id: 3, kind: "action", label: action3, status: "pending", timestamp: null },
    ];
    setSteps(initial);
    setRunning(true);

    initial.forEach((step, index) => {
      const startId = window.setTimeout(() => {
        setSteps((prev) =>
          prev.map((s) => (s.id === step.id ? { ...s, status: "running" } : s)),
        );
      }, index * STEP_DELAY_MS);
      const doneId = window.setTimeout(() => {
        setSteps((prev) =>
          prev.map((s) =>
            s.id === step.id
              ? { ...s, status: "done", timestamp: new Date().toLocaleTimeString() }
              : s,
          ),
        );
        if (index === initial.length - 1) {
          setRunning(false);
        }
      }, index * STEP_DELAY_MS + STEP_DELAY_MS);
      timeoutsRef.current.push(startId, doneId);
    });
  };

  const statusIcon = (status: StepStatus): string =>
    status === "done" ? "✓" : status === "running" ? "…" : "○";

  const statusColor = (status: StepStatus): string =>
    status === "done"
      ? "text-emerald-400"
      : status === "running"
        ? "text-accent"
        : "text-slate-600";

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="trigger" className="mb-2 block text-sm font-semibold text-white">
            Trigger
          </label>
          <select
            id="trigger"
            value={trigger}
            disabled={running}
            onChange={(e) => setTrigger(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-ink p-3 text-slate-300 focus:border-accent focus:outline-none disabled:opacity-50"
          >
            {TRIGGER_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {[
          { id: "action1", value: action1, setter: setAction1, label: "Action 1" },
          { id: "action2", value: action2, setter: setAction2, label: "Action 2" },
          { id: "action3", value: action3, setter: setAction3, label: "Action 3" },
        ].map((a) => (
          <div key={a.id}>
            <label htmlFor={a.id} className="mb-2 block text-sm font-semibold text-white">
              {a.label}
            </label>
            <select
              id={a.id}
              value={a.value}
              disabled={running}
              onChange={(e) => a.setter(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-ink p-3 text-slate-300 focus:border-accent focus:outline-none disabled:opacity-50"
            >
              {ACTION_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleRun}
          disabled={running}
          className="rounded-xl bg-accent px-6 py-2.5 font-semibold text-ink transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {running ? "Running…" : "Run agent"}
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="rounded-xl border border-slate-700 px-6 py-2.5 font-medium text-slate-300 transition hover:border-accent hover:text-accent"
        >
          Reset
        </button>
      </div>

      <div className="mt-6">
        <p className="mb-2 text-sm font-semibold text-white">Run log</p>
        <div className="min-h-40 rounded-2xl border border-slate-800 bg-ink p-4 font-mono text-sm">
          {steps.length === 0 ? (
            <p className="text-slate-600">$ configure the agent above and press "Run agent"</p>
          ) : (
            <ul className="space-y-2">
              {steps.map((step) => (
                <li key={step.id} className="flex items-center gap-3">
                  <span
                    className={`inline-block w-6 text-center font-bold ${statusColor(step.status)} ${
                      step.status === "running" ? "animate-pulse" : ""
                    }`}
                    aria-label={step.status}
                  >
                    {statusIcon(step.status)}
                  </span>
                  <span className="text-slate-400">
                    {step.kind === "trigger" ? "TRIGGER" : "ACTION"}
                  </span>
                  <span className="text-slate-200">{step.label}</span>
                  {step.timestamp && (
                    <span className="ml-auto text-xs text-slate-500">{step.timestamp}</span>
                  )}
                </li>
              ))}
              {!running && steps.length > 0 && (
                <li className="pt-2 text-emerald-400">$ run complete — all steps executed</li>
              )}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
