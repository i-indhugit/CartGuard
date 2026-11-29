import { NextResponse } from 'next/server';
import { connectToDatabase, isDatabaseConfigured } from '@/lib/mongodb';
import { Device } from '@/models/Device';
import { sampleDevices } from '@/data/demoCatalog';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json({
        devices: sampleDevices.map((d, i) => ({ ...d, _id: `demo_dev_${i + 1}` })),
        dataSource: 'local_demo_catalog',
      });
    }

    await connectToDatabase();
    const devices = await Device.find().sort({ brand: 1, model: 1 }).lean();

    return NextResponse.json({
      devices,
      dataSource: 'mongodb',
    });
  } catch (error) {
    console.error('Devices API Error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve predefined devices.' },
      { status: 500 }
    );
  }
}
