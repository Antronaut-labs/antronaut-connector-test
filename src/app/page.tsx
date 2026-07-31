import Link from 'next/link';

export default function Page() {
  return (
    <div className="container mx-auto max-w-6xl px-5 py-8">
      <h2 className="mb-5 text-2xl font-semibold text-gray-800">Dashboard</h2>
      <p className="mb-5 text-gray-600">Welcome to your private customer portal.</p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-5">
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-5 shadow-sm">
          <h3 className="mb-2 font-semibold text-blue-600">My Projects</h3>
          <p className="mb-3 text-gray-600">View and manage your active projects.</p>
          <Link href="/projects" className="text-blue-600 underline hover:text-blue-800">
            Go to Projects
          </Link>
        </div>
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-5 shadow-sm">
          <h3 className="mb-2 font-semibold text-blue-600">My Files</h3>
          <p className="mb-3 text-gray-600">Access important documents and uploads.</p>
          <Link href="/files" className="text-blue-600 underline hover:text-blue-800">
            Go to Files
          </Link>
        </div>
      </div>
    </div>
  );
}
