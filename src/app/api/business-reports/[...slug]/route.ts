import { NextRequest, NextResponse } from "next/server";
import { proxyGet } from "@/lib/proxy-client";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string[] }> }
) {
  const { slug } = await context.params;
  const search = req.nextUrl.search;
  const upstreamPath = `/api/business-reports/${slug.join("/")}${search}`;

  try {
    const result = await proxyGet(upstreamPath);

    if (result.status === 401 || result.status === 403) {
      return NextResponse.json(
        { data: null, meta: { fallback: true, upstreamStatus: result.status } },
        { status: 200 }
      );
    }

    const headers = new Headers();
    headers.set("Content-Type", result.contentType);
    if (result.contentDisposition) {
      headers.set("Content-Disposition", result.contentDisposition);
    }

    return new NextResponse(new Uint8Array(result.body), {
      status: result.status,
      headers,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Proxy error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 502 }
    );
  }
}
