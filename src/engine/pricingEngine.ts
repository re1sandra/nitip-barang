import { haversineDistance } from "@/utils/distance";

export type TransportType = 'motor' | 'mobil' | 'kereta' | 'pesawat';

export interface PricingInput {
  fromCity: string;
  toCity: string;
  weight: number;
  length?: number;
  width?: number;
  height?: number;
  transportType: TransportType;
  baseItemPrice: number;

  availableSupply: number;
  demand: number;
}

// 🔥 SIMULASI ZONE (mirip RajaOngkir zone)
const zoneRate: Record<string, number> = {
  same_city: 1,
  same_province: 1.2,
  inter_province: 1.8,
  far_inter_province: 2.5,
};

// basic transport base
const baseTransportRate: Record<TransportType, number> = {
  motor: 15000,
  mobil: 25000,
  kereta: 20000,
  pesawat: 50000,
};

// normalize city
function normalize(city: string) {
  return city.toLowerCase().replace(/kota|kabupaten|kab\.?/g, '').trim();
}

// 🔥 SIMULASI ZONE DETECTOR (INI PENGGANTI RAJAONGKIR API)
function getZone(from: string, to: string) {
  const f = normalize(from);
  const t = normalize(to);

  if (f === t) return 'same_city';
  if (f.includes(t.split(' ')[0]) || t.includes(f.split(' ')[0])) return 'same_province';

  if (['jakarta','surabaya','medan','makassar'].includes(f) ||
      ['jakarta','surabaya','medan','makassar'].includes(t)) {
    return 'far_inter_province';
  }

  return 'inter_province';
}

// volumetric weight (INI FIX LOGISTIK BENER)
function volumetricWeight(length?: number, width?: number, height?: number) {
  if (!length || !width || !height) return 0;
  return (length * width * height) / 6000;
}

export function calculatePricing(input: PricingInput) {
  const zone = getZone(input.fromCity, input.toCity);
  const zoneMultiplier = zoneRate[zone];

  const weight = Number(input.weight || 0);
  const volumetric = volumetricWeight(
    input.length,
    input.width,
    input.height
  );

  const effectiveWeight = Math.ceil(Math.max(weight, volumetric));

  const transportBase = baseTransportRate[input.transportType];

  const baseShipping = transportBase * zoneMultiplier;
  const weightFee = effectiveWeight * 3000;
  
  const shippingCost = baseShipping + weightFee;

  // ✅ FIX: item price harus didefinisikan dulu
  const itemPrice = Number(input.baseItemPrice || 0);

  // fees
  const platformFee = shippingCost * 0.15;
  const travelerShare = shippingCost * 0.10;

  const serviceFee = platformFee + travelerShare;

  const subtotal = itemPrice + shippingCost;
  const total = subtotal + serviceFee;

  return {
    zone,
    effectiveWeight,

    shippingCost,
    baseShipping,
    weightFee,

    itemPrice,

    serviceFee,
    serviceBase: serviceFee,

    platformFee,
    travelerShare, // ✅ ini sekarang valid

    posShare: 0,

    total,
    escrowAmount: total,
  };
}