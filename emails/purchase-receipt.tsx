import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Row,
  Column,
  Hr,
  Preview,
  Button,
} from "@react-email/components";

interface OrderItemForEmail {
  name: string;
  qty: number;
  price: number;
  size: string;
  color: string | null;
}

interface PurchaseReceiptEmailProps {
  orderId: string;
  accessToken: string;
  items: OrderItemForEmail[];
  itemsPrice: number;
  shippingPrice: number;
  taxPrice: number;
  discountAmount: number;
  appliedCodeLabel: string | null;
  totalPrice: number;
  createdAt: Date;
}

function money(n: number) {
  return `₦${n.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function PurchaseReceiptEmail({
  orderId,
  accessToken,
  items,
  itemsPrice,
  shippingPrice,
  taxPrice,
  discountAmount,
  appliedCodeLabel,
  totalPrice,
  createdAt,
}: PurchaseReceiptEmailProps) {
  const trackOrderUrl = `${process.env.NEXT_PUBLIC_APP_URL}/order/${orderId}?token=${accessToken}`;

  return (
    <Html>
      <Head />
      <Preview>Your 405 order receipt — #{orderId.slice(0, 8).toUpperCase()}</Preview>
      <Body style={{ backgroundColor: "#f4f4f5", fontFamily: "Helvetica, Arial, sans-serif" }}>
        <Container style={{ backgroundColor: "#ffffff", padding: "32px", borderRadius: "12px", maxWidth: "480px" }}>
          <Text style={{ fontSize: "20px", fontWeight: "bold", letterSpacing: "2px" }}>405</Text>
          <Text style={{ fontSize: "16px", color: "#111" }}>Thanks for your order!</Text>
          <Text style={{ fontSize: "13px", color: "#666" }}>
            Order #{orderId.slice(0, 8).toUpperCase()} ·{" "}
            {new Date(createdAt).toLocaleDateString("en-GB")}
          </Text>

          <Hr style={{ margin: "20px 0", borderColor: "#eee" }} />

          {items.map((item, i) => (
            <Row key={i} style={{ marginBottom: "12px" }}>
              <Column>
                <Text style={{ margin: 0, fontSize: "14px", fontWeight: 500 }}>
                  {item.name}
                </Text>
                <Text style={{ margin: 0, fontSize: "12px", color: "#888" }}>
                  Size {item.size}
                  {item.color ? ` · ${item.color}` : ""} · Qty {item.qty}
                </Text>
              </Column>
              <Column align="right">
                <Text style={{ margin: 0, fontSize: "14px" }}>
                  {money(item.price * item.qty)}
                </Text>
              </Column>
            </Row>
          ))}

          <Hr style={{ margin: "20px 0", borderColor: "#eee" }} />

          <Row>
            <Column>
              <Text style={{ fontSize: "13px", color: "#666" }}>Subtotal</Text>
            </Column>
            <Column align="right">
              <Text style={{ fontSize: "13px" }}>{money(itemsPrice)}</Text>
            </Column>
          </Row>

          <Row>
            <Column>
              <Text style={{ fontSize: "13px", color: "#666" }}>Shipping</Text>
            </Column>
            <Column align="right">
              <Text style={{ fontSize: "13px" }}>
                {shippingPrice === 0 && appliedCodeLabel ? "Free" : money(shippingPrice)}
              </Text>
            </Column>
          </Row>

          {taxPrice > 0 && (
            <Row>
              <Column>
                <Text style={{ fontSize: "13px", color: "#666" }}>Tax</Text>
              </Column>
              <Column align="right">
                <Text style={{ fontSize: "13px" }}>{money(taxPrice)}</Text>
              </Column>
            </Row>
          )}

          {/* discount line — only shown when a code was applied */}
          {appliedCodeLabel && discountAmount > 0 && (
            <Row>
              <Column>
                <Text style={{ fontSize: "13px", color: "#16a34a" }}>
                  Discount ({appliedCodeLabel})
                </Text>
              </Column>
              <Column align="right">
                <Text style={{ fontSize: "13px", color: "#16a34a" }}>
                  -{money(discountAmount)}
                </Text>
              </Column>
            </Row>
          )}

          {/* free shipping badge */}
          {appliedCodeLabel && discountAmount === 0 && shippingPrice === 0 && (
            <Row>
              <Column>
                <Text style={{ fontSize: "12px", color: "#16a34a" }}>
                  🎉 Free shipping applied with code {appliedCodeLabel}
                </Text>
              </Column>
            </Row>
          )}

          <Row style={{ marginTop: "8px" }}>
            <Column>
              <Text style={{ fontSize: "15px", fontWeight: "bold" }}>Total</Text>
            </Column>
            <Column align="right">
              <Text style={{ fontSize: "15px", fontWeight: "bold" }}>
                {money(totalPrice)}
              </Text>
            </Column>
          </Row>

          <Hr style={{ margin: "24px 0", borderColor: "#eee" }} />

          <Section style={{ textAlign: "center" }}>
            <Button
              href={trackOrderUrl}
              style={{
                backgroundColor: "#111",
                color: "#fff",
                padding: "12px 24px",
                borderRadius: "8px",
                fontSize: "14px",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Track your order
            </Button>
          </Section>

          <Text
            style={{
              fontSize: "11px",
              color: "#999",
              textAlign: "center",
              marginTop: "16px",
            }}
          >
            Save this email — it&apos;s the only way to view your order status
            without an account.
          </Text>

          <Hr style={{ margin: "24px 0", borderColor: "#eee" }} />

          <Text style={{ fontSize: "12px", color: "#999", textAlign: "center" }}>
            Questions? Email us at {process.env.STORE_OWNER_EMAIL}
          </Text>
        </Container>
      </Body>
    </Html>
  );
}