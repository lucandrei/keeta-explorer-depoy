interface Props {
  params: Promise<{ address: string }>;
}

export default async function AccountPage({ params }: Props) {
  const { address } = await params;

  return (
    <main className="flex flex-1 flex-col gap-4 p-8">
      <h1 className="text-2xl font-bold">Account</h1>
      <p className="font-mono text-sm text-muted-foreground break-all">
        {address}
      </p>
      <p className="text-muted-foreground">
        {/* TODO: call getAccountInfo(address) and render balances, head block, representative */}
        Coming soon — account detail view.
      </p>
    </main>
  );
}
