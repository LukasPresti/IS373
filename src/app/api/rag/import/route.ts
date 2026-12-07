import type { NextRequest } from "next/server";
import { policyCorpus, type PolicyDocument } from "@/content/rag-corpus";
import {
  importDocuments,
  verifyAdminBearerToken,
} from "@/lib/rag-sqlite-store";

export async function POST(request: NextRequest) {
  if (!verifyAdminBearerToken(request.headers.get("authorization"))) {
    return Response.json(
      {
        error:
          "Forbidden: server-side admin token required to import or modify corpus documents.",
      },
      { status: 403 },
    );
  }

  let customDocs: PolicyDocument[] | undefined;
  try {
    const raw = await request.text();
    if (raw.trim().length > 0) {
      const parsed = JSON.parse(raw) as { documents?: PolicyDocument[] };
      if (Array.isArray(parsed.documents) && parsed.documents.length > 0) {
        for (const doc of parsed.documents) {
          if (
            typeof doc.id !== "string" ||
            typeof doc.title !== "string" ||
            typeof doc.version !== "string" ||
            typeof doc.content !== "string"
          ) {
            return Response.json(
              {
                error:
                  "Each document requires id, title, version, and content.",
              },
              { status: 400 },
            );
          }
        }
        customDocs = parsed.documents.map((d) => ({
          id: d.id,
          title: d.title,
          version: d.version,
          date: d.date || new Date().toISOString().slice(0, 10),
          author: d.author || "Campus Policy Authority",
          sourceUrl: d.sourceUrl || `https://campus.edu/policies/${d.id}`,
          content: d.content,
        }));
      }
    }
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const summary = importDocuments(customDocs ?? policyCorpus);
  return Response.json({ status: "ok", ...summary });
}
