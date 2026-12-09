import { useMeta } from "../../hooks/useMeta";

export function PatchChip() {
  const { data } = useMeta();

  if (!data?.patch) {
    return null;
  }

  return (
    <span className="hidden h-9 shrink-0 items-center rounded-ui bg-panel-2 px-2.5 text-small font-semibold whitespace-nowrap text-muted motion-safe:animate-panel-in md:flex">
      Parche {data.patch}
    </span>
  );
}
