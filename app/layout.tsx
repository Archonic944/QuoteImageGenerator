export const metadata = {
  title: 'Quote Image Generator',
  description: 'Generate beautiful quote images dynamically via URL',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
