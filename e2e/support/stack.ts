import { execFileSync } from "node:child_process";
import path from "node:path";

/** Always this project, so no command here can reach the normal app's database. */
const PROJECT = "eventmap-e2e";
export const ADMIN = { username: "e2e_admin", password: "Admin-pass-123!" };

/** Run Django's manage.py in the test stack. */
export function manage(...args: string[]): string {
  return execFileSync(
    "docker",
    ["compose", "-p", PROJECT, "exec", "-T", "backend", "python", "manage.py", ...args],
    { cwd: path.resolve(__dirname, ".."), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
  );
}

/** Empty the test database, then restore reference data and the admin (US-19: admins can't sign up). */
export function resetDatabase(): void {
  manage("flush", "--noinput");
  manage("loaddata", "cities", "sports");
  manage(
    "shell",
    "-c",
    `from accounts.models import User; u = User.objects.create_user('${ADMIN.username}', 'admin@example.com', '${ADMIN.password}'); u.role = 'admin'; u.save()`,
  );
}

/** Move an event in time. Publishing needs a future start, so ongoing/ended events can't be made through the API. */
export function setEventTimes(id: number, start: Date, end: Date): void {
  manage(
    "shell",
    "-c",
    `from datetime import datetime; from events.models import Event; assert Event.objects.filter(pk=${id}).update(start_at=datetime.fromisoformat('${start.toISOString().replace("Z", "+00:00")}'), end_at=datetime.fromisoformat('${end.toISOString().replace("Z", "+00:00")}')) == 1`,
  );
}
