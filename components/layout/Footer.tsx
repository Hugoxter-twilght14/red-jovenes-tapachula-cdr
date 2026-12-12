const START_YEAR = 2026;

export function Footer() {
  const year = new Date().getFullYear();
  const range = year > START_YEAR ? `${START_YEAR}-${year}` : `${START_YEAR}`;

  return (
    <footer className="border-t bg-muted/40 py-6">
      <p className="mx-auto max-w-5xl px-4 text-center text-sm text-muted-foreground">
        RED Jóvenes CDR Tapachula 2026 - {range} | developed by HBStudios
      </p>
    </footer>
  );
}