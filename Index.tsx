import { useState, useEffect } from "react";
import { FileText, Calculator, ShieldCheck, Menu, X, RotateCcw } from "lucide-react";
import AppSidebar from "@/components/AppSidebar";
import StepIndicator from "@/components/StepIndicator";
import StepTraitement from "@/components/StepTraitement";
import StepCalcul from "@/components/StepCalcul";
import StepDecision from "@/components/StepDecision";
import { FiscalEntry, CalculResult, loadFiscalData } from "@/lib/fiscalData";
import { cn } from "@/lib/utils";

const STEPS = [
  { label: "Traitement", description: "Analyse fiscale" },
  { label: "Calcul", description: "IS & Acomptes" },
  { label: "Décision", description: "Scoring risque" },
];

const Index = () => {
  const [entries, setEntries] = useState<FiscalEntry[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [maxReached, setMaxReached] = useState(0);
  const [selectedEntry, setSelectedEntry] = useState<FiscalEntry | null>(null);
  const [calculResult, setCalculResult] = useState<CalculResult | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    loadFiscalData().then(setEntries);
  }, []);

  const handleTraitementResult = (entry: FiscalEntry) => {
    setSelectedEntry(entry);
    setCurrentStep(1);
    setMaxReached((m) => Math.max(m, 1));
  };

  const handleCalculResult = (result: CalculResult) => {
    setCalculResult(result);
    setCurrentStep(2);
    setMaxReached((m) => Math.max(m, 2));
  };

  const handleReset = () => {
    setCurrentStep(0);
    setMaxReached(0);
    setSelectedEntry(null);
    setCalculResult(null);
    setMobileMenuOpen(false);
  };

  const handleStepClick = (step: number) => {
    setCurrentStep(step);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop sidebar */}
      <AppSidebar
        currentStep={currentStep}
        onStepClick={handleStepClick}
        maxReached={maxReached}
        onReset={handleReset}
      />

      {/* Main area */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="gradient-erp text-primary-foreground h-14 flex items-center px-4 md:px-6 shadow-sm">
          <button
            className="md:hidden mr-3 p-1"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-bold tracking-tight md:hidden">BFC</h1>
            <span className="hidden md:block text-sm font-medium opacity-80">
              Module {currentStep + 1} – {STEPS[currentStep].label}
            </span>
          </div>
          <span className="ml-auto text-[11px] opacity-50 hidden sm:block">Bakari Fiscal Controll v1.0</span>
        </header>

        {/* Mobile nav dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden gradient-erp text-primary-foreground border-t border-sidebar-border animate-in slide-in-from-top-2 duration-200">
            {STEPS.map((s, i) => (
              <button
                key={i}
                disabled={i > maxReached}
                onClick={() => handleStepClick(i)}
                className={cn(
                  "w-full text-left px-5 py-3 text-sm border-b border-sidebar-border/30 transition-colors",
                  i === currentStep && "bg-sidebar-accent font-semibold",
                  i > maxReached && "opacity-30 cursor-not-allowed"
                )}
              >
                {s.label} – {s.description}
              </button>
            ))}
            <button onClick={handleReset} className="w-full text-left px-5 py-3 text-xs opacity-60">
              <RotateCcw className="w-3 h-3 inline mr-2" />Nouvelle analyse
            </button>
          </div>
        )}

        {/* Content */}
        <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8">
          {/* Mobile step indicator */}
          <div className="md:hidden mb-6">
            <StepIndicator steps={STEPS} currentStep={currentStep} />
          </div>

          {currentStep === 0 && (
            <StepTraitement entries={entries} onResult={handleTraitementResult} />
          )}
          {currentStep === 1 && (
            <StepCalcul onResult={handleCalculResult} />
          )}
          {currentStep === 2 && selectedEntry && calculResult && (
            <StepDecision entry={selectedEntry} calculResult={calculResult} onReset={handleReset} />
          )}
        </main>

        {/* Footer */}
        <footer className="text-center py-4 text-[11px] text-muted-foreground border-t">
          BFC © 2026 – Bakari Fiscal Controll | Créé par Walid Bakari
        </footer>
      </div>
    </div>
  );
};

export default Index;
