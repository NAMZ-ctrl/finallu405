import { Html, Head, Body, Container, Text, Preview } from "@react-email/components";

export default function AdminOtpEmail({ otp }: { otp: string }) {
  return (
    <Html>
      <Head />
      <Preview>Your verification code: {otp}</Preview>
      <Body style={{ backgroundColor: "#f4f4f5", fontFamily: "Helvetica, Arial, sans-serif" }}>
        <Container style={{ backgroundColor: "#ffffff", padding: "32px", borderRadius: "12px", maxWidth: "420px", textAlign: "center" }}>
          <Text style={{ fontSize: "13px", color: "#666" }}>
            Someone is trying to change your account's email or password.
          </Text>
          <Text style={{ fontSize: "32px", fontWeight: "bold", letterSpacing: "6px", margin: "16px 0" }}>
            {otp}
          </Text>
          <Text style={{ fontSize: "12px", color: "#999" }}>
            This code expires in 10 minutes. If you didn't request this, ignore this email.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}