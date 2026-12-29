import { ToolsChrome } from "@/components/tools/tools-chrome";
import { requireToolsUser } from "@/lib/tools/auth/session";
import { PlaygroundHome } from "@playground/components/playground-home";
import { listProgress } from "@playground/lib/storage";

export const metadata = {
  title: "Dev Playground — Tools",
  robots: { index: false, follow: false },
};

export default async function PlaygroundPage() {
  const user = await requireToolsUser();
  const progress = await listProgress(user.email);

  return (
    <ToolsChrome email={user.email} activeHref="/tools/playground">
      <PlaygroundHome initialProgress={progress} />
    </ToolsChrome>
  );
}
