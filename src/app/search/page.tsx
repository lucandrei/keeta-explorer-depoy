interface Props {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: Props) {
  const { q } = await searchParams;

  return (
    <main className="flex flex-1 flex-col gap-4 p-8">
      <h1 className="text-2xl font-bold">Search</h1>
      {q ? (
        <p className="text-sm text-muted-foreground">
          {/*
           * TODO: detect whether q looks like a block hash, account address,
           * or vote staple hash, then redirect to the appropriate route or
           * render results inline.
           */}
          Searching for: <span className="font-mono">{q}</span>
        </p>
      ) : (
        <p className="text-muted-foreground">
          Enter a block hash, account address, or transaction hash to search.
        </p>
      )}
    </main>
  );
}
