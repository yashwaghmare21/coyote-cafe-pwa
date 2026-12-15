'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
    const router = useRouter();
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const handleSignOut = async () => {
        const supabase = createSupabaseBrowserClient();
        await supabase.auth.signOut();
        router.push('/login');
        router.refresh();
    };

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div className="min-h-screen bg-[hsl(var(--background))] text-[hsl(var(--espresso))] font-sans selection:bg-[hsl(var(--terracotta))] selection:text-white">

            {/* Navbar */}
            <nav className={cn("navbar", scrolled && "scrolled")}>
                <div className="container-custom flex justify-between items-center">
                    <Link href="#home" className="logo">Coyote Cafe</Link>

                    <div className="hidden md:flex nav-links items-center gap-8">
                        <Link href="#home">Home</Link>
                        <Link href="/menu">Order Menu</Link>
                        <Link href="/account">Account</Link>
                        <Link href="#about">About</Link>
                        <button
                            onClick={handleSignOut}
                            className={cn(
                                "text-sm font-medium uppercase tracking-wider transition-colors duration-300 hover:text-red-400",
                                scrolled ? "text-[hsl(var(--espresso))]" : "text-[hsl(var(--cream))]"
                            )}
                        >
                            Sign Out
                        </button>
                        <Link href="/reservations" className="nav-btn">Reserve</Link>
                    </div>

                    <button
                        className="md:hidden menu-toggle p-2"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        aria-label="Toggle menu"
                    >
                        <div className={cn("w-6 h-0.5 bg-[hsl(var(--cream))] mb-1.5 transition-all text-white", scrolled && "bg-[hsl(var(--espresso))]")}></div>
                        <div className={cn("w-6 h-0.5 bg-[hsl(var(--cream))] mb-1.5 transition-all text-white", scrolled && "bg-[hsl(var(--espresso))]")}></div>
                        <div className={cn("w-6 h-0.5 bg-[hsl(var(--cream))] transition-all text-white", scrolled && "bg-[hsl(var(--espresso))]")}></div>
                    </button>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden absolute top-full left-0 right-0 bg-[hsl(var(--bg-light))] p-4 shadow-lg flex flex-col gap-4 text-center">
                        <Link href="#home" className="py-2" onClick={() => setMobileMenuOpen(false)}>Home</Link>
                        <Link href="/menu" className="py-2" onClick={() => setMobileMenuOpen(false)}>Order Menu</Link>
                        <Link href="/reservations" className="py-2" onClick={() => setMobileMenuOpen(false)}>Reserve Table</Link>
                        <Link href="/account" className="py-2" onClick={() => setMobileMenuOpen(false)}>Account</Link>
                        <button onClick={handleSignOut} className="py-2 text-red-600">Sign Out</button>
                    </div>
                )}
            </nav>

            {/* Hero Section */}
            <section className="hero relative min-h-screen flex items-center justify-center overflow-hidden" id="home">
                <div className="hero-bg"></div>
                <div className="relative z-10 text-center px-6">
                    <span className="hero-badge">Est. 2024</span>
                    <h1 className="text-5xl md:text-8xl font-serif text-[hsl(var(--cream))] font-medium tracking-tight mb-6">
                        Coyote Cafe
                    </h1>
                    <p className="text-white/80 text-lg md:text-xl font-light max-w-2xl mx-auto mb-10 leading-relaxed">
                        Where artisan coffee meets culinary excellence. Experience the warmth of handcrafted beverages and gourmet delights in our cozy haven.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href="/menu" className="btn-primary-custom">Order From Menu</Link>
                        <Link href="/reservations" className="btn-secondary-custom">Book a Table</Link>
                    </div>
                </div>

                <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/60 animate-bounce">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M6 9l6 6 6-6" />
                    </svg>
                </div>
            </section>

            {/* Menu Section */}
            <section className="py-24 bg-[hsl(var(--background))]" id="menu">
                <div className="container-custom">
                    <div className="text-center mb-16">
                        <span className="text-[hsl(var(--terracotta))] text-sm uppercase tracking-[0.15em] font-medium block mb-3">Curated with care</span>
                        <h2 className="text-4xl md:text-6xl text-[hsl(var(--espresso))] mb-4">Our Menu</h2>
                        <p className="text-[hsl(var(--muted))] max-w-2xl mx-auto">
                            From the first sip of morning espresso to the last bite of decadent dessert, every item is crafted to delight your senses.
                        </p>
                    </div>

                    {/* Beverages */}
                    <div className="mb-20">
                        <div className="grid md:grid-cols-2 gap-12 items-center">
                            <div className="menu-image relative rounded-2xl overflow-hidden shadow-xl group">
                                <div className="w-full h-[400px] bg-gradient-to-br from-[#8B6914] to-[#5C4A1F] flex items-center justify-center">
                                    <span className="text-8xl">☕</span>
                                </div>
                                <div className="menu-image-overlay group-hover:opacity-80 transition-opacity"></div>
                                <div className="absolute bottom-6 left-6 z-10">
                                    <span className="text-4xl mb-2 block">☕</span>
                                    <h3 className="text-3xl text-[hsl(var(--cream))] font-serif">Beverages</h3>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                                <MenuItem name="Espresso" desc="Bold & intense" price="₹150" />
                                <MenuItem name="Americano" desc="Classic & smooth" price="₹180" />
                                <MenuItem name="Cappuccino" desc="Velvety foam" price="₹200" />
                                <MenuItem name="Café Latte" desc="Creamy & rich" price="₹220" />
                                <MenuItem name="Flat White" desc="Silky microfoam" price="₹230" />
                                <MenuItem name="Mocha" desc="Chocolate bliss" price="₹250" />
                                <MenuItem name="Caramel Latte" desc="Sweet indulgence" price="₹260" />
                                <MenuItem name="Cold Brew" desc="Smooth & refreshing" price="₹240" />
                                <MenuItem name="Affogato" desc="Espresso over gelato" price="₹280" />
                                <MenuItem name="Masala Tea" desc="Spiced perfection" price="₹120" />
                                <MenuItem name="Matcha Latte" desc="Japanese elegance" price="₹270" />
                                <MenuItem name="Turmeric Latte" desc="Golden wellness" price="₹200" />
                            </div>
                        </div>
                    </div>

                    {/* Breakfast */}
                    <div className="mb-20">
                        <div className="grid md:grid-cols-2 gap-12 items-center">
                            <div className="order-2 md:order-1 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                                <MenuItem name="Avocado Toast" desc="Multigrain / Sourdough" price="₹320" />
                                <MenuItem name="Scrambled Eggs" desc="Fluffy & buttery" price="₹280" />
                                <MenuItem name="Butter Croissant" desc="Flaky & golden" price="₹180" />
                                <MenuItem name="Almond Croissant" desc="Sweet & nutty" price="₹220" />
                                <MenuItem name="Pain au Chocolat" desc="French classic" price="₹200" />
                                <MenuItem name="Breakfast Bagel" desc="Cream cheese / Egg" price="₹300" />
                                <MenuItem name="Granola Bowl" desc="Yogurt & fruits" price="₹280" />
                                <MenuItem name="Classic Pancakes" desc="Maple & butter" price="₹320" />
                                <MenuItem name="Belgian Waffles" desc="Crispy & light" price="₹340" />
                                <MenuItem name="Smoothie Bowl" desc="Acai & toppings" price="₹350" />
                            </div>
                            <div className="order-1 md:order-2 menu-image relative rounded-2xl overflow-hidden shadow-xl group">
                                <div className="w-full h-[400px] bg-gradient-to-br from-[#D4A574] to-[#A67C52] flex items-center justify-center">
                                    <span className="text-8xl">🥐</span>
                                </div>
                                <div className="menu-image-overlay group-hover:opacity-80 transition-opacity"></div>
                                <div className="absolute bottom-6 left-6 z-10">
                                    <span className="text-4xl mb-2 block">🥐</span>
                                    <h3 className="text-3xl text-[hsl(var(--cream))] font-serif">All-Day Breakfast</h3>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Mains */}
                    <div className="mb-20">
                        <div className="grid md:grid-cols-2 gap-12 items-center">
                            <div className="menu-image relative rounded-2xl overflow-hidden shadow-xl group">
                                <div className="w-full h-[400px] bg-gradient-to-br from-[#7D6B4D] to-[#4A3F2E] flex items-center justify-center">
                                    <span className="text-8xl">🥪</span>
                                </div>
                                <div className="menu-image-overlay group-hover:opacity-80 transition-opacity"></div>
                                <div className="absolute bottom-6 left-6 z-10">
                                    <span className="text-4xl mb-2 block">🥪</span>
                                    <h3 className="text-3xl text-[hsl(var(--cream))] font-serif">Mains & Savoury</h3>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                                <MenuItem name="Grilled Chicken Sandwich" desc="Herb-marinated" price="₹380" />
                                <MenuItem name="Paneer Panini" desc="Cottage cheese delight" price="₹340" />
                                <MenuItem name="Truffle Mushroom" desc="Earthy & luxurious" price="₹400" />
                                <MenuItem name="Club Sandwich" desc="Veg / Non-veg" price="₹360" />
                                <MenuItem name="Pasta Alfredo" desc="Creamy parmesan" price="₹380" />
                                <MenuItem name="Pasta Arrabbiata" desc="Spicy tomato" price="₹360" />
                                <MenuItem name="Mac & Cheese" desc="Comfort classic" price="₹350" />
                                <MenuItem name="Caesar Salad" desc="Crisp romaine" price="₹300" />
                                <MenuItem name="Loaded Fries" desc="Cheese / Peri-peri" price="₹280" />
                                <MenuItem name="Margherita Flatbread" desc="Tomato basil" price="₹360" />
                            </div>
                        </div>
                    </div>

                    {/* Desserts */}
                    <div className="">
                        <div className="grid md:grid-cols-2 gap-12 items-center">
                            <div className="md:order-1 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                                <MenuItem name="NY Cheesecake" desc="Creamy perfection" price="₹280" />
                                <MenuItem name="Chocolate Brownie" desc="With vanilla ice cream" price="₹260" />
                                <MenuItem name="Tiramisu" desc="Coffee-soaked layers" price="₹320" />
                                <MenuItem name="Red Velvet Cake" desc="Cream cheese frosting" price="₹280" />
                                <MenuItem name="Blueberry Muffin" desc="Fresh & moist" price="₹180" />
                                <MenuItem name="Choco Lava Cake" desc="Molten center" price="₹300" />
                                <MenuItem name="Chocolate Éclair" desc="French pastry" price="₹220" />
                                <MenuItem name="Seasonal Fruit Tart" desc="Chef's special" price="₹260" />
                            </div>
                            <div className="md:order-2 menu-image relative rounded-2xl overflow-hidden shadow-xl group">
                                <div className="w-full h-[400px] bg-gradient-to-br from-[#8B4513] to-[#5C2E0D] flex items-center justify-center">
                                    <span className="text-8xl">🍰</span>
                                </div>
                                <div className="menu-image-overlay group-hover:opacity-80 transition-opacity"></div>
                                <div className="absolute bottom-6 left-6 z-10">
                                    <span className="text-4xl mb-2 block">🍰</span>
                                    <h3 className="text-3xl text-[hsl(var(--cream))] font-serif">Desserts</h3>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </section>

            {/* About Section */}
            <section className="py-24 bg-[hsl(var(--sand))]" id="about">
                <div className="container-custom">
                    <div className="grid lg:grid-cols-2 gap-20 items-center">
                        <div>
                            <span className="text-[hsl(var(--terracotta))] text-sm uppercase tracking-[0.15em] font-medium block mb-3">Our Story</span>
                            <h2 className="text-4xl md:text-5xl text-[hsl(var(--espresso))] mb-8 leading-tight">
                                A Place Where<br /><em className="font-serif italic font-normal">Moments Matter</em>
                            </h2>
                            <p className="text-[hsl(var(--muted))] mb-6 leading-relaxed">
                                Nestled in the heart of the city, Coyote Cafe was born from a simple dream: to create a space where the aroma of freshly ground coffee mingles with the warmth of genuine hospitality.
                            </p>
                            <p className="text-[hsl(var(--muted))] mb-6 leading-relaxed">
                                Named after the clever and resourceful coyote, we bring creativity and passion to everything we serve. Whether you are seeking a quiet corner for your morning ritual or a cozy spot for an evening catch-up, our doors are always open.
                            </p>
                            <p className="text-[hsl(var(--muted))] leading-relaxed">
                                Every cup we pour and every dish we prepare tells a story of dedication, quality ingredients, and the joy of bringing people together.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <FeatureCard icon="☕" title="Artisan Roasts" desc="Single-origin beans roasted fresh weekly for the perfect cup." />
                            <FeatureCard icon="🌿" title="Fresh Ingredients" desc="Locally sourced produce and organic options on every plate." />
                            <FeatureCard icon="❤️" title="Made with Love" desc="Every dish crafted by passionate chefs who care." />
                            <FeatureCard icon="🕐" title="All-Day Dining" desc="From breakfast to dinner, we are here when you need us." />
                        </div>
                    </div>
                </div>
            </section>

            {/* Contact Section */}
            <section className="py-24 bg-[hsl(var(--espresso))] text-[hsl(var(--cream))]" id="contact">
                <div className="container-custom text-center">
                    <div className="mb-16">
                        <span className="text-[hsl(var(--terracotta))] text-sm uppercase tracking-[0.15em] font-medium block mb-3">Visit Us</span>
                        <h2 className="text-4xl md:text-5xl font-serif text-[hsl(var(--cream))]">Come Say Hello</h2>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-12 text-center text-[hsl(var(--cream))]">
                        <ContactItem icon="📍" title="Location" content={<>123 Artisan Lane<br />Downtown District<br />New Delhi, 110001</>} />
                        <ContactItem icon="🕐" title="Hours" content={<>Mon - Fri: 7AM - 10PM<br />Sat - Sun: 8AM - 11PM<br />Kitchen closes at 9PM</>} />
                        <ContactItem icon="📞" title="Contact" content={<>+91 98765 43210<br />hello@coyotecafe.in<br />Reservations welcome</>} />
                        <div className="flex flex-col items-center">
                            <div className="w-14 h-14 bg-white/10 rounded-full flex items-center justify-center mb-4 text-2xl">✉️</div>
                            <h3 className="text-xl font-serif mb-2">Follow Us</h3>
                            <div className="flex gap-4 justify-center mt-2">
                                <Link href="#" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-[hsl(var(--terracotta))] transition-colors text-lg" aria-label="Instagram">📷</Link>
                                <Link href="#" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-[hsl(var(--terracotta))] transition-colors text-lg" aria-label="Facebook">👍</Link>
                            </div>
                        </div>
                    </div>

                    <div className="mt-20 pt-8 border-t border-white/20">
                        <p className="font-serif text-2xl mb-2">Coyote Cafe</p>
                        <p className="text-white/50 text-sm">© 2024 Coyote Cafe. Crafted with ❤️ for coffee lovers.</p>
                    </div>
                </div>
            </section>

        </div>
    );
}

function MenuItem({ name, desc, price }: { name: string, desc: string, price: string }) {
    return (
        <div className="menu-item flex justify-between items-start gap-2 py-3 border-b border-[hsl(var(--sand))] hover:border-[hsl(var(--terracotta))] transition-colors group">
            <div>
                <h4 className="font-medium text-[hsl(var(--espresso))] group-hover:text-[hsl(var(--terracotta))] transition-colors">{name}</h4>
                <p className="text-xs text-[hsl(var(--muted))] mt-0.5">{desc}</p>
            </div>
            <span className="font-medium text-[hsl(var(--terracotta))] whitespace-nowrap">{price}</span>
        </div>
    );
}

function FeatureCard({ icon, title, desc }: { icon: string, title: string, desc: string }) {
    return (
        <div className="bg-[hsl(var(--cream))] p-6 rounded-xl shadow-sm hover:shadow-lg transition-shadow duration-300">
            <div className="w-12 h-12 bg-[#c25e34]/10 rounded-lg flex items-center justify-center mb-4 text-2xl group-hover:bg-[#c25e34]/20 transition-colors">
                {icon}
            </div>
            <h3 className="text-lg font-serif text-[hsl(var(--espresso))] mb-2">{title}</h3>
            <p className="text-sm text-[hsl(var(--muted))]">{desc}</p>
        </div>
    );
}

function ContactItem({ icon, title, content }: { icon: string, title: string, content: React.ReactNode }) {
    return (
        <div className="flex flex-col items-center">
            <div className="w-14 h-14 bg-white/10 rounded-full flex items-center justify-center mb-4 text-2xl">
                {icon}
            </div>
            <h3 className="text-xl font-serif mb-2">{title}</h3>
            <p className="text-sm text-white/70 leading-relaxed">{content}</p>
        </div>
    );
}
