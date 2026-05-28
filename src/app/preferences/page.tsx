import { PreferencesEditor } from "./preferences-editor";

export default async function PreferencesPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return <PreferencesEditor token={token ?? null} />;
}
