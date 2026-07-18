// emails/new-drop.tsx
import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Img,
  Button,
  Preview,
} from "@react-email/components";

interface NewDropEmailProps {
  dropName: string;
  dropDescription: string;
  imageUrl: string;
  shopUrl: string;
}

export default function NewDropEmail({
  dropName,
  dropDescription,
  imageUrl,
  shopUrl,
}: NewDropEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{dropName} just landed at 405</Preview>
      <Body style={{ backgroundColor: "#f4f4f5", fontFamily: "Helvetica, Arial, sans-serif" }}>
        <Container style={{ backgroundColor: "#ffffff", borderRadius: "12px", maxWidth: "480px", overflow: "hidden" }}>
          <Img src={imageUrl} alt={dropName} width="480" style={{ display: "block" }} />
          <Section style={{ padding: "24px" }}>
            <Text style={{ fontSize: "13px", fontWeight: "bold", letterSpacing: "1px", color: "#111", margin: "0 0 4px" }}>
              Hello Familia 👋
            </Text>
            <Text style={{ fontSize: "12px", letterSpacing: "2px", color: "#999", textTransform: "uppercase", margin: "0 0 4px" }}>
              New Drop
            </Text>
            <Text style={{ fontSize: "22px", fontWeight: "bold", margin: "4px 0" }}>{dropName}</Text>
            <Text style={{ fontSize: "14px", color: "#555", lineHeight: "1.6" }}>{dropDescription}</Text>
            <Button
              href={shopUrl}
              style={{
                backgroundColor: "#000",
                color: "#fff",
                padding: "12px 24px",
                borderRadius: "8px",
                fontSize: "14px",
                fontWeight: "bold",
                marginTop: "16px",
                display: "inline-block",
              }}
            >
              Shop Now
            </Button>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}