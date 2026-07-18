// emails/reset-password.tsx
import { Html, Head, Body, Container, Text, Button, Preview } from "@react-email/components";

interface ResetPasswordEmailProps {
  resetUrl: string;
  customerName: string;
}

export default function ResetPasswordEmail({ resetUrl, customerName }: ResetPasswordEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Reset your 405 password</Preview>
      <Body style={{ backgroundColor: "#f4f4f5", fontFamily: "Helvetica, Arial, sans-serif" }}>
        <Container style={{ backgroundColor: "#fff", padding: "32px", borderRadius: "12px", maxWidth: "480px" }}>
          <Text style={{ fontSize: "20px", fontWeight: "bold", letterSpacing: "2px" }}>405</Text>
          <Text style={{ fontSize: "15px" }}>Hi {customerName},</Text>
          <Text style={{ fontSize: "14px", color: "#555", lineHeight: "1.6" }}>
            We received a request to reset your password. Click below to choose a new one.
            This link expires in 30 minutes.
          </Text>
          <Button
            href={resetUrl}
            style={{
              backgroundColor: "#000",
              color: "#fff",
              padding: "12px 24px",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "bold",
              display: "inline-block",
              marginTop: "12px",
            }}
          >
            Reset Password
          </Button>
          <Text style={{ fontSize: "12px", color: "#999", marginTop: "20px" }}>
            Didn't request this? You can safely ignore this email.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}