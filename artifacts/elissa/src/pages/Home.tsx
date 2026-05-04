import { useState, useRef } from "react";
import * as THREE from "three";
import { Link } from "wouter";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Float, ContactShadows } from "@react-three/drei";
import { useListFeaturedProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { WebGLBoundary } from "@/components/WebGLBoundary";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2, ChevronRight } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

function PastryShape({ color, type, index }: { color: string, type: 'makroud' | 'baklava' | 'samsa' | 'other', index: number }) {
  const meshRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();
    meshRef.current.rotation.y = Math.sin(t / 4 + index) * 0.5 + index * 1.5;
    meshRef.current.rotation.x = Math.cos(t / 3 + index) * 0.2;
    meshRef.current.position.y = Math.sin(t / 2 + index) * 0.2;
  });

  return (
    <group ref={meshRef}>
      {type === 'makroud' && (
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1, 0.8, 1]} />
          <meshStandardMaterial color={color} roughness={0.4} />
        </mesh>
      )}
      {type === 'baklava' && (
        <group>
          <mesh castShadow receiveShadow position={[0, -0.2, 0]}>
            <cylinderGeometry args={[0.8, 0.8, 0.2, 6]} />
            <meshStandardMaterial color={color} roughness={0.3} metalness={0.2} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.7, 0.7, 0.3, 6]} />
            <meshStandardMaterial color="#f0d38d" roughness={0.5} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.4, 0]}>
            <cylinderGeometry args={[0.6, 0.6, 0.2, 6]} />
            <meshStandardMaterial color={color} roughness={0.2} metalness={0.4} />
          </mesh>
        </group>
      )}
      {type === 'samsa' && (
        <mesh castShadow receiveShadow rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 1.5, 32]} />
          <meshStandardMaterial color={color} roughness={0.4} />
        </mesh>
      )}
      {type === 'other' && (
        <mesh castShadow receiveShadow>
          <torusGeometry args={[0.6, 0.25, 16, 32]} />
          <meshStandardMaterial color={color} roughness={0.2} metalness={0.1} />
        </mesh>
      )}
    </group>
  );
}

function Hero3DScene() {
  const { data: featured } = useListFeaturedProducts();
  
  if (!featured || featured.length === 0) return null;
  
  return (
    <Canvas camera={{ position: [0, 2, 6], fov: 45 }} className="w-full h-full">
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow shadow-mapSize={[2048, 2048]} />
      <spotLight position={[-10, 10, -5]} intensity={0.5} color="#8a2b61" />
      
      <group position={[0, -0.5, 0]}>
        {featured.slice(0, 5).map((product, i, arr) => {
          const angle = (i / arr.length) * Math.PI * 2;
          const radius = 2.2;
          const x = Math.sin(angle) * radius;
          const z = Math.cos(angle) * radius;
          
          let type: 'makroud' | 'baklava' | 'samsa' | 'other' = 'other';
          const name = product.name.toLowerCase();
          if (name.includes('makroud')) type = 'makroud';
          else if (name.includes('baklava')) type = 'baklava';
          else if (name.includes('samsa')) type = 'samsa';
          
          return (
            <Float key={product.id} speed={2} rotationIntensity={0.5} floatIntensity={1} position={[x, 0, z]}>
              <PastryShape color={product.accentColor || "#e28743"} type={type} index={i} />
            </Float>
          );
        })}
      </group>
      
      <ContactShadows position={[0, -1.5, 0]} opacity={0.4} scale={10} blur={2} far={4} />
      <Environment preset="city" />
      <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} maxPolarAngle={Math.PI / 2 + 0.1} minPolarAngle={Math.PI / 3} />
    </Canvas>
  );
}

export default function Home() {
  const { data: featuredProducts, isLoading: featuredLoading } = useListFeaturedProducts();
  const { data: categories, isLoading: categoriesLoading } = useListCategories();

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-gradient-to-b from-background via-background to-muted">
        <div className="absolute inset-0 z-0">
          <WebGLBoundary
            fallback={
              <div className="w-full h-full bg-gradient-to-br from-primary/10 via-accent/10 to-background relative overflow-hidden">
                <div className="absolute top-1/4 right-1/4 w-64 h-64 rounded-full bg-accent/20 blur-3xl" />
                <div className="absolute bottom-1/4 left-1/3 w-80 h-80 rounded-full bg-primary/15 blur-3xl" />
              </div>
            }
          >
            <Hero3DScene />
          </WebGLBoundary>
        </div>
        
        {/* Overlay gradient to ensure text readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/60 to-transparent pointer-events-none z-10" />
        
        <div className="container relative z-20 px-4 py-20 md:py-32">
          <div className="max-w-2xl">
            <span className="inline-block py-1 px-3 rounded-full bg-accent/20 text-accent font-medium text-sm tracking-widest uppercase mb-6 backdrop-blur-sm">
              Ahlan Wasahlan
            </span>
            <h1 className="font-serif text-5xl md:text-7xl font-bold text-foreground leading-[1.1] mb-6">
              L'Héritage Sucré de <span className="text-primary italic">Carthage</span>
            </h1>
            <p className="text-lg md:text-xl text-foreground/80 mb-10 leading-relaxed max-w-xl">
              Inspirés par la reine Didon, nous réinventons la haute pâtisserie tunisienne. 
              Un voyage sensoriel entre tradition ancestrale et élégance contemporaine.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="h-14 px-8 text-lg shadow-xl shadow-primary/20 rounded-full" asChild>
                <Link href="/produits">
                  Découvrir nos créations <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full bg-background/50 backdrop-blur-md" asChild>
                <Link href="/livraison">Commander</Link>
              </Button>
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-background to-transparent z-10" />
      </section>

      {/* Brand Story */}
      <section className="py-24 bg-background">
        <div className="container px-4 mx-auto">
          <div className="flex flex-col md:flex-row items-center gap-16">
            <div className="w-full md:w-1/2 relative">
              <div className="aspect-square rounded-full bg-muted/50 absolute -inset-4 md:-inset-8 -z-10 blur-3xl opacity-50"></div>
              <div className="aspect-[4/5] rounded-t-[100px] overflow-hidden bg-muted relative">
                <div className="absolute inset-0 bg-primary/10 mix-blend-multiply z-10"></div>
                <img 
                  src="https://images.unsplash.com/photo-1579372785640-5757cf3a19bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                  alt="Pâtisserie artisanale" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-8 -right-8 bg-card p-6 md:p-8 rounded-2xl shadow-xl max-w-xs border border-border">
                <p className="font-serif italic text-lg text-foreground/90">
                  "Chaque pièce est une ode à Elissa, fondatrice mythique qui apporta raffinement et splendeur à Carthage."
                </p>
              </div>
            </div>
            <div className="w-full md:w-1/2 space-y-6">
              <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground">Notre <span className="text-primary italic">Savoir-Faire</span></h2>
              <div className="w-20 h-1 bg-accent mb-8"></div>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Chez Elissa, nous perpétuons l'art des Halawiyat tunisiennes avec une rigueur digne des plus grands salons de thé parisiens. 
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Nos artisans sélectionnent les meilleures amandes, pistaches et pignons, qu'ils subliment d'eau de géranium et de feuille d'or, pour créer des joyaux gustatifs qui racontent l'histoire millénaire de la Méditerranée.
              </p>
              <div className="pt-6">
                <Button variant="link" className="text-primary font-medium p-0 h-auto text-lg group" asChild>
                  <Link href="/produits">
                    Explorer la collection <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 bg-card border-y border-border/50">
        <div className="container px-4 mx-auto">
          <div className="flex justify-between items-end mb-12">
            <div>
              <span className="text-accent font-medium tracking-wider uppercase text-sm">Les Signatures</span>
              <h2 className="font-serif text-4xl font-bold text-foreground mt-2">Créations Emblématiques</h2>
            </div>
            <Button variant="outline" className="hidden md:flex rounded-full" asChild>
              <Link href="/produits">Voir tout le catalogue</Link>
            </Button>
          </div>

          {featuredLoading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
            </div>
          ) : featuredProducts && featuredProducts.length > 0 ? (
            <Carousel
              opts={{
                align: "start",
                loop: true,
              }}
              className="w-full"
            >
              <CarouselContent className="-ml-4">
                {featuredProducts.map((product) => (
                  <CarouselItem key={product.id} className="pl-4 md:basis-1/2 lg:basis-1/3 xl:basis-1/4">
                    <div className="p-1 h-full">
                      <ProductCard product={product} />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <div className="flex justify-end gap-2 mt-8 md:hidden">
                <CarouselPrevious className="static translate-y-0 translate-x-0" />
                <CarouselNext className="static translate-y-0 translate-x-0" />
              </div>
            </Carousel>
          ) : (
            <div className="text-center py-20 text-muted-foreground">
              Aucun produit signature pour le moment.
            </div>
          )}
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-24 bg-background">
        <div className="container px-4 mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="font-serif text-4xl font-bold text-foreground mb-4">L'Art de la Table</h2>
            <p className="text-lg text-muted-foreground">
              Découvrez nos familles de créations, chacune reflétant un pan de notre héritage culinaire.
            </p>
          </div>

          {categoriesLoading ? (
            <div className="flex justify-center items-center py-10">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : categories && categories.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((cat, i) => (
                <Link
                  key={cat.category}
                  href={`/produits?category=${encodeURIComponent(cat.category)}`}
                  className="group relative overflow-hidden rounded-2xl aspect-[16/9] md:aspect-square flex items-center justify-center p-8 bg-muted border border-border transition-all hover:shadow-xl"
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10 transition-opacity group-hover:opacity-80" />

                  <div
                    className="absolute inset-0 opacity-40 group-hover:scale-110 transition-transform duration-1000 bg-cover bg-center"
                    style={{
                      backgroundImage: `url(https://images.unsplash.com/photo-1621236378699-8597ffc34024?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80)`,
                      filter: `hue-rotate(${i * 60}deg)`,
                    }}
                  />

                  <div className="relative z-20 text-center w-full mt-auto">
                    <h3 className="font-serif text-2xl md:text-3xl font-bold text-white mb-2 group-hover:-translate-y-2 transition-transform">
                      {cat.category}
                    </h3>
                    <div className="flex items-center justify-between text-white/80 opacity-0 group-hover:opacity-100 transition-all group-hover:-translate-y-2">
                      <span>{cat.count} créations</span>
                      <ChevronRight className="w-5 h-5" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
