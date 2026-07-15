import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAnalysisStore } from "@/store/useAnalysisStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Table, Thead, Tr, Th, Td } from "@/components/ui/Table";
import { SensitivityChart } from "@/components/charts/SensitivityChart";
import { TornadoChart } from "@/components/charts/TornadoChart";

export function SensitivityAnalysis() {
  const { result } = useAnalysisStore();
  const navigate = useNavigate();

  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <p className="text-text-secondary text-sm">No analysis has been run yet.</p>
        <Button onClick={() => navigate("/input")}>
          Run an analysis <ArrowRight size={14} />
        </Button>
      </div>
    );
  }

  const sensitivity = [...result.sensitivity_analysis].sort((a, b) => a.impact_rank - b.impact_rank);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-text-primary">Sensitivity Analysis</h1>
        <p className="text-sm text-text-secondary mt-0.5">
          {result.company_name} &middot; One-at-a-time perturbation, &plusmn;10/20/30%
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Variable Importance Ranking</CardTitle>
        </CardHeader>
        <CardContent className="px-0 py-0">
          <Table>
            <Thead>
              <Tr>
                <Th className="w-16">Rank</Th>
                <Th>Variable</Th>
                <Th>&minus;30% Impact</Th>
                <Th>+30% Impact</Th>
                <Th>Total Range</Th>
              </Tr>
            </Thead>
            <tbody>
              {sensitivity.map((s) => (
                <Tr key={s.variable}>
                  <Td className="text-text-tertiary">#{s.impact_rank}</Td>
                  <Td className="font-sans font-medium text-text-primary">{s.variable}</Td>
                  <Td className="text-danger">${s.negative_delta.toFixed(2)}M</Td>
                  <Td className="text-success">${s.positive_delta.toFixed(2)}M</Td>
                  <Td>${s.range.toFixed(2)}M</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Tornado Chart &mdash; &plusmn;30% Impact</CardTitle>
          </CardHeader>
          <CardContent>
            <TornadoChart data={sensitivity} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Influence Ranking &mdash; Total Impact Range</CardTitle>
          </CardHeader>
          <CardContent>
            <SensitivityChart data={sensitivity} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
