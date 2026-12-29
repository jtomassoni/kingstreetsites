import { notFound } from "next/navigation";
import { ToolsChrome } from "@/components/tools/tools-chrome";
import { requireToolsUser } from "@/lib/tools/auth/session";
import { ChallengeWorkspace } from "@playground/components/challenge-workspace";
import { getChallenge, pairFor } from "@playground/content";
import { listProgress } from "@playground/lib/storage";

export const metadata = {
  title: "Challenge — Dev Playground",
  robots: { index: false, follow: false },
};

export default async function PlaygroundChallengePage({
  params,
}: {
  params: Promise<{ challengeId: string }>;
}) {
  const user = await requireToolsUser();
  const { challengeId } = await params;
  const challenge = getChallenge(challengeId);
  if (!challenge) notFound();
  const pair = pairFor(challenge);
  const progress = await listProgress(user.email);
  const current = progress.find((item) => item.challengeId === challenge.id);

  return (
    <ToolsChrome
      email={user.email}
      activeHref="/tools/playground"
      crumbs={[{ label: challenge.title }]}
    >
      <ChallengeWorkspace
        challenge={challenge}
        pairId={pair?.id}
        pairTitle={pair?.title}
        initialCode={current?.code || challenge.starterCode}
        initialStatus={current?.status}
      />
    </ToolsChrome>
  );
}
