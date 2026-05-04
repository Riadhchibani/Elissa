import { useState } from "react";
import { Link, useLocation } from "wouter";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  useListLocations, 
  useValidatePromoCode, 
  useCreateOrder, 
  CreateOrderInput,
  Location
} from "@workspace/api-client-react";
import { useCart } from "@/components/CartProvider";
import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { MapPin, Phone, Clock, CreditCard, Banknote, ShoppingBag, ArrowRight, Tag, CheckCircle2, Loader2 } from "lucide-react";

// Fix leaflet default icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const customIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const checkoutSchema = z.object({
  customerName: z.string().min(2, "Le nom est requis"),
  customerEmail: z.string().email("Email invalide"),
  customerPhone: z.string().min(8, "Numéro de téléphone requis"),
  deliveryAddress: z.string().min(5, "L'adresse est requise"),
  deliveryCity: z.string().min(2, "La ville est requise"),
  locationId: z.coerce.number().min(1, "Veuillez sélectionner une boutique/zone"),
  deliveryNotes: z.string().optional(),
  paymentMethod: z.enum(["card", "cash"]),
  cardNumber: z.string().optional(),
  cardExpiry: z.string().optional(),
  cardCvc: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.paymentMethod === "card") {
    if (!data.cardNumber || data.cardNumber.length < 15) {
      ctx.addIssue({ path: ["cardNumber"], code: z.ZodIssueCode.custom, message: "Numéro de carte invalide" });
    }
    if (!data.cardExpiry || data.cardExpiry.length !== 5) {
      ctx.addIssue({ path: ["cardExpiry"], code: z.ZodIssueCode.custom, message: "Date d'expiration requise (MM/AA)" });
    }
    if (!data.cardCvc || data.cardCvc.length < 3) {
      ctx.addIssue({ path: ["cardCvc"], code: z.ZodIssueCode.custom, message: "CVC invalide" });
    }
  }
});

type CheckoutValues = z.infer<typeof checkoutSchema>;

export default function Livraison() {
  const [, setLocation] = useLocation();
  const { items, subtotal, clearCart } = useCart();
  const { toast } = useToast();
  
  const { data: locations, isLoading: locationsLoading } = useListLocations();
  const validatePromoCode = useValidatePromoCode();
  const createOrder = useCreateOrder();

  const [promoCode, setPromoCode] = useState("");
  const [promoDiscount, setPromoDiscount] = useState<{ amount: number, code: string, message: string } | null>(null);
  const [orderConfirmed, setOrderConfirmed] = useState<any>(null);

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      deliveryAddress: "",
      deliveryCity: "",
      locationId: 0,
      deliveryNotes: "",
      paymentMethod: "card",
      cardNumber: "",
      cardExpiry: "",
      cardCvc: "",
    },
  });

  const selectedLocationId = form.watch("locationId");
  const selectedLocation = locations?.find(l => l.id === selectedLocationId);
  
  const deliveryFee = selectedLocation 
    ? (subtotal >= selectedLocation.freeDeliveryThreshold ? 0 : selectedLocation.deliveryFee)
    : 0;

  const total = subtotal - (promoDiscount?.amount || 0) + deliveryFee;

  const handleApplyPromo = () => {
    if (!promoCode) return;
    
    validatePromoCode.mutate(
      { data: { code: promoCode, subtotal } },
      {
        onSuccess: (result) => {
          if (result.valid) {
            setPromoDiscount({
              amount: result.discountAmount,
              code: result.code,
              message: result.message
            });
            toast({
              title: "Code appliqué",
              description: result.message,
            });
          } else {
            setPromoDiscount(null);
            toast({
              variant: "destructive",
              title: "Code invalide",
              description: result.message,
            });
          }
        },
        onError: () => {
          toast({
            variant: "destructive",
            title: "Erreur",
            description: "Impossible de valider le code promo",
          });
        }
      }
    );
  };

  const onSubmit = (data: CheckoutValues) => {
    if (items.length === 0) {
      toast({
        variant: "destructive",
        title: "Panier vide",
        description: "Veuillez ajouter des articles avant de commander.",
      });
      return;
    }

    const payload: CreateOrderInput = {
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      customerPhone: data.customerPhone,
      deliveryAddress: data.deliveryAddress,
      deliveryCity: data.deliveryCity,
      deliveryNotes: data.deliveryNotes,
      locationId: data.locationId,
      promoCode: promoDiscount?.code,
      paymentMethod: data.paymentMethod,
      cardLast4: data.paymentMethod === "card" ? data.cardNumber?.slice(-4) : undefined,
      items: items.map(item => ({
        productId: item.product.id,
        quantity: item.quantity
      }))
    };

    createOrder.mutate(
      { data: payload },
      {
        onSuccess: (order) => {
          setOrderConfirmed(order);
          clearCart();
          window.scrollTo(0, 0);
        },
        onError: (err) => {
          toast({
            variant: "destructive",
            title: "Erreur de commande",
            description: "Une erreur s'est produite. Veuillez réessayer.",
          });
        }
      }
    );
  };

  // Success Screen
  if (orderConfirmed) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-background p-4">
        <Card className="max-w-md w-full border-primary/20 shadow-2xl p-8 text-center">
          <div className="mx-auto w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h1 className="font-serif text-3xl font-bold mb-2">Commande Confirmée</h1>
          <p className="text-muted-foreground mb-6">
            Merci pour votre commande, {orderConfirmed.customerName}. 
            Nous la préparons avec amour.
          </p>
          
          <div className="bg-muted rounded-xl p-6 mb-8 text-left space-y-3">
            <div className="flex justify-between border-b border-border/50 pb-3">
              <span className="text-muted-foreground">N° Commande</span>
              <span className="font-mono font-medium">#{orderConfirmed.id.toString().padStart(6, '0')}</span>
            </div>
            <div className="flex justify-between border-b border-border/50 pb-3">
              <span className="text-muted-foreground">Total</span>
              <span className="font-bold text-primary">{orderConfirmed.total.toFixed(2)} DT</span>
            </div>
            <div className="flex justify-between pb-1">
              <span className="text-muted-foreground">Paiement</span>
              <span className="capitalize">{orderConfirmed.paymentMethod === 'card' ? 'Carte bancaire' : 'Espèces'}</span>
            </div>
          </div>
          
          <Button className="w-full h-12 rounded-full" onClick={() => setLocation("/")}>
            Retour à l'accueil
          </Button>
        </Card>
      </div>
    );
  }

  // Empty cart
  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center space-y-6">
          <ShoppingBag className="mx-auto w-20 h-20 text-muted-foreground/30" />
          <h2 className="font-serif text-3xl font-bold text-foreground">Votre panier est vide</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Avant de passer commande, veuillez sélectionner des créations depuis notre catalogue.
          </p>
          <Button asChild className="rounded-full mt-4">
            <Link href="/produits">Parcourir le catalogue</Link>
          </Button>
        </div>
      </div>
    );
  }

  const mapCenter: [number, number] = locations && locations.length > 0 
    ? [locations[0].latitude, locations[0].longitude] 
    : [36.8065, 10.1815]; // Tunis

  return (
    <div className="min-h-screen bg-background pt-8 pb-24">
      <div className="container mx-auto px-4">
        <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-12">Finaliser la Commande</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Form Area */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Map Section */}
            <Card className="overflow-hidden border-border/50 shadow-sm">
              <CardHeader className="bg-muted/50 border-b border-border/50">
                <CardTitle className="font-serif text-2xl flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  Nos Boutiques & Zones de Livraison
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="h-[300px] w-full bg-muted relative z-0">
                  {typeof window !== "undefined" && (
                    <MapContainer center={mapCenter} zoom={11} className="w-full h-full">
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      {locations?.map((loc) => (
                        <Marker 
                          key={loc.id} 
                          position={[loc.latitude, loc.longitude]}
                          icon={customIcon}
                        >
                          <Popup>
                            <div className="p-1">
                              <strong className="font-serif text-primary block mb-1">{loc.name}</strong>
                              <p className="text-xs mb-1">{loc.address}, {loc.city}</p>
                              <p className="text-xs flex items-center gap-1"><Phone className="w-3 h-3"/> {loc.phone}</p>
                            </div>
                          </Popup>
                        </Marker>
                      ))}
                    </MapContainer>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Checkout Form */}
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                
                {/* Contact Info */}
                <Card className="border-border/50 shadow-sm">
                  <CardHeader className="bg-muted/50 border-b border-border/50">
                    <CardTitle className="font-serif text-xl">Informations de Contact</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="customerName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nom Complet</FormLabel>
                          <FormControl>
                            <Input placeholder="Didon Carthage" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="customerEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="didon@carthage.tn" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="customerPhone"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel>Téléphone</FormLabel>
                          <FormControl>
                            <Input placeholder="+216 20 000 000" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                {/* Delivery Info */}
                <Card className="border-border/50 shadow-sm">
                  <CardHeader className="bg-muted/50 border-b border-border/50">
                    <CardTitle className="font-serif text-xl">Détails de Livraison</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-6">
                    <FormField
                      control={form.control}
                      name="locationId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Zone ou Boutique de référence</FormLabel>
                          <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value ? field.value.toString() : undefined}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Sélectionnez une boutique" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {locations?.map((loc) => (
                                <SelectItem key={loc.id} value={loc.id.toString()}>
                                  {loc.name} - {loc.city}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                          {selectedLocation && (
                            <div className="flex items-center gap-4 mt-2 p-3 bg-muted rounded-md text-sm">
                              <div className="flex items-center gap-1.5 text-muted-foreground">
                                <Clock className="w-4 h-4" /> 
                                Estimé: {selectedLocation.estimatedDeliveryMinutes} min
                              </div>
                              <div className="flex items-center gap-1.5 text-muted-foreground">
                                <Banknote className="w-4 h-4" />
                                Livraison: {selectedLocation.deliveryFee} DT
                              </div>
                            </div>
                          )}
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="deliveryAddress"
                        render={({ field }) => (
                          <FormItem className="md:col-span-2">
                            <FormLabel>Adresse Complète</FormLabel>
                            <FormControl>
                              <Input placeholder="12 Rue de la Médina..." {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="deliveryCity"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Ville</FormLabel>
                            <FormControl>
                              <Input placeholder="Tunis" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="deliveryNotes"
                        render={({ field }) => (
                          <FormItem className="md:col-span-2">
                            <FormLabel>Instructions Spéciales (Optionnel)</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Code d'accès, étage, laissez à la porte..." 
                                className="resize-none" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Payment Info */}
                <Card className="border-border/50 shadow-sm">
                  <CardHeader className="bg-muted/50 border-b border-border/50">
                    <CardTitle className="font-serif text-xl">Paiement</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <FormField
                      control={form.control}
                      name="paymentMethod"
                      render={({ field }) => (
                        <FormItem className="space-y-4">
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              className="grid grid-cols-1 md:grid-cols-2 gap-4"
                            >
                              <FormItem>
                                <Label className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-transparent p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer">
                                  <RadioGroupItem value="card" className="sr-only peer" />
                                  <CreditCard className="mb-3 h-6 w-6" />
                                  Carte Bancaire
                                </Label>
                              </FormItem>
                              <FormItem>
                                <Label className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-transparent p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer">
                                  <RadioGroupItem value="cash" className="sr-only peer" />
                                  <Banknote className="mb-3 h-6 w-6" />
                                  Espèces à la livraison
                                </Label>
                              </FormItem>
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {form.watch("paymentMethod") === "card" && (
                      <div className="mt-6 space-y-4 animate-in fade-in slide-in-from-top-4">
                        <FormField
                          control={form.control}
                          name="cardNumber"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Numéro de carte</FormLabel>
                              <FormControl>
                                <Input placeholder="0000 0000 0000 0000" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="cardExpiry"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Expiration</FormLabel>
                                <FormControl>
                                  <Input placeholder="MM/AA" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="cardCvc"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>CVC</FormLabel>
                                <FormControl>
                                  <Input placeholder="123" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Mobile submit button - hidden on large screens where sidebar covers it */}
                <div className="lg:hidden mt-8">
                  <Button 
                    type="submit" 
                    size="lg" 
                    className="w-full h-14 rounded-full text-lg shadow-xl"
                    disabled={createOrder.isPending}
                  >
                    {createOrder.isPending ? "Traitement..." : `Commander - ${total.toFixed(2)} DT`}
                    {!createOrder.isPending && <ArrowRight className="ml-2 w-5 h-5" />}
                  </Button>
                </div>
              </form>
            </Form>
          </div>

          {/* Sidebar / Order Summary */}
          <div className="lg:col-span-4">
            <Card className="sticky top-28 border-primary/20 shadow-xl overflow-hidden">
              <CardHeader className="bg-primary text-primary-foreground">
                <CardTitle className="font-serif text-xl flex items-center justify-between">
                  <span>Votre Commande</span>
                  <Badge variant="outline" className="bg-primary-foreground/20 border-none text-primary-foreground">
                    {items.reduce((acc, i) => acc + i.quantity, 0)} art.
                  </Badge>
                </CardTitle>
              </CardHeader>
              
              <CardContent className="p-0">
                <div className="max-h-[40vh] overflow-y-auto p-6 space-y-4">
                  {items.map((item) => (
                    <div key={item.product.id} className="flex gap-4">
                      <div className="h-16 w-16 rounded-md bg-muted flex-shrink-0 overflow-hidden">
                        {item.product.imageUrl ? (
                          <img src={item.product.imageUrl} alt={item.product.name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center bg-primary/10 text-2xl">
                            {item.product.modelEmoji}
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-sm line-clamp-2">{item.product.name}</h4>
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-xs text-muted-foreground">Qté: {item.quantity}</span>
                          <span className="font-medium text-sm">{(item.product.price * item.quantity).toFixed(2)} DT</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-6 bg-muted/30 border-t border-border/50">
                  <div className="flex gap-2 mb-6">
                    <Input 
                      placeholder="Code promo (ex: ELISSA10)" 
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      className="bg-background"
                      disabled={!!promoDiscount || validatePromoCode.isPending}
                    />
                    <Button 
                      variant={promoDiscount ? "outline" : "secondary"}
                      onClick={promoDiscount ? () => { setPromoDiscount(null); setPromoCode(""); } : handleApplyPromo}
                      disabled={!promoCode || validatePromoCode.isPending}
                    >
                      {validatePromoCode.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : promoDiscount ? (
                        "Retirer"
                      ) : (
                        "Appliquer"
                      )}
                    </Button>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Sous-total</span>
                      <span>{subtotal.toFixed(2)} DT</span>
                    </div>
                    
                    {promoDiscount && (
                      <div className="flex justify-between text-green-600 font-medium animate-in fade-in">
                        <span className="flex items-center gap-1">
                          <Tag className="w-3 h-3" /> Remise ({promoDiscount.code})
                        </span>
                        <span>-{promoDiscount.amount.toFixed(2)} DT</span>
                      </div>
                    )}
                    
                    <div className="flex justify-between text-muted-foreground">
                      <span>Frais de livraison</span>
                      <span>
                        {selectedLocation 
                          ? (deliveryFee === 0 ? <span className="text-green-600 font-medium">Gratuite</span> : `${deliveryFee.toFixed(2)} DT`)
                          : "Calculé après l'adresse"}
                      </span>
                    </div>
                    
                    {selectedLocation && deliveryFee > 0 && subtotal < selectedLocation.freeDeliveryThreshold && (
                      <div className="text-xs text-muted-foreground mt-1">
                        Plus que {(selectedLocation.freeDeliveryThreshold - subtotal).toFixed(2)} DT pour la livraison gratuite.
                      </div>
                    )}
                    
                    <Separator className="my-4" />
                    
                    <div className="flex justify-between items-center">
                      <span className="font-serif text-xl font-bold">Total</span>
                      <span className="font-serif text-2xl font-bold text-primary">
                        {total.toFixed(2)} DT
                      </span>
                    </div>
                  </div>
                  
                  <Button 
                    className="w-full h-14 rounded-full text-lg shadow-xl shadow-primary/20 mt-8 hidden lg:flex"
                    onClick={() => form.handleSubmit(onSubmit)()}
                    disabled={createOrder.isPending}
                  >
                    {createOrder.isPending ? (
                      <Loader2 className="w-6 h-6 animate-spin" />
                    ) : (
                      <>Valider ma commande <ArrowRight className="ml-2 w-5 h-5" /></>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
