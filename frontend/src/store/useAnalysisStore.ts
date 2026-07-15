import { create } from "zustand";
import type { AnalysisResult, BusinessInputForm } from "@/lib/types";

export const DEFAULT_INPUT: BusinessInputForm = {
  company_name: "Sample Business Inc.",
  revenue: 12_500_000,
  cost: 9_200_000,
  debt: 4_800_000,
  assets: 18_000_000,
  cash: 2_100_000,
  growth_rate: 0.14,
  inflation_rate: 0.045,
  industry_risk_factor: 1.2,
  forecast_years: 7,
};

interface AnalysisStore {
  input: BusinessInputForm;
  result: AnalysisResult | null;
  isLoading: boolean;
  error: string | null;
  setInput: (input: BusinessInputForm) => void;
  patchInput: (patch: Partial<BusinessInputForm>) => void;
  setResult: (result: AnalysisResult) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useAnalysisStore = create<AnalysisStore>((set) => ({
  input: DEFAULT_INPUT,
  result: null,
  isLoading: false,
  error: null,
  setInput: (input) => set({ input }),
  patchInput: (patch) => set((s) => ({ input: { ...s.input, ...patch } })),
  setResult: (result) => set({ result, error: null }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));
