import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Img,
  Hr,
  Preview,
} from "@react-email/components";
import { ReactNode } from "react";

const LOGO_URL = `${process.env.NEXT_PUBLIC_APP_URL}/405logo.png`;

interface EmailShellProps {
  previewText: string;
  children: ReactNode;
}

export default function EmailShell({ previewText, children }: EmailShellProps) {
  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Section style={styles.logoSection}>
            <Img src={LOGO_URL} alt="405" width="72" style={styles.logo} />
          </Section>
          {children}
          <Hr style={styles.hr} />
          <Section style={styles.footer}>
            <Text style={styles.footerText}>
              You&apos;re receiving this because you subscribed at 405.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export const styles = {
  body: {
    backgroundColor: "#f4f4f5",
    fontFamily:
      "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif",
    padding: "32px 16px",
    margin: 0,
  },
  container: {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    maxWidth: "480px",
    margin: "0 auto",
    overflow: "hidden",
    border: "1px solid #ececec",
  },
  logoSection: {
    padding: "28px 24px 0",
    textAlign: "center" as const,
  },
  logo: {
    margin: "0 auto",
  },
  image: {
    display: "block",
    width: "100%",
    height: "auto",
  },
  content: {
    padding: "24px 28px 28px",
  },
  eyebrow: {
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "2px",
    color: "#8a8a8e",
    textTransform: "uppercase" as const,
    margin: "0 0 10px",
  },
  heading: {
    fontSize: "24px",
    fontWeight: 700,
    color: "#111111",
    margin: "0 0 10px",
    lineHeight: "1.3",
  },
  body_text: {
    fontSize: "15px",
    color: "#555555",
    lineHeight: "1.65",
    margin: "0 0 22px",
  },
  button: {
    backgroundColor: "#111111",
    color: "#ffffff",
    padding: "14px 28px",
    borderRadius: "9999px",
    fontSize: "14px",
    fontWeight: 700,
    textDecoration: "none",
    display: "inline-block",
  },
  hr: {
    borderColor: "#ececec",
    margin: "0",
  },
  footer: {
    padding: "18px 24px 24px",
    textAlign: "center" as const,
  },
  footerText: {
    fontSize: "11px",
    color: "#b0b0b3",
    margin: 0,
  },
};