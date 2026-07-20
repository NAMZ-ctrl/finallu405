import { Section, Text, Img, Button } from "@react-email/components";
import EmailShell, { styles } from "@/emails/email-shell";

interface RestockEmailProps {
  title: string;
  description: string;
  imageUrl?: string;
  shopUrl?: string;
}

export default function RestockEmail({
  title,
  description,
  imageUrl,
  shopUrl,
}: RestockEmailProps) {
  return (
    <EmailShell previewText={`${title} is back in stock`}>
      {imageUrl && (
        <Section>
          <Img src={imageUrl} alt={title} width="480" style={styles.image} />
        </Section>
      )}
      <Section style={styles.content}>
        <Text style={styles.eyebrow}>Back In Stock</Text>
        <Text style={styles.heading}>{title}</Text>
        <Text style={styles.body_text}>{description}</Text>
        {shopUrl && (
          <Button href={shopUrl} style={styles.button}>
            Shop Now
          </Button>
        )}
      </Section>
    </EmailShell>
  );
}