import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, Play, AlertCircle } from "lucide-react";
import { useAnalysisStore } from "@/store/useAnalysisStore";
import { runAnalysis, uploadBusinessInputFile, getApiErrorMessage } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { BusinessInputForm } from "@/lib/types";

type FieldDef = {
  key: keyof BusinessInputForm;
  label: string;
  hint: string;
  step?: string;
  min?: number;
  max?: number;
};

const FIELDS: FieldDef[] = [
  { key: "revenue", label: "Revenue (USD)", hint: "Annual revenue, must be positive", min: 0.01 },
  { key: "cost", label: "Cost (USD)", hint: "Annual operating cost, must be positive", min: 0.01 },
  { key: "debt", label: "Debt (USD)", hint: "Total debt", min: 0 },
  { key: "assets", label: "Assets (USD)", hint: "Total assets, must exceed cash", min: 0.01 },
  { key: "cash", label: "Cash (USD)", hint: "Cash and equivalents, cannot exceed assets", min: 0 },
  { key: "growth_rate", label: "Growth Rate", hint: "0–2 (0%–200% annual)", step: "0.01", min: 0, max: 2 },
  { key: "inflation_rate", label: "Inflation Rate", hint: "0–1 (0%–100% annual)", step: "0.001", min: 0, max: 1 },
  { key: "industry_risk_factor", label: "Industry Risk Factor", hint: "0–2 multiplier", step: "0.01", min: 0, max: 2 },
  { key: "forecast_years", label: "Forecast Years", hint: "1–30 years", step: "1", min: 1, max: 30 },
];

function validate(input: BusinessInputForm): Record<string, string> {
  const errors: Record<string, string> = {};
  if (input.revenue <= 0) errors.revenue = "Revenue must be positive.";
  if (input.cost <= 0) errors.cost = "Cost must be positive.";
  if (input.debt < 0) errors.debt = "Debt cannot be negative.";
  if (input.assets <= 0) errors.assets = "Assets must be positive.";
  if (input.cash < 0) errors.cash = "Cash cannot be negative.";
  if (input.cash > input.assets) errors.cash = "Cash cannot exceed total assets.";
  if (input.growth_rate < 0 || input.growth_rate > 2) errors.growth_rate = "Must be between 0 and 2.";
  if (input.inflation_rate < 0 || input.inflation_rate > 1) errors.inflation_rate = "Must be between 0 and 1.";
  if (input.industry_risk_factor < 0 || input.industry_risk_factor > 2) errors.industry_risk_factor = "Must be between 0 and 2.";
  if (input.forecast_years < 1 || input.forecast_years > 30) errors.forecast_years = "Must be between 1 and 30.";
  return errors;
}

export function BusinessInputPage() {
  const { input, patchInput, setInput, setResult, setLoading, setError, isLoading, error } = useAnalysisStore();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  async function handleFile(file: File) {
    setUploadStatus("Parsing file...");
    try {
      const parsed = await uploadBusinessInputFile(file);
      setInput({ ...input, ...parsed });
      setUploadStatus(`Loaded ${Object.keys(parsed).length} fields from ${file.name}.`);
    } catch (err) {
      setUploadStatus(getApiErrorMessage(err));
    }
  }

  async function handleSubmit() {
    const validationErrors = validate(input);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);
    setError(null);
    try {
      const result = await runAnalysis(input);
      setResult(result);
      navigate("/");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-lg font-semibold text-text-primary">Business Input</h1>
        <p className="text-sm text-text-secondary mt-0.5">
          Enter the inputs manually, or upload a CSV / Excel file to prefill the form.
        </p>
      </div>

      <Card>
        <CardHeader className="flex items-center justify-between flex-row">
          <CardTitle>Bulk Upload</CardTitle>
          <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
            <Upload size={14} /> Upload CSV / Excel
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
              e.target.value = "";
            }}
          />
        </CardHeader>
        {uploadStatus && (
          <CardContent>
            <p className="text-xs text-text-secondary font-data">{uploadStatus}</p>
          </CardContent>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Company</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            label="Company Name"
            value={input.company_name}
            onChange={(e) => patchInput({ company_name: e.target.value })}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Financial Inputs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {FIELDS.map((f) => (
              <Input
                key={f.key}
                id={f.key}
                label={f.label}
                hint={f.hint}
                error={errors[f.key]}
                type="number"
                step={f.step ?? "1"}
                min={f.min}
                max={f.max}
                value={input[f.key]}
                onChange={(e) =>
                  patchInput({ [f.key]: f.key === "forecast_years" ? parseInt(e.target.value || "0", 10) : parseFloat(e.target.value) } as Partial<BusinessInputForm>)
                }
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="flex items-center gap-2 text-sm text-danger bg-danger/10 border border-danger/30 rounded px-4 py-3">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      <div className="flex justify-end">
        <Button size="lg" onClick={handleSubmit} disabled={isLoading}>
          <Play size={15} />
          {isLoading ? "Running 10,000 simulations..." : "Run Analysis"}
        </Button>
      </div>
    </div>
  );
}
