// src/pages/OrderDetailPage.tsx
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Package, MapPin, Calendar, User, CreditCard, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getOrderDetail, OrderWithShipment } from '@/lib/supabaseService'; // Import the correct type

const OrderDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [orderData, setOrderData] = useState<OrderWithShipment | null>(null); // Use the correct type
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadOrderDetail = async () => {
      if (!id) return;
      
      try {
        setIsLoading(true);
        const data = await getOrderDetail(id);
        setOrderData(data);
      } catch (error) {
        console.error('Error loading order detail:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadOrderDetail();
  }, [id]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-100">Menunggu Pembayaran</Badge>;
      case 'paid':
        return <Badge variant="outline" className="bg-blue-100">Sedang Diproses</Badge>;
      case 'being_bought':
        return <Badge variant="outline" className="bg-orange-100">Sedang Dibeli</Badge>;
      case 'arrived_at_pos':
        return <Badge variant="outline" className="bg-green-100">Tiba di Mitra Pos</Badge>;
      case 'completed':
        return <Badge variant="outline" className="bg-green-100 text-green-800">Selesai</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="bg-red-100">Dibatalkan</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getShipmentStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <Badge variant="outline" className="text-blue-600">Dikonfirmasi</Badge>;
      case 'picked_up':
        return <Badge variant="outline" className="text-orange-600">Diambil</Badge>;
      case 'in_transit':
        return <Badge variant="outline" className="text-purple-600">Dalam Perjalanan</Badge>;
      case 'at_pos':
        return <Badge variant="outline" className="text-green-600">Di Pos</Badge>;
      case 'completed':
        return <Badge variant="outline" className="text-gray-600">Selesai</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="container-custom section-padding py-16">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!orderData) {
    return (
      <div className="container-custom section-padding py-16">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Pesanan Tidak Ditemukan</h2>
          <Button onClick={() => navigate('/dashboard')}>
            Kembali ke Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container-custom section-padding py-16">
      <div className="mb-6">
        <Button variant="ghost" className="mb-4 px-0" onClick={() => navigate('/dashboard')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Kembali
        </Button>
        <h1 className="text-3xl font-bold mb-2">Detail Pesanan</h1>
        <p className="text-muted-foreground">
          ID Pesanan: {orderData.id}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Order Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Informasi Pesanan
                {getStatusBadge(orderData.status)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-primary" />
                <span className="font-medium">
                  {orderData.service_type === 'titip-beli' ? 'Titip Beli Barang' : 'Kirim Barang'}
                </span>
              </div>
              {orderData.from_city && orderData.to_city && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-muted-foreground" />
                  <span>{orderData.from_city} → {orderData.to_city}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-muted-foreground" />
                <span>
                  {formatDate(orderData.created_at)}
                </span>
              </div>
              {orderData.item_name && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Nama Barang:</p>
                  <p className="font-medium">{orderData.item_name}</p>
                </div>
              )}
              {orderData.item_description && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Deskripsi:</p>
                  <p className="text-sm">{orderData.item_description}</p>
                </div>
              )}
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-muted-foreground" />
                <span>
                  Total: Rp {orderData.total_amount?.toLocaleString('id-ID') || 0}
                </span>
              </div>
              {orderData.shipment && (
                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-2">Status Pengiriman:</p>
                  {getShipmentStatusBadge(orderData.shipment.status)}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Traveler Info */}
          {orderData.traveler && (
            <Card>
              <CardHeader>
                <CardTitle>Informasi Traveler</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{orderData.traveler.name || 'Traveler'}</p>
                    <p className="text-sm text-muted-foreground">{orderData.traveler.email}</p>
                    {orderData.traveler.rating && (
                      <p className="text-sm">Rating: {orderData.traveler.rating}</p>
                    )}
                    {orderData.traveler.trips && (
                      <p className="text-sm">Trip: {orderData.traveler.trips}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Pos Partner Info */}
          {orderData.pos_partner && (
            <Card>
              <CardHeader>
                <CardTitle>Informasi Mitra Pos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{orderData.pos_partner.name || 'Mitra Pos'}</p>
                    <p className="text-sm text-muted-foreground">{orderData.pos_partner.email}</p>
                    {orderData.pos_partner.address && (
                      <p className="text-sm">{orderData.pos_partner.address}</p>
                    )}
                    {orderData.pos_partner.rating && (
                      <p className="text-sm">Rating: {orderData.pos_partner.rating}</p>
                    )}
                    {orderData.pos_partner.operating_hours && (
                      <p className="text-sm">Jam: {orderData.pos_partner.operating_hours}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Payment Info */}
          {orderData.payment && (
            <Card>
              <CardHeader>
                <CardTitle>Informasi Pembayaran</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Status Pembayaran:</span>
                  {getStatusBadge(orderData.payment.status)}
                </div>
                <div className="flex items-center justify-between">
                  <span>Metode Pembayaran:</span>
                  <span className="font-medium">{orderData.payment.payment_method || 'Transfer Bank'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Jumlah:</span>
                  <span className="font-medium">Rp {orderData.payment.amount?.toLocaleString('id-ID') || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Tanggal Pembayaran:</span>
                  <span className="font-medium">
                    {formatDate(orderData.payment.created_at)}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Actions */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Aksi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {orderData.status === 'pending' && (
                <Button className="w-full">
                  Lanjutkan Pembayaran
                </Button>
              )}
              {orderData.status === 'arrived_at_pos' && (
                <Button className="w-full">
                  Konfirmasi Pengambilan
                </Button>
              )}
              <Button variant="outline" className="w-full">
                Hubungi CS
              </Button>
              <Button variant="outline" className="w-full">
                Cetak Resi
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;