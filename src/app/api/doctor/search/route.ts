import { NextRequest, NextResponse } from 'next/server';
import { searchDoctorCases } from '@/app/actions';

export async function POST(request: NextRequest) {
    try {
        const { doctorId, keyword } = await request.json();

        if (!doctorId || !keyword) {
            return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
        }

        const results = await searchDoctorCases(doctorId, keyword);

        return NextResponse.json({ results });
    } catch (error) {
        console.error('Search API error:', error);
        return NextResponse.json({ error: 'Search failed' }, { status: 500 });
    }
}
