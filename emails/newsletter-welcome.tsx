import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Hr,
  Preview,
  Button,
} from "@react-email/components";

interface NewsletterWelcomeEmailProps {
  shopUrl: string;
}

export default function NewsletterWelcomeEmail({ shopUrl }: NewsletterWelcomeEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Welcome to the familia — you're officially in.</Preview>
      <Body style={{ backgroundColor: "#f4f4f5", fontFamily: "Helvetica, Arial, sans-serif" }}>
        <Container style={{ backgroundColor: "#ffffff", padding: "0", borderRadius: "12px", maxWidth: "480px", overflow: "hidden" }}>
          <Section style={{ backgroundColor: "#000000", padding: "40px 32px", textAlign: "center" }}>
            <Text style={{ fontSize: "12px", letterSpacing: "3px", color: "rgba(255,255,255,0.6)", margin: 0 }}>
              405
            </Text>
            <Text style={{ fontSize: "24px", fontWeight: "bold", color: "#ffffff", margin: "8px 0 0", textTransform: "uppercase" }}>
              Welcome to the Familia
            </Text>
          </Section>

          <Section style={{ padding: "32px" }}>
            <Text style={{ fontSize: "14px", color: "#333", lineHeight: "1.6" }}>
              You're officially on the list. Expect first access to new drops,
              restocks before anyone else, and offers we only share here.
            </Text>

            <Section style={{ textAlign: "center", marginTop: "24px" }}>
              <Button
                href={shopUrl}
                style={{
                  backgroundColor: "#111",
                  color: "#fff",
                  padding: "12px 28px",
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                Shop the collection
              </Button>
            </Section>
          </Section>

          <Hr style={{ margin: 0, borderColor: "#eee" }} />

          <Text style={{ fontSize: "11px", color: "#999", textAlign: "center", padding: "16px" }}>
            You're receiving this because you signed up at 405. No spam, just drops.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}