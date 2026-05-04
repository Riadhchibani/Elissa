import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingBag, X, Plus, Minus, Menu } from "lucide-react";
import { useCart } from "./CartProvider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { items, itemCount, subtotal, updateQuantity, removeItem } = useCart();
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col w-full bg-background selection:bg-primary selection:text-white">
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                <div className="flex flex-col gap-6 mt-8">
                  <Link href="/" className={`text-xl font-serif ${location === "/" ? "text-primary" : "text-foreground"}`}>Accueil</Link>
                  <Link href="/produits" className={`text-xl font-serif ${location === "/produits" ? "text-primary" : "text-foreground"}`}>Catalogue</Link>
                  <Link href="/livraison" className={`text-xl font-serif ${location === "/livraison" ? "text-primary" : "text-foreground"}`}>Livraison</Link>
                </div>
              </SheetContent>
            </Sheet>

            <Link href="/" className="flex items-center gap-2">
              <span className="font-serif text-3xl font-bold tracking-tighter text-primary">Elissa</span>
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <Link href="/" className={`text-sm font-medium tracking-wide uppercase transition-colors hover:text-primary ${location === "/" ? "text-primary" : "text-muted-foreground"}`}>Accueil</Link>
            <Link href="/produits" className={`text-sm font-medium tracking-wide uppercase transition-colors hover:text-primary ${location === "/produits" ? "text-primary" : "text-muted-foreground"}`}>Catalogue</Link>
            <Link href="/livraison" className={`text-sm font-medium tracking-wide uppercase transition-colors hover:text-primary ${location === "/livraison" ? "text-primary" : "text-muted-foreground"}`}>Livraison</Link>
          </nav>

          <div className="flex items-center gap-4">
            <Sheet open={cartOpen} onOpenChange={setCartOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="relative rounded-full border-primary/20 text-primary hover:bg-primary/5">
                  <ShoppingBag className="h-5 w-5" />
                  {itemCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-accent text-accent-foreground text-xs flex items-center justify-center font-bold">
                      {itemCount}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent className="w-full sm:max-w-md flex flex-col p-0">
                <SheetHeader className="p-6 border-b border-border/50">
                  <SheetTitle className="font-serif text-2xl">Votre Panier</SheetTitle>
                </SheetHeader>
                
                <div className="flex-1 overflow-auto p-6">
                  {items.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                      <ShoppingBag className="h-16 w-16 text-muted-foreground/30" />
                      <p className="text-lg font-serif text-muted-foreground">Votre panier est vide.</p>
                      <Button variant="outline" onClick={() => setCartOpen(false)} asChild>
                        <Link href="/produits">Découvrir nos créations</Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {items.map((item) => (
                        <div key={item.product.id} className="flex gap-4">
                          <div className="h-20 w-20 rounded-md bg-muted overflow-hidden flex-shrink-0">
                            {item.product.imageUrl ? (
                              <img src={item.product.imageUrl} alt={item.product.name} className="h-full w-full object-cover" />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center bg-primary/5" style={{ backgroundColor: item.product.accentColor + '20' }}>
                                <span className="text-3xl">{item.product.modelEmoji}</span>
                              </div>
                            )}
                          </div>
                          <div className="flex-1 flex flex-col">
                            <div className="flex justify-between items-start">
                              <h4 className="font-serif font-medium">{item.product.name}</h4>
                              <button onClick={() => removeItem(item.product.id)} className="text-muted-foreground hover:text-destructive">
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                            <p className="text-sm text-muted-foreground">{item.product.price.toFixed(2)} DT</p>
                            <div className="mt-auto flex items-center gap-3">
                              <div className="flex items-center border border-border rounded-md">
                                <button 
                                  className="px-2 py-1 hover:bg-muted"
                                  onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="px-2 text-sm font-medium">{item.quantity}</span>
                                <button 
                                  className="px-2 py-1 hover:bg-muted"
                                  onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>
                              <span className="ml-auto font-medium">
                                {(item.product.price * item.quantity).toFixed(2)} DT
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {items.length > 0 && (
                  <div className="p-6 border-t border-border/50 bg-background/80 backdrop-blur-sm">
                    <div className="flex justify-between items-center mb-6">
                      <span className="font-serif text-lg">Sous-total</span>
                      <span className="font-serif text-xl font-bold">{subtotal.toFixed(2)} DT</span>
                    </div>
                    <Button className="w-full h-12 text-lg" onClick={() => setCartOpen(false)} asChild>
                      <Link href="/livraison">Commander</Link>
                    </Button>
                  </div>
                )}
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="bg-foreground text-background py-16">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <h3 className="font-serif text-3xl font-bold text-accent mb-6">Elissa</h3>
            <p className="text-background/80 leading-relaxed mb-6">
              L'excellence de la pâtisserie tunisienne revisitée. Un héritage carthaginois, une précision contemporaine.
            </p>
          </div>
          <div>
            <h4 className="font-serif text-xl font-semibold mb-6">Boutiques</h4>
            <ul className="space-y-3 text-background/80">
              <li>Marsa, Tunis</li>
              <li>Sidi Bou Said</li>
              <li>Carthage</li>
            </ul>
          </div>
          <div>
            <h4 className="font-serif text-xl font-semibold mb-6">Liens</h4>
            <ul className="space-y-3 text-background/80">
              <li><Link href="/produits" className="hover:text-accent transition-colors">Catalogue</Link></li>
              <li><Link href="/livraison" className="hover:text-accent transition-colors">Livraison</Link></li>
              <li>Conditions Générales</li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-12 pt-8 border-t border-background/20 text-center text-background/50 text-sm">
          © {new Date().getFullYear()} Elissa Pâtisserie Tunisienne. Tous droits réservés.
        </div>
      </footer>
    </div>
  );
}
