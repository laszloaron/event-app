import { resetDatabase } from "./support/stack";

export default function globalSetup(): void {
  try {
    resetDatabase();
  } catch (error) {
    throw new Error(
      `The test stack is not ready. Start it first:\n  docker compose -p eventmap-e2e up -d --build --wait\n\n${(error as { stderr?: string }).stderr ?? error}`,
    );
  }
}
