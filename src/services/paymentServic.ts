import { supabase } from "../lib/supabaseClient";

export async function createPayment(
  orderId: string,
  amount: number,
  escrow: number
) {

  const { data, error } = await supabase
    .from("payments")
    .insert({
      order_id: orderId,
      amount: amount,
      escrow_amount: escrow,
      status: "paid",
      payment_method: "manual",
      created_at: new Date().toISOString()
    })
    .select()
    .single();

  if (error) throw error;

  await supabase
    .from("orders")
    .update({
      paid_at: new Date().toISOString()
    })
    .eq("id", orderId);

  return data;
}