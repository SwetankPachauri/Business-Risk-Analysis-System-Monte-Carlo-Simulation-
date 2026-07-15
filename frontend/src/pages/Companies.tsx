import { useEffect, useState } from "react";
import { Building2 } from "lucide-react";
import { api, getApiErrorMessage } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Table, Thead, Tr, Th, Td } from "@/components/ui/Table";

interface CompanyRow {
  id: number;
  name: string;
  created_at: string;
  analysis_count: number;
}

export function Companies() {
  const [companies, setCompanies] = useState<CompanyRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<CompanyRow[]>("/companies")
      .then((res) => setCompanies(res.data))
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-text-primary">Companies</h1>
        <p className="text-sm text-text-secondary mt-0.5">
          Saved analyses, persisted to PostgreSQL via the Companies API.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Portfolio</CardTitle>
        </CardHeader>
        <CardContent className="px-0 py-0">
          {loading ? (
            <div className="px-5 py-8 text-sm text-text-secondary">Loading...</div>
          ) : error ? (
            <div className="px-5 py-8 text-sm text-danger">
              {error}. (Persistence requires a running PostgreSQL instance &mdash; see backend/README.)
            </div>
          ) : companies.length === 0 ? (
            <div className="px-5 py-10 flex flex-col items-center gap-2 text-text-tertiary">
              <Building2 size={28} strokeWidth={1.25} />
              <p className="text-sm">No companies saved yet.</p>
              <p className="text-xs">
                Save an analysis via <span className="font-data">POST /api/companies/&#123;name&#125;/analyses</span>.
              </p>
            </div>
          ) : (
            <Table>
              <Thead>
                <Tr>
                  <Th>Company</Th>
                  <Th>Saved Analyses</Th>
                  <Th>Created</Th>
                </Tr>
              </Thead>
              <tbody>
                {companies.map((c) => (
                  <Tr key={c.id}>
                    <Td className="font-sans font-medium text-text-primary">{c.name}</Td>
                    <Td>{c.analysis_count}</Td>
                    <Td>{new Date(c.created_at).toLocaleDateString()}</Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
