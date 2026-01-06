import Image from "next/image"
import Link from "next/link"

export function Navbar() {
  return (
    <nav className="border-b border-border bg-white shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/tekion-logo.png" alt="Tekion Logo" width={48} height={48} className="rounded-full" />
            <h1 className="text-2xl font-bold text-[#00CDB4]">TEKION</h1>
          </Link>
          <Link
            href="/my-services"
            className="text-sm font-medium text-gray-700 hover:text-[#00CDB4] transition-colors"
          >
            My Services
          </Link>
        </div>
      </div>
    </nav>
  )
}

