import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabaseClient";
import { useSearchParams } from "react-router-dom";

const PaymentPage = () => {
  const navigate = useNavigate();
  const [paymentData, setPaymentData] = useState<any>(null);
  const [paymentType, setPaymentType] = useState("");
const [paymentMethod, setPaymentMethod] = useState("");
  const [selectedPayment, setSelectedPayment] = useState("");
  const [bankAccounts, setBankAccounts] = useState<any>({});
const [ewalletAccounts, setEwalletAccounts] = useState<any>({});
  const [qrisImage, setQrisImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchParams] = useSearchParams();
  const [isPaid, setIsPaid] = useState(false);
  const [paymentProof, setPaymentProof] = useState<File | null>(null);

  
useEffect(() => {
  const savedBanks = localStorage.getItem("bank_accounts");
  const savedWallets = localStorage.getItem("ewallet_accounts");

  setBankAccounts(
    savedBanks
      ? JSON.parse(savedBanks)
      : {
          BCA: "1234567890",
          BRI: "9876543210",
          BNI: "555666777",
        }
  );

  setEwalletAccounts(
    savedWallets
      ? JSON.parse(savedWallets)
      : {
          DANA: "08123456789",
          OVO: "08123456789",
          GOPAY: "08123456789",
        }
  );
}, []);

useEffect(() => {
  const orderIdParam = searchParams.get("order_id");
  const shipmentIdParam = searchParams.get("shipment_id");

  const fetchOrder = async () => {
    let orderId = orderIdParam;

    // 🔥 kalau tidak ada order_id, cari dari shipment
    if (!orderId && shipmentIdParam) {
      const { data: shipment, error: shipmentErr } = await supabase
        .from("shipments")
        .select("order_id")
        .eq("id", shipmentIdParam)
        .maybeSingle();

      if (shipmentErr) {
        console.error(shipmentErr);
        return;
      }

      orderId = shipment?.order_id;
    }

    if (!orderId) return;

    // 🔥 fetch order pakai order_id yang sudah resolve
    const { data, error } = await supabase
      .from("orders")
      .select(`
        *,
        payments (
          escrow_amount,
          status
        )
      `)
      .eq("id", orderId)
      .maybeSingle();

    if (error) {
      console.error(error);
      return;
    }

    if (!data) return;

setPaymentData({
  ...data,
  payment: data.payments || null
});
  };

  fetchOrder();
}, [searchParams]);

  useEffect(() => {
  const savedQR = localStorage.getItem("qris_url");

  if (savedQR && savedQR !== "null") {
    setQrisImage(savedQR);
  }
}, []);

useEffect(() => {
  console.log("QRIS dari localStorage:", qrisImage);
}, [qrisImage]);

const handlePayment = async () => {
  if (!paymentType) return alert("Pilih tipe pembayaran");
  if (!paymentMethod) return alert("Pilih metode pembayaran");
  if (!paymentData?.id) return alert("Order tidak ditemukan");
  if (!paymentProof) {
  alert("Upload bukti pembayaran dulu");
  return;
}


  setIsProcessing(true);

  try {
    // CEK PAYMENT EXIST
    const { data: existingPayment, error: fetchErr } = await supabase
      .from("payments")
      .select("*")
      .eq("order_id", paymentData.id)
      .maybeSingle();

    if (fetchErr) throw fetchErr;

    let proofUrl = null;

if (paymentProof) {
  const fileName = `payment-${paymentData.id}-${Date.now()}`;

  const { data: uploadData, error: uploadError } = await supabase.storage
    .from("payment-proofs")
    .upload(fileName, paymentProof);

  if (uploadError) throw uploadError;

  const { data: publicUrl } = supabase.storage
    .from("payment-proofs")
    .getPublicUrl(fileName);

  proofUrl = publicUrl.publicUrl;
}

   if (existingPayment) {

  if (existingPayment.status === "paid") {
    alert("Pesanan sudah dibayar");
    setIsProcessing(false);
    return;
  }

  const { data: updated, error: updateErr } = await supabase
  .from("payments")
  .update({
    payment_type: paymentType,
    payment_method: paymentMethod,
    status: "paid",
    proof_of_transfer_url: proofUrl
  })
  .eq("order_id", paymentData.id)
  .select(); // 🔥 WAJIB

  console.log("UPDATED:", updated);

  if (updateErr) throw updateErr;

} else {

  const { error: insertErr } = await supabase
    .from("payments")
    .insert({
      order_id: paymentData.id,
      amount: paymentData.total_amount,
      escrow_amount: paymentData.total_amount,
      status: "paid",
      payment_type: paymentType,
      payment_method: paymentMethod,
      proof_of_transfer_url: proofUrl
    });

  if (insertErr) throw insertErr;
}

    const { error: orderUpdateError } = await supabase
  .from("orders")
  .update({
    status: "paid_escrow",
    paid_at: new Date().toISOString() 
  })
  .eq("id", paymentData.id);

if (orderUpdateError) {
  console.error("Gagal update order:", orderUpdateError);
  throw orderUpdateError;
}

// UPDATE SHIPMENT
const { error: shipmentErr } = await supabase
  .from("shipments")
  .update({
    status: "paid_escrow",
    escrow_status: "held"
  })
  .eq("order_id", paymentData.id);

if (shipmentErr) throw shipmentErr;

const { data: shipment } = await supabase
  .from("shipments")
  .select("id")
  .eq("order_id", paymentData.id)
  .maybeSingle();

if (shipment?.id) {
  const { error: trackingErr } = await supabase
    .from("shipment_tracking")
    .insert({
      shipment_id: shipment.id,
      status: "paid_escrow"
    });

  if (trackingErr) throw trackingErr;
}

// ✅ PINDAHKAN KE LUAR IF
setIsPaid(true);
navigate("/dashboard/customer", { replace: true });

} catch (err) {
  console.error(err);
  alert("Terjadi kesalahan saat pembayaran");
}
  setIsProcessing(false);
};
 
  if (!paymentData) {
    return (
      <div className="container-custom py-16 text-center">
        <h2 className="text-xl font-bold mb-2">Data pembayaran tidak ditemukan</h2>
        <Button onClick={() => navigate(-1)}>Kembali</Button>
      </div>
    );
  }

  return (
    <div className="container-custom py-16">
      <Button variant="ghost" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Kembali
      </Button>

      <div className="max-w-xl mx-auto mt-8 card-elevated p-6">
        <h1 className="text-3xl font-black mb-6">Pembayaran</h1>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span>Layanan</span>
            <span className="font-medium">Kirim Barang</span>
          </div>
          <div className="flex justify-between">
            <span>Rute</span>
            <span className="font-medium">
              {paymentData.from_city} → {paymentData.to_city}
            </span>
          </div>
          <div className="flex justify-between font-bold text-lg pt-2 border-t">
            <span>Total</span>
            <span className="text-primary">
              Rp {Number(paymentData.total_amount).toLocaleString("id-ID")}
            </span>
          </div>
        </div>

        <div className="bg-blue-50 p-3 rounded-lg text-xs text-blue-800 mt-4">
          <Shield className="inline w-4 h-4 mr-1" />
          Dana escrow Rp{" "}
          {Number(paymentData.payment?.escrow_amount || paymentData.total_amount).toLocaleString("id-ID")}
           akan dicairkan setelah barang diterima.
        </div>

         <div className="mt-6 space-y-4">

          <label className="block font-semibold">
            <input
              type="radio"
              name="type"
              value="bank"
              onChange={(e) => {
                setPaymentType(e.target.value);
                setPaymentMethod("");
              }}
            />{" "}
            Transfer Bank
          </label>

          {paymentType === "bank" && (
  <div className="ml-6 space-y-2">

    {/* 🔽 LIST PILIHAN BANK */}
    {Object.keys(bankAccounts).map((bank) => (
      <label key={bank} className="block">
        <input
          type="radio"
          name="bank"
          value={bank}
          onChange={(e) => setPaymentMethod(e.target.value)}
        />
        {bank} - {bankAccounts[bank]}
      </label>
    ))}

    {/* 🔽 DETAIL MUNCUL SETELAH DIPILIH */}
    {paymentMethod && (
      <div className="mt-4 border rounded-xl p-4 bg-gray-50">

        <p className="font-semibold mb-3 text-center">Informasi Transfer</p>

        <div className="text-sm space-y-2">
          <div className="flex justify-between">
            <span>Bank</span>
            <span className="font-medium">{paymentMethod}</span>
          </div>

          <div className="flex justify-between">
            <span>No. Rekening</span>
            <span className="font-medium">
              {bankAccounts[paymentMethod]}
            </span>
          </div>

          <div className="flex justify-between">
            <span>Nama Penerima</span>
            <span className="font-medium">PT NitipBarang</span>
          </div>

          <div className="border-t pt-2 text-center">
            <p>Total Transfer</p>
            <p className="text-primary font-bold">
              Rp {Number(paymentData.total_amount).toLocaleString("id-ID")}
            </p>
          </div>
        </div>
      </div>
    )}
  </div>
)}

          <label className="block font-semibold">
            <input
              type="radio"
              name="type"
              value="ewallet"
              onChange={(e) => {
                setPaymentType(e.target.value);
                setPaymentMethod("");
              }}
            />{" "}
            E-Wallet
          </label>

          {paymentType === "ewallet" && (
  <div className="ml-6 space-y-2">

    {/* 🔽 LIST PILIHAN E-WALLET */}
    {Object.keys(ewalletAccounts).map((wallet) => (
      <label key={wallet} className="block">
        <input
          type="radio"
          name="wallet"
          value={wallet}
          onChange={(e) => setPaymentMethod(e.target.value)}
        />
        {wallet} - {ewalletAccounts[wallet]}
      </label>
    ))}

    {/* 🔽 DETAIL SETELAH DIPILIH */}
    {paymentMethod && (
      <div className="mt-4 border rounded-xl p-4 bg-gray-50">

        <p className="font-semibold mb-3 text-center">Informasi E-Wallet</p>

        <div className="text-sm space-y-2">
          <div className="flex justify-between">
            <span>Metode</span>
            <span className="font-medium">{paymentMethod}</span>
          </div>

          <div className="flex justify-between">
            <span>Nomor</span>
            <span className="font-medium">
              {ewalletAccounts[paymentMethod]}
            </span>
          </div>

          <div className="border-t pt-2 text-center">
            <p>Total Pembayaran</p>
            <p className="text-primary font-bold">
              Rp {Number(paymentData.total_amount).toLocaleString("id-ID")}
            </p>
          </div>
        </div>
      </div>
    )}
  </div>
)}

          <label className="block font-semibold">
            <input
              type="radio"
              name="type"
              value="qris"
              onChange={(e) => {
                setPaymentType(e.target.value);
                setPaymentMethod("QRIS");
              }}
            />{" "}
            QRIS
          </label>
        </div>

{paymentType === "qris" && (
  <div className="mt-4 text-center">
    <p className="mb-2 font-medium">Scan QRIS di bawah ini:</p>

    <div className="border rounded-lg p-4 bg-white inline-block">
      <img
        src={qrisImage || "/qris-placeholder.png"}
        alt="QRIS"
        className="w-48 h-48 object-contain"
      />
    </div>

    <div className="mt-3 border-t pt-3 text-sm">
  <p>Total Pembayaran</p>
  <p className="font-bold text-primary">
    Rp {Number(paymentData.total_amount).toLocaleString("id-ID")}
  </p>
</div>
  </div>
)}

<div className="mt-4">
  <label className="block text-sm font-medium mb-1">
    Upload Bukti Pembayaran
  </label>

  <input
    type="file"
    accept="image/*"
    onChange={(e) => {
      if (e.target.files && e.target.files[0]) {
        setPaymentProof(e.target.files[0]);
      }
    }}
  />
</div>

{paymentData.payment?.status === "paid" && (
  <div className="text-green-500 text-sm mt-4 text-center">
    Pesanan sudah dibayar
  </div>
)}



<Button
  className="btn-gradient w-full mt-6"
  onClick={handlePayment}
  disabled={
  isProcessing ||
  paymentData.payment?.status === "paid" ||
  isPaid ||
  !paymentType ||
  !paymentMethod
}
>
  {isProcessing ? "Memproses..." : "Bayar Sekarang"}
</Button>
      </div>
    </div>
  );
};

export default PaymentPage;
