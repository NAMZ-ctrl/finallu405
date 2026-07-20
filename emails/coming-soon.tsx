import { Section, Text, Img, Button } from "@react-email/components";
import EmailShell, { styles } from "@/emails/email-shell";

interface ComingSoonEmailProps {
  title: string;
  description: string;
  imageUrl?: string;
  shopUrl?: string;
  launchDate: string;
}

export default function ComingSoonEmail({
  title,
  description,
  imageUrl,
  shopUrl,
  launchDate,
}: ComingSoonEmailProps) {
  const formattedDate = new Date(launchDate).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <EmailShell previewText={title}>
      {imageUrl && (
        <Section>
          <Img src={imageUrl} alt={title} width="480" style={styles.image} />
        </Section>
      )}
      <Section style={styles.content}>
        <Text style={styles.eyebrow}>Coming Soon</Text>
        <Text style={styles.heading}>{title}</Text>
        <Text style={styles.body_text}>{description}</Text>

        <Section style={comingSoonStyles.dateBox}>
          <Text style={comingSoonStyles.dateLabel}>Launching</Text>
          <Text style={comingSoonStyles.date}>{formattedDate}</Text>
        </Section>

        {shopUrl && (
          <Button href={shopUrl} style={{ ...styles.button, marginTop: "20px" }}>
            Get Notified
          </Button>
        )}
      </Section>
    </EmailShell>
  );
}

const comingSoonStyles = {
  dateBox: {
    backgroundColor: "#111111",
    borderRadius: "12px",
    padding: "18px",
    textAlign: "center" as const,
  },
  dateLabel: {
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "1.5px",
    textTransform: "uppercase" as const,
    color: "#a0a0a5",
    margin: "0 0 6px",
  },
  date: {
    fontSize: "18px",
    fontWeight: 700,
    color: "#ffffff",
    margin: 0,
  },
};