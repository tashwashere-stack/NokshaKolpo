"use client";

import { useEffect, useRef } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { usePlanner } from "@/lib/planner/usePlanner";
import { Stepper } from "./Stepper";
import { InputsPanel } from "./InputsPanel";
import { LayoutPanel } from "./LayoutPanel";
import { CompliancePanel } from "./CompliancePanel";
import { EvacuationPanel } from "./EvacuationPanel";
import { CustomizerPanel } from "@/components/customizer/CustomizerPanel";

export function PlannerApp() {
  const planner = usePlanner();
  const { state, actions, hasResult, params, stale } = planner;
  const step = hasResult ? state.step : "inputs";
  const topRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  // Bring the stepper back into view when the user moves between steps.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const el = topRef.current;
    if (el && el.getBoundingClientRect().top < 0) {
      el.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  }, [step]);

  return (
    <div className={`mx-auto px-6 pb-8 pt-10 ${step === "customize" ? "max-w-[88rem]" : "max-w-6xl"}`}>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-3 flex flex-wrap gap-2">
            <Badge tint="teal">Category 2.5</Badge>
            <Badge tint="violet">SDG 8.8</Badge>
            <Badge tint="amber">Mock data · Round 1 prototype</Badge>
          </div>
          <h1 className="text-3xl font-semibold text-white sm:text-4xl">AI floor planner</h1>
          <p className="mt-2 text-fg-muted">
            {hasResult ? (
              <>
                {params.facilityName} · {params.width} × {params.length} m · {params.workers.toLocaleString("en-US")} workers
                {stale && <span className="ml-2 text-amber">(inputs edited — regenerate to update)</span>}
              </>
            ) : (
              "Constraint-based layout generation, compliance checks, evacuation analysis and drag-and-drop customization."
            )}
          </p>
        </div>
        {hasResult && (
          <Button variant="ghost" size="sm" onClick={actions.reset}>
            <Icon name="reset" className="h-3.5 w-3.5" /> Start over
          </Button>
        )}
      </div>

      <div ref={topRef} className="scroll-mt-24" />
      <Stepper current={step} unlocked={hasResult} onSelect={actions.setStep} />

      <div className="mt-6 animate-fade-up" key={step}>
        {step === "inputs" && <InputsPanel planner={planner} />}
        {step === "layout" && <LayoutPanel planner={planner} />}
        {step === "compliance" && <CompliancePanel planner={planner} />}
        {step === "evacuation" && <EvacuationPanel planner={planner} />}
        {step === "customize" && <CustomizerPanel planner={planner} />}
      </div>
    </div>
  );
}
