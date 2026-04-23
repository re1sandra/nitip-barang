import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Star, MapPin, Calendar, Package, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { TravelerRouteService, TravelerRoute } from "@/services/TravelerRouteService";
import { TravelerService, Traveler } from "@/services/TravelerService";
import { supabase } from '@/lib/supabaseClient';

// Define type for combined traveler with route data
interface TravelerWithRoute {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  trips: number;
  route: string;
  date: string;
  capacity: number;
  available: number;
  verified: boolean;
  routeId?: string;
  photo_url?: string;
  is_verified?: boolean;
}

const TravelersSection = () => {
  const navigate = useNavigate();
  const [travelers, setTravelers] = useState<Traveler[]>([]);
  const [routes, setRoutes] = useState<TravelerRoute[]>([]);
  const [travelerAccounts, setTravelerAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch data from Supabase
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch all necessary data
        const [travelersData, routesData, travelerAccountsData] = await Promise.all([
          TravelerService.getAllTravelers(),
          TravelerRouteService.getAllRoutes(),
          supabase.from('travelers').select('*')
        ]);
        
        setTravelers(travelersData);
        setRoutes(routesData);
        setTravelerAccounts(travelerAccountsData.data || []);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Combine travelers with their routes
  const travelersWithRoutes = useMemo((): TravelerWithRoute[] => {
    if (travelers.length === 0) return [];

    const results: (TravelerWithRoute | null)[] = travelers.map(profile => {
      // Find traveler account based on user_id
      const travelerAccount = travelerAccounts.find(
        t => t.user_id === profile.id
      );

      if (!travelerAccount) {
        return null; // Skip if no traveler account found
      }

      // Find routes for this traveler
      const travelerRoutes = routes.filter(
        route => route.traveler_id === travelerAccount.id
      );

      if (travelerRoutes.length === 0) {
        return null; // Skip if no routes found
      }

      // Return only the first route for homepage display
      const route = travelerRoutes[0];
      return {
        id: profile.id,
        name: profile.name,
        avatar: profile.name.split(' ').map(n => n[0]).join(''),
        rating: profile.rating || 0,
        trips: profile.trips || 0,
        route: `${route.from_city} → ${route.to_city}`,
        date: new Date(route.travel_date).toLocaleDateString('id-ID'),
        capacity: route.capacity_kg || 0,
        available: route.available_kg || 0,
        verified: profile.is_verified || false,
        routeId: route.id,
        photo_url: profile.photo_url,
      };
    });

    // Filter out null values and return only TravelerWithRoute items
    return results.filter((item): item is TravelerWithRoute => item !== null);
  }, [travelers, routes, travelerAccounts]);

  // Fallback mock data if no real data is available
  const mockTravelers: TravelerWithRoute[] = [
    {
      id: "traveler-1",
      name: "Ahmad Rizky",
      avatar: "AR",
      rating: 4.9,
      trips: 124,
      route: "Jakarta → Surabaya",
      date: "28 Jan 2026",
      capacity: 5,
      available: 3,
      verified: true,
    },
    {
      id: "traveler-2",
      name: "Siti Nurhaliza",
      avatar: "SN",
      rating: 4.8,
      trips: 89,
      route: "Bandung → Yogyakarta",
      date: "29 Jan 2026",
      capacity: 4,
      available: 2,
      verified: true,
    },
    {
      id: "traveler-3",
      name: "Budi Santoso",
      avatar: "BS",
      rating: 4.7,
      trips: 156,
      route: "Semarang → Bali",
      date: "30 Jan 2026",
      capacity: 6,
      available: 4,
      verified: true,
    },
    {
      id: "traveler-4",
      name: "Dewi Lestari",
      avatar: "DL",
      rating: 5.0,
      trips: 67,
      route: "Malang → Jakarta",
      date: "31 Jan 2026",
      capacity: 3,
      available: 1,
      verified: true,
    },
  ];

  // Use real data if available, otherwise use mock data
  const displayTravelers = travelersWithRoutes.length > 0 ? travelersWithRoutes.slice(0, 4) : mockTravelers;

  // Handle select traveler
  const handleSelectTraveler = (travelerId: string, routeId?: string) => {
    navigate(`/titip-beli?step=1&traveler=${travelerId}${routeId ? `&route=${routeId}` : ''}`);
  };

  // Handle view all travelers
  const handleViewAllTravelers = () => {
    navigate("/travelers");
  };

  if (loading) {
    return (
      <section id="partners" className="section-padding bg-muted/30">
        <div className="container-custom">
          <div className="flex justify-center items-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p>Memuat data traveler...</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="partners" className="section-padding bg-muted/30">
      <div className="container-custom">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12"
        >
          <div>
            <span className="text-primary font-semibold text-sm uppercase tracking-wider">
              Mitra Traveler
            </span>
            <h2 className="text-3xl md:text-4xl font-bold mt-3">
              Traveler Terpercaya
            </h2>
            <p className="text-muted-foreground mt-2">
              Pilih dari ratusan traveler terverifikasi dengan rating terbaik
            </p>
          </div>
          <Button 
            variant="outline" 
            className="gap-2 self-start md:self-auto"
            onClick={handleViewAllTravelers}
          >
            Lihat Semua
            <ArrowRight className="w-4 h-4" />
          </Button>
        </motion.div>

        {/* Travelers Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {displayTravelers.map((traveler: TravelerWithRoute, index: number) => (
            <motion.div
              key={traveler.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="card-elevated p-6 group"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-12">
                    {traveler.photo_url ? (
                      <img 
                        src={traveler.photo_url} 
                        alt={traveler.name} 
                        className="w-12 h-12 rounded-full object-cover border-2 border-background shadow-sm"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          const parent = target.parentElement;
                          if (parent) {
                            const fallback = parent.querySelector('.avatar-fallback');
                            if (fallback) {
                              (fallback as HTMLElement).style.display = 'flex';
                            }
                          }
                        }}
                      />
                    ) : null}
                    
                    <div 
                      className="avatar-fallback w-12 h-12 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center border-2 border-background shadow-sm"
                      style={{ display: traveler.photo_url ? 'none' : 'flex' }}
                    >
                      {traveler.avatar}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold">{traveler.name}</h4>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Star className="w-4 h-4 fill-accent text-accent" />
                      <span>{traveler.rating}</span>
                      <span className="mx-1">·</span>
                      <span>{traveler.trips} trip</span>
                    </div>
                  </div>
                </div>
                {traveler.verified && (
                  <Badge variant="secondary" className="bg-secondary/10 text-secondary border-0 text-xs">
                    Verified
                  </Badge>
                )}
              </div>

              {/* Route Info */}
              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-primary" />
                  <span className="font-medium">{traveler.route}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>{traveler.date}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Package className="w-4 h-4" />
                  <span>
                    Sisa {traveler.available}kg dari {traveler.capacity}kg
                  </span>
                </div>
              </div>

              {/* Capacity Bar */}
              <div className="mb-4">
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      traveler.available === 0 ? 'bg-red-500' : 'bg-secondary'
                    }`}
                    style={{
                      width: `${traveler.capacity > 0 ? ((traveler.capacity - traveler.available) / traveler.capacity) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>

              {/* Action */}
              <Button 
                className="w-full bg-gradient-to-r from-primary to-primary/80 border-0 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => handleSelectTraveler(traveler.id, traveler.routeId)}
                disabled={traveler.available === 0}
              >
                {traveler.available === 0 ? 'Slot Penuh' : 'Pilih Traveler'}
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TravelersSection;