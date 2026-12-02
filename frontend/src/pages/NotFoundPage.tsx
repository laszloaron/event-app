import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { CompassIcon } from "../components/ui/Icons";

/** Route `*` — Fallback 404 Not Found page (ui_design.md §5.1). */
export function NotFoundPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <div className="em-page">
      <EmptyState
        icon={<CompassIcon size={22} />}
        title="Page not found"
        description="The page you are looking for doesn't exist."
        action={
          <Button variant="primary" size="md" onClick={() => onNavigate("/")}>
            Go to Map
          </Button>
        }
      />
    </div>
  );
}
