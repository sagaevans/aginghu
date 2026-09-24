export function Footer() {
  return (
    <footer className="mt-16 border-t border-border py-8 text-center text-sm text-muted-foreground">
      <p>
        Kontak:{" "}
        <a
          href="mailto:nasotp11@gmail.com"
          className="font-medium text-primary underline underline-offset-4"
        >
          nasotp11@gmail.com
        </a>{" "}
        · made by Nas ·{" "}
        <a
          href="/readme"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-primary underline underline-offset-4"
        >
          Klik README
        </a>
      </p>
      <p className="mt-2 text-xs">Semua proses berjalan di browser Anda. Data tidak dikirim ke server.</p>
    </footer>
  );
}
