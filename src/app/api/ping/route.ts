import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function headerOrNull(request: NextRequest, name: string): string | null {
  return request.headers.get(name);
}

export async function GET(request: NextRequest) {
  const body = {
    success: true,
    message: "Hello from Railway!",
    timestamp: new Date().toISOString(),
    request: {
      host: headerOrNull(request, "host"),
      cfRay: headerOrNull(request, "cf-ray"),
      cfConnectingIp: headerOrNull(request, "cf-connecting-ip"),
      xForwardedFor: headerOrNull(request, "x-forwarded-for"),
      xForwardedProto: headerOrNull(request, "x-forwarded-proto"),
    },
  };

  return NextResponse.json(body, {
    status: 200,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      Pragma: "no-cache",
      Expires: "0",
    },
  });
}
