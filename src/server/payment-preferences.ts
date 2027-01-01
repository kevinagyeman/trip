import { db } from "@/server/db";

export interface PaymentPreferences {
	cashEnabled: boolean;
	cardEnabled: boolean;
}

export const PAYMENT_PREFERENCE_DEFAULTS: PaymentPreferences = {
	cashEnabled: true,
	cardEnabled: false,
};

export async function getPaymentPreferences(
	companyId: string | null | undefined,
): Promise<PaymentPreferences> {
	if (!companyId) return PAYMENT_PREFERENCE_DEFAULTS;

	const company = await db.company.findUnique({
		where: { id: companyId },
		select: { paymentPreferences: true },
	});

	if (!company?.paymentPreferences) return PAYMENT_PREFERENCE_DEFAULTS;

	const stored = company.paymentPreferences as Partial<PaymentPreferences>;
	return { ...PAYMENT_PREFERENCE_DEFAULTS, ...stored };
}
