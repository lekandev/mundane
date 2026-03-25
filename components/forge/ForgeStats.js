import MetricCard from "@/components/ui/MetricCard";

export default function ForgeStats({ issues }) {
  const total    = issues.length;
  const merged   = issues.filter((i) => i.status === "merged").length;
  const prOpen   = issues.filter((i) => i.status === "pr_open").length;
  const skipped  = issues.filter((i) => i.status === "skipped").length;
  const solveRate = total ? Math.round(((merged + prOpen) / total) * 100) : 0;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <MetricCard label="Total issues"  value={total}     className="animate-fade-up stagger-1" />
      <MetricCard label="Merged PRs"    value={merged}    className="animate-fade-up stagger-2" />
      <MetricCard label="PRs open"      value={prOpen}    className="animate-fade-up stagger-3" />
      <MetricCard label="Solve rate"    value={`${solveRate}%`} className="animate-fade-up stagger-4" />
    </div>
  );
}
