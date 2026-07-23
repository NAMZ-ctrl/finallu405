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

interface NewOrderNotificationEmailProps {
  orderId: string;
  guestEmail: string;
  items: OrderItemForEmail[];
  itemsPrice: number;
  shippingPrice: number;
  taxPrice: number;
  discountAmount: number;
  appliedCodeLabel: string | null;
  totalPrice: number;
  shippingAddress: {
    firstName: string;
    lastName: string;
    address: string;
    suite?: string;
    city: string;
    state: string;
    phoneNumber: string;
  };
  adminOrderUrl: string;
}

function money(n: number) {
  return `₦${n.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function NewOrderNotificationEmail({
  orderId,
  guestEmail,
  items,
  itemsPrice,
  shippingPrice,
  taxPrice,
  discountAmount,
  appliedCodeLabel,
  totalPrice,
  shippingAddress,
  adminOrderUrl,
}: NewOrderNotificationEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>
        New paid order — {money(totalPrice)} from {guestEmail}
      </Preview>
      <Body style={{ backgroundColor: "#f4f4f5", fontFamily: "Helvetica, Arial, sans-serif" }}>
        <Container
          style={{
            backgroundColor: "#ffffff",
            padding: "32px",
            borderRadius: "12px",
            maxWidth: "480px",
          }}
        >
          <Text
            style={{
              fontSize: "13px",
              fontWeight: "bold",
              color: "#16a34a",
              textTransform: "uppercase",
              letterSpacing: "1px",
            }}
          >
            New paid order
          </Text>
          <Text style={{ fontSize: "18px", fontWeight: "bold", margin: "4px 0" }}>
            Order #{orderId.slice(0, 8).toUpperCase()}
          </Text>
          <Text style={{ fontSize: "13px", color: "#666" }}>From {guestEmail}</Text>

          {/* discount badge — prominent so admin notices immediately */}
          {appliedCodeLabel && (
            <Text
              style={{
                fontSize: "12px",
                color: "#16a34a",
                backgroundColor: "#f0fdf4",
                border: "1px solid #bbf7d0",
                borderRadius: "6px",
                padding: "6px 12px",
                display: "inline-block",
                marginTop: "8px",
              }}
            >
              🏷️ Discount code used:{" "}
              <strong>{appliedCodeLabel}</strong>
              {discountAmount > 0 ? ` — ${money(discountAmount)} off` : " — Free shipping"}
            </Text>
          )}

          <Hr style={{ margin: "20px 0", borderColor: "#eee" }} />

          {items.map((item, i) => (
            <Row key={i} style={{ marginBottom: "10px" }}>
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

          <Hr style={{ margin: "20px 0", borderColor: "#eee" }} />

          <Text style={{ fontSize: "13px", fontWeight: "bold", marginBottom: "4px" }}>
            Ship to
          </Text>
          <Text style={{ fontSize: "13px", color: "#333", lineHeight: "1.6" }}>
            {shippingAddress.firstName} {shippingAddress.lastName}
            <br />
            {shippingAddress.address}
            {shippingAddress.suite ? `, ${shippingAddress.suite}` : ""}
            <br />
            {shippingAddress.city}, {shippingAddress.state}
            <br />
            {shippingAddress.phoneNumber}
          </Text>

          <Section style={{ textAlign: "center", marginTop: "24px" }}>
            <Button
              href={adminOrderUrl}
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
              View in admin
            </Button>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}