import { NextRequest, NextResponse } from "next/server";
import { proxyGet } from "@/lib/proxy-client";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string[] }> }
) {
  const { slug } = await context.params;
  const search = req.nextUrl.search;
  const endpoint = slug.join("/");
  const upstreamPath = `/api/dashboard/${endpoint}${search}`;

  try {
    const result = await proxyGet(upstreamPath);

    // Fallback for auth-gated dashboard config endpoints
    if (result.status === 401 || result.status === 403) {
      if (endpoint === "labels") {
        return NextResponse.json({ labels: {} }, { status: 200 });
      }
      if (endpoint === "custom-cards") {
        return NextResponse.json({ settings: [] }, { status: 200 });
      }
      return NextResponse.json({ settings: {} }, { status: 200 });
    }

    return new NextResponse(new Uint8Array(result.body), {
      status: result.status,
      headers: { "Content-Type": result.contentType },
    });
  } catch {
    if (endpoint === "labels") {
      return NextResponse.json({ labels: {} }, { status: 200 });
    }
    if (endpoint === "custom-cards") {
      return NextResponse.json({ settings: [] }, { status: 200 });
    }
    return NextResponse.json({ settings: {} }, { status: 200 });
  }
}
