import { PageHeader } from "@/components/page-header";
import { JobsList } from "./jobs-list";

export default function JobsPage() {
  return (
    <div className="min-h-screen bg-white">
      <PageHeader
        current="Jobs"
        title="Job Opportunities"
        description="Discover verified job listings posted by trusted businesses in our community."
      />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <JobsList />
      </div>
    </div>
  );
}
