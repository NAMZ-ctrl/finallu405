import { Section, Text, Img, Button } from "@react-email/components";
import EmailShell, { styles } from "@/emails/email-shell";

interface DiscountEmailProps {
  title: string;
  description: string;
  imageUrl?: string;
  shopUrl?: string;
  discountCode: string;
  discountPercent: number;
}

export default function DiscountEmail({
  title,
  description,
  imageUrl,
  shopUrl,
  discountCode,
  discountPercent,
}: DiscountEmailProps) {
  return (
    <EmailShell previewText={`${discountPercent}% off — ${title}`}>
      {imageUrl && (
        <Section>
          <Img src={imageUrl} alt={title} width="480" style={styles.image} />
        </Section>
      )}
      <Section style={styles.content}>
        <Text style={styles.eyebrow}>Limited-Time Offer</Text>
        <Text style={styles.heading}>{title}</Text>
        <Text style={styles.body_text}>{description}</Text>

        <Section style={discountStyles.codeBox}>
          <Text style={discountStyles.codePercent}>{discountPercent}% OFF</Text>
          <Text style={discountStyles.codeLabel}>Use code at checkout</Text>
          <Text style={discountStyles.code}>{discountCode}</Text>
        </Section>

        {shopUrl && (
          <Button href={shopUrl} style={{ ...styles.button, marginTop: "20px" }}>
            Shop Now
          </Button>
        )}
      </Section>
    </EmailShell>
  );
}

const discountStyles = {
  codeBox: {
    backgroundColor: "#f9f9fa",
    border: "1px dashed #d4d4d8",
    borderRadius: "12px",
    padding: "18px",
    textAlign: "center" as const,
  },
  codePercent: {
    fontSize: "20px",
    fontWeight: 800,
    color: "#111111",
    margin: "0 0 4px",
  },
  codeLabel: {
    fontSize: "12px",
    color: "#8a8a8e",
    margin: "0 0 8px",
  },
  code: {
    fontSize: "16px",
    fontWeight: 700,
    letterSpacing: "3px",
    color: "#111111",
    margin: 0,
  },
};