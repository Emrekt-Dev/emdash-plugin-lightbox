import * as React from "react";
import { fetchPluginSettings, updatePluginSettings } from "@emdash-cms/admin";
import { Banner, Button, Loader, Select, Surface, Switch, Text } from "@cloudflare/kumo";

// The fields come from the plugin's settings schema, so this page stays in step
// with the form under Plugins. Layout uses inline styles: the admin ships
// precompiled CSS, so new utility classes written here would not exist in it.
export function SettingsPage() {
	const [data, setData] = React.useState<Awaited<ReturnType<typeof fetchPluginSettings>> | null>(null);
	const [status, setStatus] = React.useState("");
	const [error, setError] = React.useState("");
	const [saving, setSaving] = React.useState(false);

	React.useEffect(() => {
		fetchPluginSettings("lightbox").then(setData, (e) => setError(e.message));
	}, []);

	const banner = error && <Banner role="alert" variant="error" description={error} />;
	if (!data) return banner || <Loader />;

	const valueOf = (key: string) => data.values[key] ?? (data.schema[key] as any).default;
	const set = (key: string, value: unknown) => {
		setData({ ...data, values: { ...data.values, [key]: value } });
		setStatus("");
	};
	const save = () => {
		setSaving(true);
		setStatus("");
		setError("");
		const values = Object.fromEntries(Object.keys(data.schema).map((key) => [key, valueOf(key)]));
		updatePluginSettings("lightbox", values)
			.then(() => setStatus("Saved"), (e) => setError(e.message))
			.finally(() => setSaving(false));
	};

	return (
		<div style={{ padding: 24, maxWidth: 800, display: "grid", gap: 20 }}>
			<Text variant="heading1" as="h1">Lightbox</Text>
			<Text variant="secondary">
				Turn it on per image with “Open in lightbox” in the image’s settings. These options apply to the whole site.
			</Text>
			{banner}
			<Surface style={{ padding: 20, borderRadius: 8, display: "grid", gap: 16, justifyItems: "start" }}>
				{Object.entries(data.schema).map(([key, field]: [string, any]) => (
					<div key={key} style={{ display: "grid", gap: 4 }}>
						{field.type === "select" ? (
							<Select
								label={field.label}
								value={String(valueOf(key))}
								items={Object.fromEntries(field.options.map((o: any) => [o.value, o.label]))}
								onValueChange={(value) => set(key, value)}
							/>
						) : (
							<Switch label={field.label} checked={valueOf(key) === true} onCheckedChange={(on) => set(key, on)} />
						)}
						{field.description && <Text variant="secondary">{field.description}</Text>}
					</div>
				))}
				<Button type="button" variant="primary" loading={saving} disabled={saving} onClick={save}>
					Save
				</Button>
				{status && (
					<div role="status">
						<Text variant="secondary">{status}</Text>
					</div>
				)}
			</Surface>
		</div>
	);
}
