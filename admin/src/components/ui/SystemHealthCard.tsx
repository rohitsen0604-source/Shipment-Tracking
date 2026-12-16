"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Database, RefreshCw, Server, XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { fetchApiHealth } from "@/lib/api/health";
import type { HealthCheckData } from "@/types/api";

type HealthState =
  | { status: "loading" }
  | { status: "online"; data: HealthCheckData }
  | { status: "offline"; message: string };

export function SystemHealthCard() {
  const [state, setState] = useState<HealthState>({ status: "loading" });

  const checkHealth = useCallback(async () => {
    setState({ status: "loading" });
    try {
      const data = await fetchApiHealth();
      setState({ status: "online", data });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not reach backend health endpoint.";
      setState({ status: "offline", message });
    }
  }, []);

  useEffect(() => {
    void checkHealth();
  }, [checkHealth]);

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-muted text-charcoal">
            <Server className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-charcoal">
              Shared Backend API Connection
            </h2>
            <p className="text-xs text-zinc-500">
              Live probe of <span className="font-mono">GET /api/health</span>
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void checkHealth()}
          disabled={state.status === "loading"}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${state.status === "loading" ? "animate-spin" : ""}`}
          />
          Recheck
        </Button>
      </div>

      {state.status === "loading" ? (
        <div className="rounded-xl border border-border-subtle bg-surface-muted px-4 py-3 text-xs text-zinc-600">
          Checking backend health endpoint...
        </div>
      ) : null}

      {state.status === "offline" ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">Backend Unreachable</p>
            <p className="mt-0.5 text-red-600">{state.message}</p>
          </div>
        </div>
      ) : null}

      {state.status === "online" ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              API Status
            </div>
            <p className="mt-1 font-mono text-sm font-semibold text-charcoal">
              {state.data.status.toUpperCase()} ({state.data.environment})
            </p>
          </div>

          <div className="rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
              <Database className="h-3.5 w-3.5 text-accent" />
              PostgreSQL
            </div>
            <p className="mt-1 font-mono text-sm font-semibold text-charcoal">
              {state.data.database}
            </p>
          </div>

          <div className="rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-3">
            <div className="text-xs font-medium text-zinc-500">Service</div>
            <p className="mt-1 font-mono text-sm font-semibold text-charcoal">
              {state.data.service}
            </p>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
