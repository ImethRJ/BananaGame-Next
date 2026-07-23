import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const API_URL = 'https://marcconrad.com/uob/banana/api.php';
  const MAX_RETRIES = 3;
  
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(API_URL, {
        cache: 'no-store',
        signal: AbortSignal.timeout(5000), // 5 seconds timeout per fetch
      });

      if (!response.ok) {
        throw new Error(`API returned status ${response.status}`);
      }

      const data = await response.json();

      // Validate required response fields
      if (!data.question || typeof data.solution === 'undefined') {
        throw new Error('API returned invalid puzzle data');
      }

      return NextResponse.json({
        imageUrl: data.question,
        solution: data.solution,
      });
    } catch (error: any) {
      console.error(`Attempt ${attempt} to fetch puzzle failed:`, error.message || error);
      
      if (attempt === MAX_RETRIES) {
        return NextResponse.json(
          { error: 'Failed to fetch puzzle from upstream provider. Please try again.' },
          { status: 502 }
        );
      }
      // Wait 300ms before retrying
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }
}
