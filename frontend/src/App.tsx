import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Dashboard } from "@/pages/Dashboard";
import { BusinessInputPage } from "@/pages/BusinessInput";
import { FinancialAnalysis } from "@/pages/FinancialAnalysis";
import { MonteCarlo } from "@/pages/MonteCarlo";
import { ScenarioAnalysis } from "@/pages/ScenarioAnalysis";
import { SensitivityAnalysis } from "@/pages/SensitivityAnalysis";
import { InvestmentReport } from "@/pages/InvestmentReport";
import { Companies } from "@/pages/Companies";
import { Settings } from "@/pages/Settings";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/companies" element={<Companies />} />
          <Route path="/input" element={<BusinessInputPage />} />
          <Route path="/financials" element={<FinancialAnalysis />} />
          <Route path="/monte-carlo" element={<MonteCarlo />} />
          <Route path="/scenario" element={<ScenarioAnalysis />} />
          <Route path="/sensitivity" element={<SensitivityAnalysis />} />
          <Route path="/report" element={<InvestmentReport />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
