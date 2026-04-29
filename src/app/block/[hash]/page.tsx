interface Props {
  params: Promise<{ hash: string }>;
}

export default async function BlockPage({ params }: Props) {
  const { hash } = await params;

  return (
    <main className="flex flex-1 flex-col gap-4 p-8">
      <h1 className="text-2xl font-bold">Block</h1>
      <p className="font-mono text-sm text-muted-foreground break-all">{hash}</p>
      <p className="text-muted-foreground">
        {/* TODO: call getBlock(hash) and render BlockCard */}
        Coming soon — block detail view.
      </p>
    </main>
  );
}
