interface Props {
  params: Promise<{ hash: string }>;
}

export default async function TransactionPage({ params }: Props) {
  const { hash } = await params;

  return (
    <main className="flex flex-1 flex-col gap-4 p-8">
      <h1 className="text-2xl font-bold">Transaction</h1>
      <p className="font-mono text-sm text-muted-foreground break-all">{hash}</p>
      <p className="text-muted-foreground">
        {/*
         * TODO: call getVoteStaple(hash) and render the staple.
         * In Keeta, a "transaction" is a VoteStaple — a group of blocks
         * that were voted on and confirmed together.
         */}
        Coming soon — transaction (vote staple) detail view.
      </p>
    </main>
  );
}
