import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

export function Settings() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-lg font-semibold text-text-primary">Settings</h1>
        <p className="text-sm text-text-secondary mt-0.5">Platform configuration</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Engine</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-text-secondary">Monte Carlo Simulations</span>
            <span className="font-data text-text-primary">10,000</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-secondary">Random Seed</span>
            <span className="font-data text-text-primary">42 (deterministic)</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-secondary">Sensitivity Perturbations</span>
            <span className="font-data text-text-primary">&plusmn;10% / &plusmn;20% / &plusmn;30%</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>API</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-text-secondary">Backend</span>
            <span className="font-data text-text-primary">FastAPI</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-secondary">Base Path</span>
            <span className="font-data text-text-primary">/api</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
