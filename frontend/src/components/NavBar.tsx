import Link from 'next/link'

const NAVBAR_LINKS = [
    { name: 'Food Trucks', href: '/' },
    { name: 'Events', href: '/events' }
]

function NavBar() {
    return (
        <nav className="fixed inset-x-0 top-0 z-10 border-b border-gray-200 bg-white/95 backdrop-blur-sm shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center">
                        <div className="shrink-0 text-gray-900 font-semibold text-lg">
                            Food Truck Manager
                        </div>
                        <div className="hidden md:block">
                            <div className="ml-10 flex items-baseline space-x-4">
                                {NAVBAR_LINKS.map((link) => (
                                    <Link
                                        key={link.name}
                                        href={link.href}
                                        className="px-3 py-2 rounded-md text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
                                    >
                                        {link.name}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    )
}

export default NavBar;
