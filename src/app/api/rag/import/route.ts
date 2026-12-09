import type { NextRequest } from "next/server";
import { type PolicyDocument } from "@/content/rag-corpus";
import {
  deleteStoredDocument,
  importDocuments,
  listStoredCorpus,
  resetToDefaultCorpus,
} from "@/lib/rag-sqlite-store";

const WINDOW_MS = 60_000;
const MAX_WRITES_PER_WINDOW = 25;
const writeWindows = new Map<string, { count: number; resetAt: number }>();

function checkWriteRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const existing = writeWindows.get(clientKey);
  if (!existing || existing.resetAt <= now) {
    writeWindows.set(clientKey, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (existing.count >= MAX_WRITES_PER_WINDOW) return false;
  existing.count += 1;
  return true;
}

export async function POST(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");
  const clientIp = forwarded?.split(",")[0]?.trim() || "local";

  if (!checkWriteRateLimit(clientIp)) {
    return Response.json(
      { error: "Too many database updates. Please wait a minute." },
      { status: 429 },
    );
  }

  let parsed: {
    action?: "upsert" | "reset" | "delete";
    docId?: string;
    document?: Partial<PolicyDocument>;
    documents?: Partial<PolicyDocument>[];
  };
  try {
    parsed = (await request.json()) as {
      action?: "upsert" | "reset" | "delete";
      docId?: string;
      document?: Partial<PolicyDocument>;
      documents?: Partial<PolicyDocument>[];
    };
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (parsed.action === "reset") {
    const summary = resetToDefaultCorpus();
    return Response.json({
      status: "ok",
      action: "reset",
      ...summary,
      corpus: listStoredCorpus(),
    });
  }

  if (parsed.action === "delete" && typeof parsed.docId === "string") {
    const deleted = deleteStoredDocument(parsed.docId.trim());
    return Response.json({
      status: "ok",
      action: "delete",
      deleted,
      corpus: listStoredCorpus(),
    });
  }

  const incomingDocs = Array.isArray(parsed.documents)
    ? parsed.documents
    : parsed.document && typeof parsed.document === "object"
      ? [parsed.document]
      : [];

  if (incomingDocs.length === 0) {
    return Response.json(
      { error: "Provide at least one document to add or update." },
      { status: 400 },
    );
  }

  const current = listStoredCorpus();
  if (
    current.documents.length >= 25 &&
    !incomingDocs.every((d) =>
      current.documents.some((existing) => existing.id === d.id),
    )
  ) {
    return Response.json(
      {
        error:
          "Knowledge base limit reached (25 docs). Edit an existing doc or reset defaults.",
      },
      { status: 400 },
    );
  }

  const cleanDocs: PolicyDocument[] = [];
  let nextNum = current.documents.length + 1;

  for (const rawDoc of incomingDocs) {
    const title = (rawDoc.title ?? "").trim().slice(0, 120);
    const content = (rawDoc.content ?? "").trim().slice(0, 4000);
    if (title.length < 3 || content.length < 15) {
      return Response.json(
        {
          error:
            "Title (3+ chars) and document content (15+ chars) are required.",
        },
        { status: 400 },
      );
    }

    let id = (rawDoc.id ?? "").trim().toUpperCase();
    if (!id) {
      while (
        current.documents.some(
          (d) => d.id === `DOC-${String(nextNum).padStart(3, "0")}`,
        )
      ) {
        nextNum += 1;
      }
      id = `DOC-${String(nextNum).padStart(3, "0")}`;
      nextNum += 1;
    }

    cleanDocs.push({
      id,
      title,
      version: (rawDoc.version ?? "v1.0").trim().slice(0, 16) || "v1.0",
      date: new Date().toISOString().slice(0, 10),
      author:
        (rawDoc.author ?? "Department Contributor").trim().slice(0, 60) ||
        "Department Contributor",
      sourceUrl: rawDoc.sourceUrl || `https://handbook.internal/dept/${id}`,
      content,
    });
  }

  const summary = importDocuments(cleanDocs);
  return Response.json({
    status: "ok",
    action: "upsert",
    savedIds: cleanDocs.map((d) => d.id),
    ...summary,
    corpus: listStoredCorpus(),
  });
}
