import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page py-28 text-center">
      <h1 className="text-7xl">Page not found</h1>
      <p className="mx-auto mt-4 max-w-md text-lg text-muted">That page does not exist, or the piece you were looking for has been removed.</p>
      <Link href="/collections" className="btn btn-dark mt-8">Browse Collection</Link>
    </div>
  );
}
