import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { insertDonation } from '@/lib/admin/donations-db';

const generatedSignature = (
	razorpayOrderId: string,
	razorpayPaymentId: string
) => {
	const keySecret = process.env.RAZORPAY_KEY_SECRET;
	if (!keySecret) {
		throw new Error(
			'Razorpay key secret is not defined in environment variables.'
		);
	}
	const sig = crypto
		.createHmac('sha256', keySecret)
		.update(razorpayOrderId + '|' + razorpayPaymentId)
		.digest('hex');
	return sig;
};

export async function POST(request: NextRequest) {
	const {
		orderCreationId,
		razorpayPaymentId,
		razorpaySignature,
		// Optional — present when this verification is completing a donation
		// (see src/components/sections/pricing). Omitted, everything still
		// works exactly as a plain payment verification.
		donorName,
		amount,
		purpose,
		contact,
	} = await request.json();

	const signature = generatedSignature(orderCreationId, razorpayPaymentId);
	if (signature !== razorpaySignature) {
		return NextResponse.json(
			{ message: 'payment verification failed', isOk: false },
			{ status: 400 }
		);
	}

	let donation = null;
	if (donorName && amount) {
		const amountNum = Number(amount);
		if (!isNaN(amountNum) && amountNum > 0) {
			const now = new Date().toISOString();
			donation = insertDonation({
				id: uuidv4(),
				donorName: String(donorName).trim(),
				amount: amountNum,
				purpose: purpose ? String(purpose).trim() : null,
				contact: contact ? String(contact).trim() : null,
				donated_at: now,
				created_at: now,
			});
		}
	}

	return NextResponse.json(
		{ message: 'payment verified successfully', isOk: true, donation },
		{ status: 200 }
	);
}
