import { PageHeader } from "@/components/page-header";
import { DirectoryContent } from "./directory-content";

export default function DirectoryPage() {
  return (
    <div className="min-h-screen bg-white">
      <PageHeader
        current="Directory"
        title="Business Directory"
        description="Discover and connect with verified businesses trusted by our community."
      />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <DirectoryContent />
      </div>
    </div>
  );
}
