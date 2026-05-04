import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { Product } from "@workspace/api-client-react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { useCart } from "@/components/CartProvider";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, SlidersHorizontal, Loader2, Minus, Plus, ShoppingBag, Clock, Users, Flame, WheatOff, Leaf } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Catalogue() {
  const [searchParams] = useState(() => new URLSearchParams(window.location.search));
  const categoryParam = searchParams.get("category") || "tous";
  
  const [activeCategory, setActiveCategory] = useState<string>(categoryParam);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);

  const { data: products, isLoading: productsLoading } = useListProducts();
  const { data: categories, isLoading: categoriesLoading } = useListCategories();
  const { addItem } = useCart();

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    
    return products.filter((product) => {
      const matchesCategory = activeCategory === "tous" || product.category === activeCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            product.ingredients.some(i => i.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [products, activeCategory, searchQuery]);

  const handleAddToCart = () => {
    if (selectedProduct) {
      addItem(selectedProduct, quantity);
      setSelectedProduct(null);
      setQuantity(1);
    }
  };

  const openProductModal = (product: Product) => {
    setSelectedProduct(product);
    setQuantity(1);
  };

  return (
    <div className="min-h-screen bg-background pt-8 pb-24">
      <div className="container mx-auto px-4">
        
        {/* Header & Filters */}
        <div className="mb-12 space-y-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
            <div className="max-w-2xl">
              <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">Notre Catalogue</h1>
              <p className="text-lg text-muted-foreground">
                Explorez notre collection de douceurs tunisiennes, où chaque pièce est une œuvre d'art confectionnée à la main avec les ingrédients les plus nobles.
              </p>
            </div>
            
            <div className="w-full md:w-72 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                type="search" 
                placeholder="Rechercher une pâtisserie..." 
                className="pl-10 h-12 bg-card rounded-full border-border/50 focus-visible:ring-primary"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="w-full overflow-x-auto pb-2 scrollbar-hide">
            {categoriesLoading ? (
              <div className="flex gap-2">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="h-10 w-24 bg-muted animate-pulse rounded-full" />
                ))}
              </div>
            ) : (
              <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
                <TabsList className="bg-transparent h-auto p-0 flex gap-2 w-max">
                  <TabsTrigger 
                    value="tous" 
                    className="rounded-full px-6 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground border border-transparent data-[state=inactive]:border-border/50 data-[state=inactive]:bg-card"
                  >
                    Tous
                  </TabsTrigger>
                  {categories?.map((cat) => (
                    <TabsTrigger 
                      key={cat.category} 
                      value={cat.category}
                      className="rounded-full px-6 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground border border-transparent data-[state=inactive]:border-border/50 data-[state=inactive]:bg-card whitespace-nowrap"
                    >
                      {cat.category}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            )}
          </div>
        </div>

        {/* Product Grid */}
        {productsLoading ? (
          <div className="flex justify-center items-center py-32">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onClick={openProductModal}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-32 bg-card rounded-2xl border border-border/50">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
              <Search className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-serif text-2xl font-semibold mb-2">Aucun résultat trouvé</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              Nous n'avons pas trouvé de créations correspondant à vos critères de recherche.
            </p>
            <Button 
              variant="outline" 
              className="mt-6 rounded-full"
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("tous");
              }}
            >
              Réinitialiser les filtres
            </Button>
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
        {selectedProduct && (
          <DialogContent className="max-w-3xl p-0 overflow-hidden bg-background border-border/50 shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-2 h-full max-h-[90vh]">
              
              {/* Left: Image */}
              <div className="relative h-64 md:h-full bg-muted/30">
                {selectedProduct.imageUrl ? (
                  <img 
                    src={selectedProduct.imageUrl} 
                    alt={selectedProduct.name} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div 
                    className="w-full h-full flex items-center justify-center"
                    style={{ backgroundColor: `${selectedProduct.accentColor}20` }}
                  >
                    <span className="text-8xl">{selectedProduct.modelEmoji}</span>
                  </div>
                )}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  <Badge className="bg-background/80 backdrop-blur border-none text-foreground">
                    {selectedProduct.category}
                  </Badge>
                  {selectedProduct.featured && (
                    <Badge className="bg-accent text-accent-foreground border-none font-medium shadow-lg">
                      Signature
                    </Badge>
                  )}
                </div>
              </div>

              {/* Right: Content */}
              <div className="flex flex-col h-full">
                <ScrollArea className="flex-1 p-6 md:p-8">
                  <DialogHeader className="text-left space-y-4 mb-6">
                    <div className="flex justify-between items-start gap-4">
                      <DialogTitle className="font-serif text-3xl font-bold leading-tight text-foreground">
                        {selectedProduct.name}
                      </DialogTitle>
                      <span className="font-serif text-2xl font-bold text-primary shrink-0">
                        {selectedProduct.price.toFixed(2)} DT
                      </span>
                    </div>
                    <DialogDescription className="text-base text-foreground/80 leading-relaxed">
                      {selectedProduct.description}
                    </DialogDescription>
                  </DialogHeader>

                  <div className="grid grid-cols-2 gap-4 py-6 border-y border-border/50 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <Clock className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Préparation</p>
                        <p className="font-medium">{selectedProduct.prepTimeMinutes} min</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <Users className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Portions</p>
                        <p className="font-medium">{selectedProduct.servings} personne(s)</p>
                      </div>
                    </div>

                    {selectedProduct.spiceLevel > 0 && (
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                          <Flame className="w-5 h-5 text-orange-500" />
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Épices</p>
                          <div className="flex gap-1 mt-1">
                            {Array.from({ length: 3 }).map((_, i) => (
                              <div key={i} className={`w-2 h-2 rounded-full ${i < selectedProduct.spiceLevel ? 'bg-orange-500' : 'bg-muted'}`} />
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {(selectedProduct.vegan || selectedProduct.glutenFree) && (
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                          <Leaf className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Régime</p>
                          <p className="font-medium text-sm">
                            {[selectedProduct.vegan && "Vegan", selectedProduct.glutenFree && "Sans Gluten"].filter(Boolean).join(" / ")}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="font-serif text-lg font-semibold mb-3">Ingrédients</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedProduct.ingredients.map((ingredient, idx) => (
                        <span key={idx} className="px-3 py-1.5 bg-muted rounded-md text-sm font-medium text-foreground/80 border border-border/50">
                          {ingredient}
                        </span>
                      ))}
                    </div>
                  </div>
                </ScrollArea>

                <div className="p-6 md:p-8 border-t border-border/50 bg-card mt-auto flex flex-col sm:flex-row items-center gap-4">
                  <div className="flex items-center justify-between w-full sm:w-auto border border-border rounded-full p-1 bg-background">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="rounded-full h-10 w-10 hover:bg-muted"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="w-12 text-center font-medium font-serif text-lg">{quantity}</span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="rounded-full h-10 w-10 hover:bg-muted"
                      onClick={() => setQuantity(quantity + 1)}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <Button 
                    className="w-full sm:flex-1 h-12 rounded-full text-base shadow-lg shadow-primary/20"
                    onClick={handleAddToCart}
                  >
                    <ShoppingBag className="w-5 h-5 mr-2" />
                    Ajouter {(selectedProduct.price * quantity).toFixed(2)} DT
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
