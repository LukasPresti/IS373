import { runSQLiteEvaluationSuite } from "@/lib/rag-sqlite-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const summary = await runSQLiteEvaluationSuite();
  return Response.json(summary);
}

