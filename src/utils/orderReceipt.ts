import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { supabase } from "@/lib/supabase";
import { formatUSD } from "@/utils/currency";
import { formatDateTime } from "@/utils/date";
import type { OrderDetailView } from "@/features/order/useOrders";

const PAGE_WIDTH = 80; // mm, standard receipt roll
const MARGIN = 5;

const PAYMENT_LABELS: Record<string, string> = {
  points: "Points",
  cash_at_pickup: "Cash at Pickup",
  card: "Card",
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  success: "Paid",
  initiated: "Pending",
  failed: "Failed",
  refunded: "Refunded",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed_by_agent: "Confirmed",
  ready_to_pickup: "Ready to Pickup",
  out_for_delivery: "Out for Delivery",
  completed: "Completed",
  cancelled: "Cancelled",
  rejected: "Rejected",
};

export async function fetchOrderForReceipt(orderId: string): Promise<OrderDetailView> {
  const { data, error } = await supabase
    .from("order_details")
    .select("*")
    .eq("order_id", orderId)
    .single();
  if (error) throw error;
  return data;
}

// Draws the receipt onto `doc` and returns the y position where the content ends.
function drawReceipt(doc: jsPDF, order: OrderDetailView): number {
  const items = ((order.items as any[]) || []).filter((i) => !i.removed_by_agent);
  const centerX = PAGE_WIDTH / 2;
  const rightX = PAGE_WIDTH - MARGIN;

  let y = 10;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("GZ Wholesale Club", centerX, y, { align: "center" });
  y += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text("Order Receipt", centerX, y, { align: "center" });
  y += 5;

  const divider = () => {
    doc.setDrawColor(150);
    doc.setLineDashPattern([0.8, 0.8], 0);
    doc.line(MARGIN, y, rightX, y);
    doc.setLineDashPattern([], 0);
    y += 4;
  };
  const row = (label: string, value: string) => {
    doc.text(label, MARGIN, y);
    doc.text(value, rightX, y, { align: "right" });
    y += 4;
  };

  divider();
  doc.setFontSize(8);
  row("Order #", order.order_number || "-");
  row("Date", order.created_at ? formatDateTime(order.created_at) : "-");
  row("Customer", order.customer_name || "-");
  row("Status", STATUS_LABELS[order.status || ""] || order.status || "-");
  row("Payment", PAYMENT_LABELS[order.payment_method || ""] || order.payment_method || "-");
  row("Payment status", PAYMENT_STATUS_LABELS[order.payment_status || ""] || order.payment_status || "-");

  const isDelivery = order.fulfillment_type === "delivery";
  const location = isDelivery
    ? order.delivery_address || ""
    : [order.pickup_location_name, order.pickup_location_address].filter(Boolean).join(", ");
  if (location) {
    doc.text(isDelivery ? "Deliver to:" : "Pickup:", MARGIN, y);
    const lines = doc.splitTextToSize(location, PAGE_WIDTH - 2 * MARGIN - 12);
    doc.text(lines, rightX, y, { align: "right" });
    y += lines.length * 3.5 + 0.5;
  }
  divider();

  autoTable(doc, {
    startY: y,
    margin: { left: MARGIN, right: MARGIN },
    head: [["Item", "Qty", "Amount"]],
    body: items.map((i) => [
      i.product_name_en || i.product_name_fr || "Unknown Product",
      i.quantity,
      formatUSD(i.price_at_purchase * i.quantity),
    ]),
    theme: "plain",
    styles: { fontSize: 7.5, cellPadding: 0.8 },
    headStyles: { fontStyle: "bold" },
    columnStyles: {
      0: { cellWidth: "auto" },
      1: { halign: "center", cellWidth: 8 },
      2: { halign: "right", cellWidth: 18 },
    },
  });
  y = (doc as any).lastAutoTable.finalY + 3;

  divider();
  doc.setFontSize(8);
  row("Subtotal", formatUSD(order.subtotal_amount || 0));
  row("Tax", formatUSD(order.tax_amount || 0));
  if (isDelivery) row("Delivery fee", formatUSD(order.delivery_fee || 0));
  if (order.total_points_redeemed) row("Points redeemed", order.total_points_redeemed.toLocaleString());
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  row("TOTAL", formatUSD(order.total_amount || 0));
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  y += 2;
  doc.text("Thank you for shopping with us!", centerX, y, { align: "center" });
  return y + 6;
}

export function generateOrderReceipt(order: OrderDetailView) {
  // Measure on a tall scratch page, then render on a page cut to the exact content height.
  const height = drawReceipt(new jsPDF({ unit: "mm", format: [PAGE_WIDTH, 2000] }), order);
  const doc = new jsPDF({ unit: "mm", format: [PAGE_WIDTH, height] });
  drawReceipt(doc, order);
  doc.save(`Receipt_${order.order_number || order.order_id}.pdf`);
}
