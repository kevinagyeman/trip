"use client";

import { LoadingButton } from "@/app/_components/ui/loading-button";
import { Switch } from "@/components/ui/switch";
import type { PaymentPreferences } from "@/server/payment-preferences";
import { api } from "@/trpc/react";
import { useTranslations } from "next-intl";
import { useState } from "react";

const KEYS: {
	key: keyof PaymentPreferences;
	labelKey: string;
	descKey: string;
}[] = [
	{
		key: "cashEnabled",
		labelKey: "paymentPrefCash",
		descKey: "paymentPrefCashDesc",
	},
	{
		key: "cardEnabled",
		labelKey: "paymentPrefCard",
		descKey: "paymentPrefCardDesc",
	},
];

export function PaymentPreferencesForm() {
	const t = useTranslations("settings");
	const { data: prefs, isLoading } =
		api.company.getPaymentPreferences.useQuery();
	const update = api.company.updatePaymentPreferences.useMutation();
	const utils = api.useUtils();

	const [local, setLocal] = useState<PaymentPreferences | null>(null);
	const current = local ?? prefs;

	function toggle(key: keyof PaymentPreferences, value: boolean) {
		if (!current) return;
		setLocal({ ...(local ?? prefs!), [key]: value });
	}

	function save() {
		if (!current) return;
		update.mutate(current, {
			onSuccess: () => {
				void utils.company.getPaymentPreferences.invalidate();
				setLocal(null);
			},
		});
	}

	if (isLoading || !current) {
		return <div className="py-4 text-sm text-muted-foreground">Loading…</div>;
	}

	return (
		<div className="space-y-4">
			<p className="text-sm text-muted-foreground">
				{t("paymentPreferencesDesc")}
			</p>
			<div className="space-y-3">
				{KEYS.map(({ key, labelKey, descKey }) => (
					<div key={key} className="flex items-center justify-between gap-4">
						<div>
							<p className="text-sm font-medium">
								{t(labelKey as Parameters<typeof t>[0])}
							</p>
							<p className="text-xs text-muted-foreground">
								{t(descKey as Parameters<typeof t>[0])}
							</p>
						</div>
						<Switch
							checked={current[key]}
							onCheckedChange={(val) => toggle(key, val)}
						/>
					</div>
				))}
			</div>
			<LoadingButton isLoading={update.isPending} onClick={save} />
		</div>
	);
}
