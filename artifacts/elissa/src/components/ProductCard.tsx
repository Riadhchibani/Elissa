import { memo } from "react";
import { Link } from "wouter";
import { Product } from "@workspace/api-client-react";
import { Clock, Users, Flame, WheatOff, Leaf, Info } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "./CartProvider";

interface ProductCardProps {
  product: Product;
  onClick?: (product: Product) => void;
}

export const ProductCard = memo(function ProductCard({ product, onClick }: ProductCardProps) {
  const { addItem } = useCart();

  return (
    <Card className="overflow-hidden group flex flex-col h-full hover:shadow-xl transition-all duration-300 border-border/50 bg-card">
      <div 
        className="relative h-64 overflow-hidden cursor-pointer"
        onClick={() => onClick?.(product)}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent z-10" />
        
        {product.imageUrl ? (
          <img 
            src={product.imageUrl} 
            alt={product.name} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div 
            className="w-full h-full flex items-center justify-center transition-transform duration-700 group-hover:scale-110"
            style={{ backgroundColor: `${product.accentColor}20` }}
          >
            <span className="text-6xl">{product.modelEmoji}</span>
          </div>
        )}
        
        <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 items-end">
          {product.featured && (
            <Badge variant="default" className="bg-accent text-accent-foreground border-none font-medium">
              Signature
            </Badge>
          )}
          {product.vegan && (
            <Badge variant="outline" className="bg-background/80 backdrop-blur border-none text-foreground flex items-center gap-1">
              <Leaf className="w-3 h-3 text-green-600" /> Vegan
            </Badge>
          )}
          {product.glutenFree && (
            <Badge variant="outline" className="bg-background/80 backdrop-blur border-none text-foreground flex items-center gap-1">
              <WheatOff className="w-3 h-3 text-amber-600" /> Sans Gluten
            </Badge>
          )}
        </div>

        <div className="absolute bottom-4 left-4 z-20 text-white">
          <Badge variant="outline" className="bg-white/20 backdrop-blur-md border-white/30 text-white mb-2">
            {product.category}
          </Badge>
          <h3 className="font-serif text-2xl font-bold tracking-tight">{product.name}</h3>
        </div>
      </div>

      <CardContent className="flex-1 p-5 flex flex-col gap-4">
        <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
          <div className="flex items-center gap-1.5" title="Temps de préparation">
            <Clock className="w-4 h-4 text-primary/70" />
            <span>{product.prepTimeMinutes} min</span>
          </div>
          <div className="flex items-center gap-1.5" title="Portions">
            <Users className="w-4 h-4 text-primary/70" />
            <span>{product.servings} pers.</span>
          </div>
          {product.spiceLevel > 0 && (
            <div className="flex items-center gap-1.5" title="Niveau d'épices">
              <Flame className="w-4 h-4 text-orange-500" />
              <div className="flex gap-0.5">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div 
                    key={i} 
                    className={`w-1.5 h-1.5 rounded-full ${i < product.spiceLevel ? 'bg-orange-500' : 'bg-muted'}`} 
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 mt-auto">
          {product.ingredients.slice(0, 3).map((ingredient, idx) => (
            <span key={idx} className="text-xs px-2 py-1 bg-muted rounded-full text-muted-foreground">
              {ingredient}
            </span>
          ))}
          {product.ingredients.length > 3 && (
            <span className="text-xs px-2 py-1 bg-muted rounded-full text-muted-foreground">
              +{product.ingredients.length - 3}
            </span>
          )}
        </div>
      </CardContent>

      <CardFooter className="p-5 pt-0 flex items-center justify-between gap-4">
        <div className="font-serif text-xl font-bold text-primary">
          {product.price.toFixed(2)} DT
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => onClick?.(product)}
            className="rounded-full shrink-0 border-primary/20 hover:bg-primary/5 hover:text-primary text-muted-foreground"
          >
            <Info className="w-4 h-4" />
          </Button>
          <Button 
            onClick={() => addItem(product)}
            className="rounded-full shadow-md hover:shadow-lg transition-all"
          >
            Ajouter
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
});
