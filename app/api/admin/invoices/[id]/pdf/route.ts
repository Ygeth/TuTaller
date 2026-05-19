// app/api/admin/invoices/[id]/pdf/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";
import React from "react";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    padding: 40,
    color: "#111827",
    backgroundColor: "#ffffff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 32,
    paddingBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: "#f97316",
    borderBottomStyle: "solid",
  },
  tenantName: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    color: "#111827",
    marginBottom: 4,
  },
  tenantInfo: {
    fontSize: 9,
    color: "#6b7280",
    marginBottom: 2,
  },
  invoiceTitle: {
    fontSize: 24,
    fontFamily: "Helvetica-Bold",
    color: "#f97316",
    textAlign: "right",
  },
  invoiceMeta: {
    fontSize: 9,
    color: "#6b7280",
    textAlign: "right",
    marginTop: 4,
  },
  invoiceMetaValue: {
    fontSize: 10,
    color: "#111827",
    fontFamily: "Helvetica-Bold",
    textAlign: "right",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: "#374151",
    marginBottom: 8,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    borderBottomStyle: "solid",
  },
  clientInfo: {
    fontSize: 10,
    color: "#374151",
    marginBottom: 3,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f9fafb",
    padding: 8,
    borderRadius: 4,
    marginBottom: 2,
  },
  tableRow: {
    flexDirection: "row",
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
    borderBottomStyle: "solid",
  },
  colDescription: { flex: 3, fontSize: 10, color: "#374151" },
  colQty: { flex: 1, fontSize: 10, color: "#374151", textAlign: "center" },
  colPrice: { flex: 1.5, fontSize: 10, color: "#374151", textAlign: "right" },
  colTotal: { flex: 1.5, fontSize: 10, fontFamily: "Helvetica-Bold", color: "#111827", textAlign: "right" },
  colHeaderText: { fontSize: 9, fontFamily: "Helvetica-Bold", color: "#6b7280" },
  totalsContainer: {
    marginTop: 12,
    alignItems: "flex-end",
  },
  totalsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 4,
    width: 220,
  },
  totalsLabel: {
    flex: 1,
    fontSize: 10,
    color: "#6b7280",
  },
  totalsValue: {
    fontSize: 10,
    color: "#374151",
    textAlign: "right",
    width: 80,
  },
  totalsFinalRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 2,
    borderTopColor: "#f97316",
    borderTopStyle: "solid",
    width: 220,
  },
  totalsFinalLabel: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: "#111827",
  },
  totalsFinalValue: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: "#f97316",
    textAlign: "right",
    width: 80,
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginBottom: 16,
  },
  statusText: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: "center",
    fontSize: 8,
    color: "#9ca3af",
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    borderTopStyle: "solid",
    paddingTop: 8,
  },
});

function formatCurrency(amount: number) {
  return (
    new Intl.NumberFormat("es-ES", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount) + " €"
  );
}

function buildInvoicePDF({
  invoice,
  tenant,
  items,
}: {
  invoice: {
    invoice_number: string;
    issue_date: string;
    client_name: string;
    client_email: string | null;
    client_address: string | null;
    subtotal: number;
    tax_rate: number;
    tax_amount: number;
    total: number;
    status: string;
  };
  tenant: {
    name: string;
    address: string | null;
    city: string | null;
    province: string | null;
    phone: string | null;
    email: string | null;
  };
  items: Array<{ title: string; quantity: number; unit_price: number }>;
}) {
  const statusColors: Record<string, string> = {
    draft: "#fef3c7",
    issued: "#dcfce7",
    cancelled: "#fee2e2",
  };
  const statusTextColors: Record<string, string> = {
    draft: "#92400e",
    issued: "#166534",
    cancelled: "#991b1b",
  };
  const statusLabels: Record<string, string> = {
    draft: "BORRADOR",
    issued: "EMITIDA",
    cancelled: "ANULADA",
  };

  return React.createElement(
    Document,
    { title: `Factura ${invoice.invoice_number}` } as React.ComponentProps<typeof Document>,
    React.createElement(
      Page,
      { size: "A4", style: styles.page },
      // Header
      React.createElement(
        View,
        { style: styles.header },
        React.createElement(
          View,
          null,
          React.createElement(Text, { style: styles.tenantName }, tenant.name),
          tenant.address &&
            React.createElement(Text, { style: styles.tenantInfo }, tenant.address),
          tenant.city &&
            React.createElement(
              Text,
              { style: styles.tenantInfo },
              [tenant.city, tenant.province].filter(Boolean).join(", ")
            ),
          tenant.phone &&
            React.createElement(Text, { style: styles.tenantInfo }, `Tel: ${tenant.phone}`),
          tenant.email &&
            React.createElement(Text, { style: styles.tenantInfo }, tenant.email)
        ),
        React.createElement(
          View,
          null,
          React.createElement(Text, { style: styles.invoiceTitle }, "FACTURA"),
          React.createElement(
            Text,
            { style: styles.invoiceMeta },
            "Número"
          ),
          React.createElement(
            Text,
            { style: styles.invoiceMetaValue },
            invoice.invoice_number
          ),
          React.createElement(
            Text,
            { style: [styles.invoiceMeta, { marginTop: 6 }] },
            "Fecha"
          ),
          React.createElement(
            Text,
            { style: styles.invoiceMetaValue },
            new Date(invoice.issue_date).toLocaleDateString("es-ES", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })
          )
        )
      ),
      // Status badge
      React.createElement(
        View,
        {
          style: [
            styles.statusBadge,
            { backgroundColor: statusColors[invoice.status] ?? "#f3f4f6" },
          ],
        },
        React.createElement(
          Text,
          {
            style: [
              styles.statusText,
              { color: statusTextColors[invoice.status] ?? "#374151" },
            ],
          },
          statusLabels[invoice.status] ?? invoice.status.toUpperCase()
        )
      ),
      // Client section
      React.createElement(
        View,
        { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, "DATOS DEL CLIENTE"),
        React.createElement(Text, { style: styles.clientInfo }, invoice.client_name),
        invoice.client_email &&
          React.createElement(
            Text,
            { style: [styles.clientInfo, { color: "#6b7280" }] },
            invoice.client_email
          ),
        invoice.client_address &&
          React.createElement(
            Text,
            { style: [styles.clientInfo, { color: "#6b7280" }] },
            invoice.client_address
          )
      ),
      // Items table
      React.createElement(
        View,
        { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, "CONCEPTOS"),
        // Table header
        React.createElement(
          View,
          { style: styles.tableHeader },
          React.createElement(
            Text,
            { style: [styles.colDescription, styles.colHeaderText] },
            "Descripción"
          ),
          React.createElement(
            Text,
            { style: [styles.colQty, styles.colHeaderText] },
            "Cant."
          ),
          React.createElement(
            Text,
            { style: [styles.colPrice, styles.colHeaderText] },
            "Precio unit."
          ),
          React.createElement(
            Text,
            { style: [styles.colTotal, styles.colHeaderText] },
            "Total"
          )
        ),
        // Table rows
        ...items.map((item, idx) =>
          React.createElement(
            View,
            { style: styles.tableRow, key: idx },
            React.createElement(Text, { style: styles.colDescription }, item.title),
            React.createElement(
              Text,
              { style: styles.colQty },
              item.quantity.toString()
            ),
            React.createElement(
              Text,
              { style: styles.colPrice },
              formatCurrency(item.unit_price)
            ),
            React.createElement(
              Text,
              { style: styles.colTotal },
              formatCurrency(item.quantity * item.unit_price)
            )
          )
        )
      ),
      // Totals
      React.createElement(
        View,
        { style: styles.totalsContainer },
        React.createElement(
          View,
          { style: styles.totalsRow },
          React.createElement(Text, { style: styles.totalsLabel }, "Subtotal"),
          React.createElement(
            Text,
            { style: styles.totalsValue },
            formatCurrency(invoice.subtotal)
          )
        ),
        React.createElement(
          View,
          { style: styles.totalsRow },
          React.createElement(
            Text,
            { style: styles.totalsLabel },
            `IVA (${invoice.tax_rate}%)`
          ),
          React.createElement(
            Text,
            { style: styles.totalsValue },
            formatCurrency(invoice.tax_amount)
          )
        ),
        React.createElement(
          View,
          { style: styles.totalsFinalRow },
          React.createElement(Text, { style: styles.totalsFinalLabel }, "TOTAL"),
          React.createElement(
            Text,
            { style: styles.totalsFinalValue },
            formatCurrency(invoice.total)
          )
        )
      ),
      // Footer
      React.createElement(
        Text,
        { style: styles.footer },
        `${tenant.name} · Factura generada por TuTaller`
      )
    )
  );
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();

    // Auth check
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    }

    // Get tenant_id
    const { data: memberData } = await supabase
      .from("tenant_members")
      .select("tenant_id")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .single();

    if (!memberData) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const tenant_id = memberData.tenant_id;

    // Fetch invoice with appointment items
    const { data: invoice, error: invError } = await supabase
      .from("invoices")
      .select(
        `
        *,
        appointments (
          date_time, slot, car_info,
          appointment_items (title, quantity, unit_price)
        )
      `
      )
      .eq("id", id)
      .eq("tenant_id", tenant_id)
      .single();

    if (invError || !invoice) {
      return NextResponse.json({ error: "Factura no encontrada" }, { status: 404 });
    }

    // Fetch tenant info
    const { data: tenant } = await supabase
      .from("tenants")
      .select("name, address, city, province, phone, email")
      .eq("id", tenant_id)
      .single();

    if (!tenant) {
      return NextResponse.json({ error: "Taller no encontrado" }, { status: 404 });
    }

    const items: Array<{ title: string; quantity: number; unit_price: number }> =
      (invoice as any).appointments?.appointment_items ?? [];

    const docElement = buildInvoicePDF({
      invoice: {
        invoice_number: invoice.invoice_number,
        issue_date: invoice.issue_date,
        client_name: invoice.client_name,
        client_email: invoice.client_email,
        client_address: invoice.client_address,
        subtotal: invoice.subtotal,
        tax_rate: invoice.tax_rate,
        tax_amount: invoice.tax_amount,
        total: invoice.total,
        status: invoice.status,
      },
      tenant,
      items,
    });

    const pdfBuffer = await renderToBuffer(docElement);
    const uint8 = new Uint8Array(pdfBuffer);

    return new NextResponse(uint8, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="factura-${invoice.invoice_number}.pdf"`,
        "Cache-Control": "private, no-cache",
      },
    });
  } catch (error) {
    console.error("PDF generation error:", error);
    return NextResponse.json(
      { error: "Error generando PDF" },
      { status: 500 }
    );
  }
}
