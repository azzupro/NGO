import Razorpay from 'razorpay';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
	const keyId = process.env.RAZORPAY_KEY_ID;
	const keySecret = process.env.RAZORPAY_KEY_SECRET;

	if (!keyId || !keySecret) {
		console.error(
			'Missing RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET. Add them to .env.local and restart the dev server.'
		);
		return NextResponse.json(
			{ error: 'Razorpay is not configured on the server.' },
			{ status: 500 }
		);
	}

	const razorpay = new Razorpay({
		key_id: keyId,
		key_secret: keySecret,
	});

	const { amount, currency } = (await request.json()) as {
		amount: string;
		currency: string;
	};

	const options = {
		amount: amount,
		currency: currency || 'INR',
		receipt: 'rcp1',
	};

	try {
		const order = await razorpay.orders.create(options);
		return NextResponse.json({ orderId: order.id }, { status: 200 });
	} catch (error: unknown) {
		console.error('Razorpay order creation failed:', error);
		const message =
			error instanceof Error ? error.message : 'Failed to create order';
		return NextResponse.json({ error: message }, { status: 500 });
	}
}
