import { NextResponse } from 'next/server';

export async function GET() {
  return new Response(
    JSON.stringify({ success: true, message: 'API is working' }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );
}
