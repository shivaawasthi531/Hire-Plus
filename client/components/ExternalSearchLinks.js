export default function ExternalSearchLinks({ query, location }) {
  const searchTerms = [query, location, "jobs"].filter(Boolean).join(" ");
  const encodedTerms = encodeURIComponent(searchTerms);
  const encodedQuery = encodeURIComponent(query || "jobs");
  const encodedLocation = encodeURIComponent(location || "");
  const links = [
    {
      label: "Google Jobs",
      href: `https://www.google.com/search?q=${encodedTerms}&ibp=htl;jobs`
    },
    {
      label: "LinkedIn",
      href: `https://www.linkedin.com/jobs/search/?keywords=${encodedQuery}&location=${encodedLocation}`
    },
    {
      label: "Indeed",
      href: `https://www.indeed.com/jobs?q=${encodedQuery}&l=${encodedLocation}`
    }
  ];

  return (
    <div className="card mt-4 p-5">
      <p className="font-bold">Search directly on job boards</p>
      <p className="mt-1 text-sm text-muted">Open a search for {searchTerms || "jobs"}.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {links.map((link) => (
          <a
            className="btn-secondary"
            href={link.href}
            key={link.label}
            rel="noopener noreferrer"
            target="_blank"
          >
            {link.label} ↗
          </a>
        ))}
      </div>
    </div>
  );
}
