import { listStoredCorpus } from "@/lib/rag-sqlite-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = listStoredCorpus();
  return Response.json(data);
}

